# Richard's Dev Landing - Migration Roadmap & Progress

## Phase 1: Migrate from Gatsby to SvelteKit `STATUS: COMPLETE`

Replace Gatsby 5 + React 18 with SvelteKit 2 + Svelte 5. This is the primary architectural migration.

### Goals
- Replace Gatsby static site generator with SvelteKit
- Replace React components with Svelte components
- Replace GraphQL data fetching with GROQ queries via @sanity/client
- Deploy on Netlify using @sveltejs/adapter-netlify
- Maintain all existing functionality and visual parity

### Tasks
- [x] Initialize SvelteKit 2 project with TypeScript
- [x] Set up Netlify adapter and deployment config
- [x] Create Sanity client module (`src/lib/sanity.ts`) with GROQ queries
- [x] Migrate Layout component → `+layout.svelte`
- [x] Migrate Hero/Header section (including Vanta.js animation)
- [x] Migrate About section (portable text + tech tags)
- [x] Migrate Work/Projects section
- [x] Migrate Footer component
- [x] Migrate Jumplinks navigation
- [x] Migrate SEO (react-helmet → svelte:head)
- [x] Migrate Resume page with print styles
- [x] Migrate 404/Error page
- [x] Migrate global CSS and Tailwind config (update content paths for .svelte)
- [x] Set up image handling (@sanity/image-url)
- [x] Configure environment variables ($env/static/private)
- [x] Remove all Gatsby files, React deps, and Storybook
- [x] Update .nvmrc to Node 20 LTS
- [x] Test full build (vite build succeeds)
- [x] Test with live Sanity data (npm run dev)
- [ ] Deploy to Netlify and verify live site

### Key Decisions
- Keep Tailwind CSS v3 (upgrade deferred to Phase 3)
- Keep Sanity CMS v2 for now (upgrade deferred to Phase 2)
- Drop Storybook (reassess after migration)
- Use @portabletext/svelte for block content rendering

---

## Phase 2: Upgrade Sanity CMS v2 → v5 `STATUS: COMPLETE`

Sanity v2 was end-of-life. Migrated directly to v5 (React 19, modern plugin API).

### Goals
- Migrate Sanity Studio from v2 (sanity.json) to v5 (sanity.config.ts)
- Update all Sanity packages to v5
- Migrate schemas to TypeScript with defineType/defineField
- Update plugins for v5 compatibility

### Tasks
- [x] Create `sanity.config.ts` with defineConfig, structureTool, visionTool, custom desk structure
- [x] Create `sanity.cli.ts` with deployment appId
- [x] Replace `cms/package.json` — all v2 deps replaced with sanity@^5, react@^19.2, styled-components@^6
- [x] Update `cms/tsconfig.json` for v5 (bundler moduleResolution, react-jsx)
- [x] Migrate all 10 schema files from .js to .ts with defineType/defineField/defineArrayMember
- [x] Remove old v2 files (sanity.json, schema.js, tags.js, desk/index.js, .eslintrc, config/)
- [x] Replace sanity-plugin-autocomplete-tags (v2) with sanity-plugin-tags-v4 (React 19 compatible fork)
- [x] Update @sanity/orderable-document-list to v1.4+ with context parameter
- [x] Add .sanity to cms/.gitignore (auto-generated runtime files)
- [x] Deploy studio with `npx sanity deploy`
- [x] Fix missing _key warnings on existing tag data (one-time Content Lake fix via studio UI)
- [x] Verify all document types, tags, ordering, and vision tool work correctly

### Key Decisions
- Went directly from v2 to v5 (skipping v3/v4) since all are compatible
- Used sanity-plugin-tags-v4 fork (original sanity-plugin-tags bundles React 18 internals, crashes with React 19)
- Desk structure callback updated to pass `context` for orderable-document-list v3+ API
- Content Lake data unchanged — only studio configuration migrated
- Used --legacy-peer-deps during install (no longer needed after switching to tags-v4 fork)

---

## Phase 3: Migrate Tailwind CSS v3 → v4 `STATUS: COMPLETE`

Tailwind v4 is a full rewrite with a new configuration approach and significant performance improvements.

### Goals
- Upgrade from Tailwind CSS v3 to v4.x
- Migrate configuration from JS config to CSS-based config
- Update all utility classes that changed between v3 and v4

### Tasks
- [x] Review Tailwind v4 migration guide (ran `@tailwindcss/upgrade`, then reviewed by hand)
- [x] Replace `tailwind.config.js` with CSS-based configuration (`@theme` in `app.css`)
- [x] Replace PostCSS with the `@tailwindcss/vite` plugin (removed `postcss.config.js`, autoprefixer, `tailwindcss/nesting`)
- [x] Audit and update deprecated utility classes (`bg-opacity-*` and `border-opacity-*` → `/opacity` modifiers)
- [x] Update custom theme values (colors, fonts, spacing, container)
- [x] Test responsive breakpoints (computed-style diff at 390/800/1280px vs v3: identical)
- [x] Verify print styles still work for resume page (print-media diff vs v3: identical)

