<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Interface : Tailwind CSS uniquement

- Tout le style passe par Tailwind CSS v4 (pas de Bootstrap, pas de Materialize, pas de nouveaux `style={{…}}` ni de CSS maison).
- Les jetons du design system (couleurs `primary`, `canvas`, `surface`, `ink`, `muted`, `line`, rayons `rounded-card` / `rounded-control`, ombres, `w-sidebar`, `h-topbar`) sont déclarés dans `@theme` de `src/app/globals.css`.
- Réutiliser les composants de `src/components/ui` (Button, ButtonLink, Card, Badge, Input, Select, Field, Table, PageHeader, EmptyState) et `cn()` de `src/lib/cn.ts`.
- Responsive : penser téléphone d'abord, puis `md:` (tablette) et `lg:` (ordinateur, menu latéral fixe).
- `src/styles/legacy.css` ne sert qu'aux écrans pas encore convertis ; ne pas y ajouter de règles.
