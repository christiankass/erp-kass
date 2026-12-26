<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Interface : Tailwind CSS uniquement

- Tout le style passe par Tailwind CSS v4 (pas de Bootstrap, pas de Materialize, pas de nouveaux `style={{…}}` ni de CSS maison).
- Les jetons du design system (couleurs `primary`, `canvas`, `surface`, `ink`, `muted`, `line`, rayons `rounded-card` / `rounded-control`, ombres, `w-sidebar`, `h-topbar`) sont déclarés dans `@theme` de `src/app/globals.css`.
- Réutiliser les composants de `src/components/ui` (Button, ButtonLink, IconButton, Card, Badge, Alert, Input, Select, Textarea, Field, FieldGrid, Table, PageHeader, SplitLayout, FilterTabs, Tabs, DropdownMenu, Modal, EmptyState…). Pas de `<button>` écrit à la main dans l'application : IconButton pour une icône seule, Button `variant="link"` ou `"danger-link"` pour une action discrète. et `cn()` de `src/lib/cn.ts`.
- Responsive : penser téléphone d'abord, puis `md:` (tablette) et `lg:` (ordinateur, menu latéral fixe).
- Autres blocs partagés : `src/components/documents` (factures, devis, bulletins imprimables), `src/components/public` (pages publiques), `src/components/inventory/StockTable` (tableaux de stock). Le site vitrine utilise la palette `site-*` déclarée dans `@theme`.
- `style={{…}}` seulement pour une valeur calculée à l'exécution (couleur venue des données, transformation qui suit la souris…).