### Key Decisions
- Global element styles moved into `@layer base` so utilities still override them (v4 cascade layers)
- `drop-shadow-lg` uses v4's default single shadow (a multi-layer token generates invalid CSS in 4.3)
- Removed the border-color compatibility block the upgrade tool added (v3 already resolved to `currentColor` here)
- `duration-250` now takes effect (v3 had no 250 step and silently used 150ms)

### Also done alongside Phase 3
- Upgraded to SvelteKit 3, Vite 8, TypeScript 6, Sanity 6, and Node 26
- Removed Vanta.js and the vendored `static/three.min.js` (r135). The hero is a static gray background until the Phase 4 redesign.
- Design-system cleanup:
  - All styling is plain Tailwind classes built from `@theme` tokens. Removed every custom class and `@utility` (`container`, `drop-shadow-lg`, `.blink`, `.pdf-button`, `.rh1`–`.rh5`, `.rdate`, `.rexperience`), and there are no arbitrary values.
  - Fonts are named by role (`font-heading`, `font-body`, `font-mono`, `font-resume-heading`, `font-resume-body`). `font-mono` is Fira Code everywhere; the footer, 404 link and resume used to fall back to the system mono font.
  - Colors are named by role: `background`, `surface`, `foreground`, `muted`, `accent`, `subtle`, `resume-band`, `resume-accent` (replacing `darker`, `dark`, `light`, `green`, `neutral`, `gray`, `blue`).
  - Removed the global `body`/`section` rules. Their classes now sit on `<body>` and on each section.
  - Fixed the resume's white background stopping at the viewport height (`body` was `h-screen` and the wrapper was `h-full`).

---

## Phase 4: Update Design `STATUS: IN PROGRESS` (all tasks done; waiting on the new hero photo and the real cert year and credential ID)

Refresh the visual design of the portfolio site.

### Goals
- Modernize the overall look and feel
- Improve typography and spacing
- Enhance animations and interactions
- Improve mobile experience
- Update color palette if desired

### Tasks
- [x] Design review and mood board (Claude Design handoff in `.claude/redesign/`: `plan.md` and the hero docs)
- [x] Tokens and fonts (redesign step 1): dark tokens in `@theme`, light "paper" override via `prefers-color-scheme` (and always in print); Instrument Serif / Instrument Sans / Caveat replace Poppins / PT Serif; resume pinned to constant colors and Poppins until its restyle
- [x] Nav (redesign step 2): `Nav.svelte` floating pill (Caveat brand, mono section links, accent Resume button; links hidden below `md`) replaces `Jumplinks.svelte`. Skills/Certs links get added with those sections
- [x] Work (redesign step 3): bento grid in `Work.svelte` (first project spans two columns from `md`), cards with screenshot on top, glow and accent border on hover; new `SectionHeading.svelte`. No data changes
- [x] Skills + Certifications (redesign step 4): `Skills.svelte` (four group cards, core chips highlighted) replaces `TechTags.svelte`; new `Certifications.svelte` (Next.js Certified Developer, placeholder year/ID, two dashed placeholder cards). Both hard-coded. About is now a single column with `SectionHeading`; nav gains Skills and Certs links
- [x] Reveal (redesign step 5): `actions/reveal.ts` (IntersectionObserver, once, threshold 0.15) + `Reveal.svelte`; applied to section headings, About text, Work/Skills/Cert cards with staggered delays. Visible by default (only below-the-fold elements hide), skipped for reduced motion
- [x] Hero (redesign step 6): `HeroLandscape.svelte` (six-layer Mt. Hood / Trillium Lake SVG with scroll parallax) behind the hero; copy restyled; headshot bottom-right at 2x. Removed the `subtle` token. Pending: Richard's new cut-out photo (the current Sanity headshot is used meanwhile)
- [x] Resume restyle and PDF (redesign step 7): the resume uses the site's tokens and fonts (themed on screen, paper colors on a white page in print), shares the pill nav with a PDF button, and `static/Resume-Richard-Pastenes.pdf` is re-exported from its print view (one A4 page). Removed the `resume-*` colors, `black`, `spacing-nav`, the `resume-*` fonts, and the Montserrat / Open Sans / Poppins packages
- [x] Update color scheme and typography
- [x] Redesign hero section (including a replacement for the removed Vanta birds animation)
- [x] Redesign project cards
- [x] Improve responsive layout (`npm run dev` exposes a Network URL for device testing; 404 page redesigned)
- [x] Add page transitions (View Transitions cross-fade via `onNavigate`)
- [x] Accessibility audit and improvements (axe: 0 violations, both themes; skip link, focus ring, `main` landmarks, decorative image fixes)
- [x] Hover parallax: landscape layers and headshot drift against the eased pointer (off for touch and reduced motion)
- [x] Hero birds: `HeroBirds.svelte` canvas boids flock over the lake, behind the nearest trees, scattering from the pointer (replaces the Vanta birds without a library)
- [x] Styled rich-text links (`RichTextLink.svelte`: accent underline, external links in a new tab)
- [x] Performance optimization (Core Web Vitals) (Lighthouse mobile 92→95, SEO 92→100: inlined CSS, CDN preconnect, responsive `srcset`, no empty links)
- [x] Performance pass (Nov 2026):
  - Pages and the stored resume PDF are cached on Netlify's durable CDN (`#lib/cache.ts`) and purged on publish by a signed Sanity webhook (`netlify/functions/purge-cache.mts`).
  - The landing page uses one Sanity query instead of five.
  - Responsive images are capped at the source width and get their real width and height (headshot CLS 0.01 → 0).
  - Caveat subsetting was tried and dropped (only 8 KB saved).
