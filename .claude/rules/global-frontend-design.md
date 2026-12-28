---
paths:
  - "**/*.{tsx,jsx,vue,svelte,astro,html,css,scss,sass,less}"
  - "**/tailwind.config.*"
  - "**/components/**"
---
# Frontend Rules

- The interface rules in `AGENTS.md` (Tailwind CSS v4 only, design-system tokens, `src/components/ui`) take precedence over this file.

- Inspect the installed framework and exact CSS/tool versions before writing code.
- Follow existing architecture and brand identity.
- Prefer shared design tokens and reusable components.
- Avoid arbitrary values when design tokens exist.
- Do not introduce duplicate CSS frameworks or dependencies without justification.
- Use semantic, accessible markup and keyboard-operable controls.
- Build intentional mobile layouts; prevent overflow, clipping, and overlap.
- Preserve business logic, API behavior, authorization, and validation.
- Test relevant viewports and interactions when browser tooling is available.
