import { NextResponse } from "next/server"
import { handleProviderCallback } from "@/lib/payments/online"

// Rappel de FlexPay à la fin d'un paiement. Son contenu n'est pas signé : on n'en retient que le numéro
// de transaction, et le paiement n'est enregistré qu'après vérification auprès de FlexPay (/check).
export async function POST(request: Request) {
  let orderNumber = ""
  let reference = ""
  try {
    const body = await request.json()
    orderNumber = String(body?.orderNumber ?? body?.order_number ?? "").trim()
    reference = String(body?.reference ?? "").trim()
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  try {
    await handleProviderCallback(orderNumber, reference)
  } catch (e) {
    console.error("Rappel FlexPay : vérification impossible", (e as Error).message)
  }
  return NextResponse.json({ ok: true })
}
