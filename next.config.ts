import type { NextConfig } from "next";

// Domaines publics depuis lesquels les formulaires (Server Actions) sont acceptés.
// En production, IIS transmet la requête à Next avec `x-forwarded-host: 127.0.0.1:3000`
// alors que le navigateur envoie `origin: kassone.app` : sans cette liste, Next refuse
// chaque enregistrement (« Invalid Server Actions request »).
// Le domaine de NEXTAUTH_URL est ajouté automatiquement ; d'autres domaines peuvent
// être ajoutés dans SERVER_ACTIONS_ALLOWED_ORIGINS, séparés par des virgules.
function allowedOrigins() {
  const origins = new Set(["kassone.app", "www.kassone.app"]);
  try {
    if (process.env.NEXTAUTH_URL) origins.add(new URL(process.env.NEXTAUTH_URL).host);
  } catch {
    // NEXTAUTH_URL invalide : on garde la liste par défaut
  }
  for (const origin of (process.env.SERVER_ACTIONS_ALLOWED_ORIGINS ?? "").split(",")) {
    if (origin.trim()) origins.add(origin.trim());
  }
  return [...origins];
}

const nextConfig: NextConfig = {
  output: "standalone",
  // Logos et icônes du dossier public (logo_v2.png, logo-mark.png, icon.svg…) :
  // Next les sert avec max-age=0, si bien que le navigateur les redemande à chaque page.
  // On les garde un jour en cache, puis une semaine de plus pendant qu'il vérifie en arrière-plan.
  // Liste fermée de fichiers qui existent vraiment : un motif générique (*.png) couvrirait
  // aussi la page « introuvable » d'une image absente, qui contient les données de l'utilisateur.
  async headers() {
    return [
      {
        source: "/:file(logo_v2\\.png|logo-mark\\.png|logo\\.jpg|icon\\.svg)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ]
  },
  experimental: {
    serverActions: {
      allowedOrigins: allowedOrigins(),
      // La photo de profil peut peser jusqu'à 2 Mo (limite par défaut : 1 Mo)
      bodySizeLimit: "3mb",
    },
  },
};

export default nextConfig;
