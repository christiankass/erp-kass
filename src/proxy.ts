import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

// Pages ouvertes sans connexion : site vitrine, connexion, inscription (et liens de paiement /payer/…).
// Toutes les autres pages sont celles de l'ERP : sans session valide (déconnexion,
// session expirée), on renvoie vers la connexion au lieu d'afficher une page vide.
const PUBLIC_PATHS = ["/", "/login", "/register", "/about", "/partners", "/careers", "/privacy", "/documentation"]

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (PUBLIC_PATHS.includes(pathname)) return NextResponse.next()
  // Page de paiement envoyée aux clients des entreprises : le lien (jeton secret) fait office d'accès
  if (pathname.startsWith("/payer/")) return NextResponse.next()

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
  if (token) return NextResponse.next()

  // Même hôte que la requête : Next renvoie alors une adresse relative au navigateur
  // (important derrière IIS, où l'hôte reçu par Next est 127.0.0.1:3000).
  const loginUrl = request.nextUrl.clone()
  loginUrl.pathname = "/login"
  loginUrl.search = ""
  loginUrl.searchParams.set("callbackUrl", pathname + search)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  // Ni les API (elles vérifient la session elles-mêmes), ni les fichiers Next, ni les fichiers publics (logos, images…)
  matcher: ["/((?!api|_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)"],
}