- [x] Deployed the performance pass (Nov 2026): `SANITY_WEBHOOK_SECRET` set in Netlify, the Sanity webhook points at `purge-cache`, and `/` serves from the edge cache (`cache-status: "Netlify Edge"; hit`).
- [x] Confirmed a publish purges the cache: the webhook got `202 Purged`, and the next request rendered a fresh page (`age: 1`). In the delivery log, `401` would mean the secrets differ
- [x] Accessibility pass (Nov 2026):
  - The hero grows at 400% zoom instead of clipping its copy.
  - A pause button for the hero birds, and the 404 cursor stops blinking after 5 s.
  - Named section regions, and named project cards.
  - New-tab notes for screen readers, and a "core skill" note on core chips.
  - Scroll padding under the fixed nav, and 24px footer icon targets.

---

## Phase 5: Sanity content for the redesign `STATUS: IN PROGRESS`

Move the redesign's hard-coded content into Sanity and map it to the front end.

### Tasks
- [x] `skills` singleton (groups of skills with a core flag; native fields, not the tags plugin) → `Skills.svelte`
- [x] `certification` documents (orderable; title, issuer, issued date, credential ID and URL) → `Certifications.svelte` (placeholder cards pad the last row)
- [x] Studio structure: Skills singleton and an orderable Certifications list
- [ ] Seed the dataset with the former hard-coded content, then enter the real cert date and credential ID
- [x] Replace `sanity-plugin-tags-v4` with native tag arrays (`string[]`, `layout: 'tags'`) on `project.tags` and `resume.skills`; remove `about.tags`; uninstall the plugin
- [x] Ran the `tags-to-strings` migration on production after release-4 went live, then deployed the studio
- [x] Resume skills grouped by relevance (`resume.skillGroups`: Core, UI & styling, Quality, Data & AI, Platforms) instead of one alphabetical list, on `/resume` and in the PDF
- [ ] Deploy the site, run the `resume-skill-groups` migration on production, deploy the studio, regenerate the resume PDFs; then remove the flat-`skills` fallback and the migration folder
- [x] Dropped the old-shape branch from `tagNames()`
- [x] `project.previewVideo` (optional MP4) → plays over the card screenshot on hover (`actions/hoverVideo.ts`; lazy, mouse/pen only, skipped for reduced motion)
- [ ] Record and upload a preview clip for each project
- [x] Multiple resumes: `resume` is a document list (duplicate to tailor), `resumeSettings` picks the site resume ("Show on site" action + "On site" badge), and "Generate Resume PDF" prints a resume via the `resume-pdf` Netlify function into its `pdf` field; `/Resume-Richard-Pastenes.pdf` streams the site resume's PDF (the static file is gone). Resume markup reordered for ATS read order (Experience, Skills, then the sidebar with Interests last)
- [x] `siteSettings` singleton (Site settings): SEO and sharing defaults (site name, home title, description, site URL, share image) rendered by `+layout.svelte` on every page, plus the site resume, moved from `resumeSettings`
- [x] Ran the `site-settings` migration on production (`resumeSettings` → `siteSettings`) and deleted it from the repo
- [x] Social handles moved from the hero to Site settings (`siteSettings.social`); the hero and footer share `SocialLinks.svelte` (the footer's GitHub icon is no longer hard-coded to the repo)
- [ ] Deploy the site, run the `social-to-site-settings` migration on production, deploy the studio; then remove the `hero.links` fallback in `+layout.server.ts` and the migration folder
- [ ] Remove the `resumeSettings` fallbacks (`siteResumeQuery`, the Studio's `useSiteResumeId`); fill in Site settings (site URL, share image)
- [ ] Label the existing resume, click "Show on site" and "Generate Resume PDF" after the site and studio deploys
- [x] Cover letters (`coverLetter`: job title, employer, job link, letterhead resume, letter): `/cover-letter?id=` prints under the resume's header; Generate Cover Letter PDF (one page, `Richard Pastenes Cover Letter - <job title> - <employer>.pdf`), Download PDF and Open PDF in the Studio
- [ ] Deploy the site, then the studio (the cover letter Generate button needs the site's updated `resume-pdf` function)
- [x] Resume `location` (first in the contact line, on the resume, its PDF and cover letters) and a `showInterests` toggle (off hides the Interests section)
- [x] Resume skills can be reordered by drag-and-drop within a group (`SortableTagsInput`)
- [x] Cover letter `location` (optional; replaces the letterhead resume's location on that letter)
- [ ] Deploy the site and the studio, fill in Location, and regenerate the resume PDFs

---

## Completed Work

_(Items will be moved here as phases are completed)_
