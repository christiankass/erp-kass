# kassOne ERP

ERP multi-entreprises (Next.js 16, Prisma, PostgreSQL) : pharmacie, boutique (POS), entrepôt, finance, RH, ventes et opérations.

## Démarrage en local

```bash
npm ci
cp .env.example .env   # puis renseigner DATABASE_URL et NEXTAUTH_SECRET
npx prisma migrate deploy
npm run dev
```

## Base de données et migrations

Le schéma est dans `prisma/schema.prisma` et chaque changement doit passer par une migration :

```bash
npx prisma migrate dev --name description_du_changement   # en développement
npx prisma migrate deploy                                  # en production
```

### Base existante créée avec `prisma db push`

Si ta base a été créée avec `db push` (sans table `_prisma_migrations`), synchronise-la une dernière fois, puis marque les migrations comme déjà appliquées :

```bash
npx prisma db push
npx prisma migrate resolve --applied 20260712121008_init
npx prisma migrate resolve --applied 20260712123449_lot2_commercial
npx prisma migrate resolve --applied 20261011212939_lots_3_a_8_et_plan_comptable
```

Ensuite, utilise uniquement `prisma migrate deploy`.

## Fichiers envoyés

- Les avatars vont dans `public/uploads/avatars` (publics).
- Les ordonnances vont dans `storage/uploads/prescriptions` (ou `UPLOAD_DIR`). Elles ne sont servies qu'aux utilisateurs de l'entreprise, via `/api/files/prescriptions/<id>`.
- Les anciennes ordonnances de `public/uploads/prescriptions` restent lisibles par la nouvelle route. Déplace-les dans `storage/uploads/prescriptions` pour qu'elles ne soient plus publiques.

## Docker

Crée un fichier `.env` à côté de `docker-compose.yml` :

```
NEXTAUTH_SECRET=<openssl rand -base64 32>
POSTGRES_PASSWORD=<mot de passe fort>
```

Puis lance `docker compose up -d --build`. Le service `migrate` applique les migrations avant le démarrage de l'application.

Si un volume `pgdata` existe déjà, Postgres garde l'ancien mot de passe (`erp_password`) : mets cette valeur dans `POSTGRES_PASSWORD`, ou change le mot de passe dans Postgres.
