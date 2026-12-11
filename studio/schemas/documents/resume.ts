import {defineType, defineField, defineArrayMember} from 'sanity'
import {GrDocumentUser} from 'react-icons/gr'
import {SortableTagsInput} from '../../components/SortableTagsInput'

// One document per resume version (duplicate one to tailor it to a job posting). The site shows the
// one picked as the site resume (Site settings), and "Generate Resume PDF" prints a resume to `pdf`.

export default defineType({
  name: 'resume',
  title: 'Resume',
  type: 'document',
  icon: GrDocumentUser,
  groups: [
    {
      name: 'header',
      title: 'Header',
      default: true,
    },
    {
      name: 'summary',
      title: 'Summary',
    },
    {
      name: 'experience',
      title: 'Experience',
    },
    {
      name: 'skills',
      title: 'Skills',
    },
    {
      name: 'pdf',
      title: 'PDF',
    },
  ],
  fieldsets: [{name: 'contact', title: 'Contact Info'}],
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      description:
        'Internal name for this version, shown in the Resumes list (e.g. "Base" or "Acme, Staff Front-End"). Not shown on the resume.',
      type: 'string',
      validation: (Rule) => Rule.required(),
      group: 'header',
    }),
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      group: 'header',
    }),
    defineField({
      name: 'jobTitle',
      title: 'Job Title',
      type: 'string',
      group: 'header',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      description: 'Shown first in the contact line, e.g. "City, ST" or "City, ST (Remote)".',
      type: 'string',
      placeholder: 'City, ST',
      fieldset: 'contact',
      group: 'header',
    }),
    defineField({
      name: 'phone',
      title: 'Phone',
      type: 'string',
      fieldset: 'contact',
      group: 'header',
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      fieldset: 'contact',
      group: 'header',
      validation: (Rule) =>
        Rule.regex(
          /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/,
          {
            name: 'email',
            invert: false,
          }
        ),
    }),
    defineField({
      name: 'portfolioUrl',
      title: 'Portfolio URL',
      type: 'url',
      fieldset: 'contact',
      group: 'header',
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      group: 'summary',
    }),
    defineField({
      name: 'showInterests',
      title: 'Show Interests',
      description: 'Turn off to leave the Interests section off this resume and its PDF.',
      type: 'boolean',
      initialValue: true,
      group: 'summary',
    }),
    defineField({
      name: 'interests',
      title: 'Interests',
      type: 'array',
      of: [{type: 'string'}],
      // Kept while hidden, so turning Show Interests back on restores the list.
      hidden: ({document}) => document?.showInterests === false,
      group: 'summary',
    }),
    defineField({
      name: 'education',
      title: 'Education',
      type: 'array',
      of: [{type: 'education'}],
      group: 'summary',
    }),
    defineField({
      name: 'certifications',
      title: 'Certifications',
      description:
        'Pick from the Certifications list (the same documents the home page shows). Drag to reorder.',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'certification'}]}],
      validation: (Rule) => Rule.unique(),
      group: 'summary',
    }),
    defineField({
      name: 'experience',
      title: 'Experience',
      type: 'array',
      of: [{type: 'experience'}],
      group: 'experience',
    }),
    defineField({
      name: 'skillGroups',
      title: 'Skills',
      description:
        'Groups in order of relevance (most relevant first), and skills within each group in the same order. The resume shows them as listed, not alphabetically.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'skillGroup',
          title: 'Group',
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              description: 'E.g. "Core", "UI & styling", "Platforms".',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'skills',
              title: 'Skills',
              description:
                'Type a skill and press Enter. Drag a skill to reorder it (or focus it, press Space, then use the arrow keys).',
              type: 'array',
              of: [{type: 'string'}],
              // Sanity's tags layout can't reorder, so this tag input adds drag-and-drop.
              components: {input: SortableTagsInput},
              validation: (Rule) => Rule.required().min(1).unique(),
            }),
          ],
          preview: {
            select: {title: 'title', skills: 'skills'},
            prepare: ({title, skills}) => ({title, subtitle: skills?.join(', ')}),
          },
        }),
      ],
      group: 'skills',
    }),
    defineField({
      name: 'pdfFileName',
      title: 'PDF file name',
      description:
        'Optional, without ".pdf". Leave empty for Resume-Richard-Pastenes, or use a role-specific name for tailored versions (e.g. Resume-Richard-Pastenes-Acme).',
      type: 'string',
      placeholder: 'Resume-Richard-Pastenes',
      validation: (Rule) => Rule.regex(/^[A-Za-z0-9_-]+$/, {name: 'letters, numbers, - and _ only'}),
      group: 'pdf',
    }),
    defineField({
      name: 'pdf',
      title: 'PDF',
      description:
        'Set by the "Generate Resume PDF" button at the bottom of the editor. It replaces Publish once everything is published, since the PDF is printed from the published resume. Regenerate it after publishing changes.',
      type: 'file',
      options: {accept: 'application/pdf'},
      readOnly: true,
      group: 'pdf',
    }),
  ],
  preview: {
    select: {label: 'label', name: 'name', jobTitle: 'jobTitle'},
    prepare: ({label, name, jobTitle}) => ({title: label || name || 'Untitled resume', subtitle: jobTitle}),
  },
})
