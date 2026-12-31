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
  // Page de paiement envoyée aux clients : jamais affichée dans le cadre d'un autre site (bouton « Payer » piégé)
  async headers() {
    return [
      {
        source: "/payer/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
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
