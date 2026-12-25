import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionCompanyId } from "@/lib/session"

// Logo de l'entreprise de l'utilisateur connecté. L'adresse ne contient aucun identifiant :
// une entreprise ne peut jamais obtenir le logo d'une autre.
export async function GET() {
  const companyId = await getSessionCompanyId()
  if (!companyId) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const logo = await prisma.companyLogo.findUnique({ where: { companyId } })
  if (!logo) {
    return NextResponse.json({ error: "Aucun logo" }, { status: 404 })
  }

  return new NextResponse(new Uint8Array(logo.data), {
    headers: {
      "Content-Type": logo.mimeType,
      // Même adresse pour toutes les entreprises : le cache reste propre à chaque navigateur
      // et l'adresse change (?v=…) à chaque nouveau logo.
      "Cache-Control": "private, max-age=31536000, immutable",
      "Vary": "Cookie",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
