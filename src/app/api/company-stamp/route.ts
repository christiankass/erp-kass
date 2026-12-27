import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionCompanyId } from "@/lib/session"

// Cachet de l'entreprise de l'utilisateur connecté. L'adresse ne contient aucun identifiant :
// une entreprise ne peut jamais obtenir le cachet d'une autre.
export async function GET() {
  const companyId = await getSessionCompanyId()
  if (!companyId) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const stamp = await prisma.companyStamp.findUnique({ where: { companyId } })
  if (!stamp) {
    return NextResponse.json({ error: "Aucun cachet" }, { status: 404 })
  }

  return new NextResponse(new Uint8Array(stamp.data), {
    headers: {
      "Content-Type": stamp.mimeType,
      // Même adresse pour toutes les entreprises : le cache reste propre à chaque navigateur
      // et l'adresse change (?v=…) à chaque nouveau cachet.
      "Cache-Control": "private, max-age=31536000, immutable",
      "Vary": "Cookie",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
