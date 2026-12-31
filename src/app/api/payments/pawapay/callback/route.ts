import { NextResponse } from "next/server"
import { handleProviderCallback } from "@/lib/payments/online"

// Rappel de pawaPay à la fin d'un paiement (adresse à déclarer dans le tableau de bord pawaPay, rubrique « Callback URLs », dépôts).
// Son contenu n'est pas pris pour vrai : on n'en retient que le depositId, et le paiement n'est enregistré
// qu'après consultation de pawaPay (GET /v2/deposits/{depositId}) avec la clé de l'entreprise.
export async function POST(request: Request) {
  let depositId = ""
  try {
    const body = await request.json()
    depositId = String(body?.depositId ?? body?.data?.depositId ?? "").trim()
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  try {
    await handleProviderCallback(depositId)
  } catch (e) {
    console.error("Rappel pawaPay : vérification impossible", (e as Error).message)
  }
  return NextResponse.json({ ok: true })
}
