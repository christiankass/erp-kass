<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Interface : Tailwind CSS uniquement

- Tout le style passe par Tailwind CSS v4 (pas de Bootstrap, pas de Materialize, pas de nouveaux `style={{…}}` ni de CSS maison).
- Les jetons du design system (bleu de marque `brand-50…950` tiré du logo, couleurs `primary`, `canvas`, `surface`, `subtle`, `ink`, `muted`, `line`, `line-strong`, rayons `rounded-card` / `rounded-control`, ombres, `w-sidebar`, `h-topbar`) sont déclarés dans `@theme` de `src/app/globals.css`. Police : Geist (paquet `geist`, chargé dans `src/app/layout.tsx`).
- Navigation : le plan des pages est dans `src/components/navigation.tsx` ; il alimente le menu latéral (sections repliables par application) et le fil d'Ariane de la barre du haut. Une nouvelle page s'ajoute là.
- Réutiliser les composants de `src/components/ui` (Button, ButtonLink, IconButton, Card, Badge, Alert, Input, Select, Textarea, Field, FieldGrid, Table, PageHeader, SplitLayout, FilterTabs, Tabs, DropdownMenu, Modal, EmptyState…) et `cn()` de `src/lib/cn.ts`. Pas de `<button>` écrit à la main dans l'application : IconButton pour une icône seule, Button `variant="link"` ou `"danger-link"` pour une action discrète.
- Formulaire de création (nouveau client, nouvelle formule…) : jamais à côté de la liste. Un bouton `CreateDialog` (« Nouveau … ») dans les actions de `PageHeader` ouvre le formulaire dans une fenêtre ; la liste garde toute la largeur. `ActionForm` ferme la fenêtre seulement si l'enregistrement réussit.
- Fenêtres (`Modal`, `ConfirmDialog`, `CreateDialog`) : un formulaire en fenêtre se termine par `FormActions`. La fenêtre garde le titre en haut, fait défiler le contenu et colle `FormActions` en bas : les boutons restent visibles quelle que soit la hauteur de l’écran.
- Responsive : penser téléphone d'abord, puis `md:` (tablette) et `lg:` (ordinateur, menu latéral fixe). Norme vérifiée de 320 à 1536 px :
  - aucun défilement horizontal de la page ; pas de largeur fixe en px sur un conteneur (préférer `w-full`, `max-w-*`, `min-w-0`, `flex-wrap`, `wrap-break-word`) ; ne jamais masquer des données avec `overflow-hidden` ;
  - commandes de 44 px de haut au minimum sous 1024 px (déjà le cas pour Button, IconButton, Input/Select, FilterTabs) ;
  - boutons sur téléphone (< 640 px), règle unique : actions de `PageHeader` empilées pleine largeur ; boutons d'un formulaire pleine largeur (sauf `size="sm"`) ; fin de formulaire avec `FormActions` (action principale en dernier dans le code, affichée en haut) ; dans les fiches de tableau, boutons calés à droite ;
  - tableaux : `Table` passe en fiches sous 768 px (`stackOnMobile="lg"` jusqu'à 1024 px, `false` pour un défilement horizontal) ;
  - zones de sécurité iOS : `viewport-fit=cover` est déclaré dans `src/app/layout.tsx` ; un élément `fixed` collé à un bord utilise `env(safe-area-inset-*)` ;
  - contrôle : `node scripts/audit-responsive.mjs` (serveur lancé) doit finir sans problème.
- Autres blocs partagés : `src/components/documents` (factures, devis, bulletins imprimables), `src/components/public` (pages publiques), `src/components/inventory/StockTable` (tableaux de stock). Le site vitrine utilise la palette `site-*` déclarée dans `@theme`.
- `style={{…}}` seulement pour une valeur calculée à l'exécution (couleur venue des données, transformation qui suit la souris…).
