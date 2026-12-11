import {useMemo, useState, type KeyboardEvent} from 'react'
import {set, unset, type ArrayOfPrimitivesInputProps} from 'sanity'
import {Box, Button, Card, Flex, Stack, Text, TextInput} from '@sanity/ui'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable'
import {CSS} from '@dnd-kit/utilities'
import {MdClose} from 'react-icons/md'

/**
 * A tag input for `string[]` fields whose order matters: type a value and press Enter to add it,
 * drag a chip (or focus it, press Space, move with the arrow keys, Space again) to reorder it.
 * Sanity's own `layout: 'tags'` input can't reorder. The stored data is a plain `string[]` either way.
 */
export function SortableTagsInput(props: ArrayOfPrimitivesInputProps) {
  const {onChange, readOnly} = props
  const value = useMemo(() => (props.value ?? []).map(String), [props.value])
  const [draft, setDraft] = useState('')

  // Stable IDs across reorders: the value itself, with a suffix for repeats (which validation flags).
  const ids = useMemo(() => {
    const seen = new Map<string, number>()
    return value.map((tag) => {
      const count = (seen.get(tag) ?? 0) + 1
      seen.set(tag, count)
      return count > 1 ? `${tag}#${count}` : tag
    })
  }, [value])

  const sensors = useSensors(
    // A short distance before a drag starts, so clicks on a chip still work.
    useSensor(PointerSensor, {activationConstraint: {distance: 4}}),
    useSensor(KeyboardSensor, {coordinateGetter: sortableKeyboardCoordinates}),
  )

  const update = (next: string[]) => onChange(next.length ? set(next) : unset())

  const handleDragEnd = ({active, over}: DragEndEvent) => {
    if (!over || active.id === over.id) return
    update(arrayMove(value, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    const tag = draft.trim()
    if (tag && !value.includes(tag)) update([...value, tag])
    setDraft('')
  }

  return (
    <Stack gap={2}>
      {value.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={ids} strategy={rectSortingStrategy}>
            <Flex wrap="wrap" gap={2}>
              {value.map((tag, index) => (
                <SortableTag
                  key={ids[index]}
                  id={ids[index]}
                  tag={tag}
                  readOnly={readOnly}
                  onRemove={() => update(value.filter((_, i) => i !== index))}
                />
              ))}
            </Flex>
          </SortableContext>
        </DndContext>
      )}
      {!readOnly && (
        <TextInput
          value={draft}
          placeholder="Type a skill and press Enter"
          onChange={(event) => setDraft(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
        />
      )}
    </Stack>
  )
}

function SortableTag({
  id,
  tag,
  readOnly,
  onRemove,
}: {
  id: string
  tag: string
  readOnly?: boolean
  onRemove: () => void
}) {
  const {attributes, listeners, setNodeRef, transform, transition, isDragging} = useSortable({
    id,
    disabled: readOnly,
  })

  return (
    <Card
      ref={setNodeRef}
      radius={2}
      border
      shadow={isDragging ? 2 : undefined}
      style={{
        // Translate, not Transform: chips differ in width, and scaling would stretch them.
        transform: CSS.Translate.toString(transform),
        transition,
        position: 'relative',
        zIndex: isDragging ? 1 : undefined,
      }}
    >
      <Flex align="center">
        {/* The label is the drag handle; the remove button stays a separate control. */}
        <Box
          {...attributes}
          {...listeners}
          paddingY={2}
          paddingLeft={2}
          paddingRight={readOnly ? 2 : 1}
          style={{cursor: readOnly ? undefined : isDragging ? 'grabbing' : 'grab', touchAction: 'none'}}
        >
          <Text size={1}>{tag}</Text>
        </Box>
        {!readOnly && (
          <Button
            icon={MdClose}
            mode="bleed"
            padding={2}
            fontSize={1}
            aria-label={`Remove ${tag}`}
            onClick={onRemove}
          />
        )}
      </Flex>
    </Card>
  )
}
