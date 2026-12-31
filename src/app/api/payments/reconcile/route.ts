import { NextResponse } from "next/server"
import crypto from "crypto"
import { reconcilePendingPayments } from "@/lib/payments/online"

// Rattrapage des paiements en ligne restés en attente (page fermée, rappel perdu), à appeler par une tâche planifiée,
// par exemple toutes les 15 minutes, avec le même secret que la facturation automatique :
//   curl -X POST -H "Authorization: Bearer $BILLING_CRON_SECRET" https://votre-domaine/api/payments/reconcile
export async function POST(req: Request) {
  const secret = process.env.BILLING_CRON_SECRET
  if (!secret) return NextResponse.json({ message: "BILLING_CRON_SECRET n'est pas configuré" }, { status: 503 })

  const given = Buffer.from(req.headers.get("authorization") || "")
  const expected = Buffer.from(`Bearer ${secret}`)
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return NextResponse.json({ message: "Non autorisé" }, { status: 401 })
  }
  return NextResponse.json(await reconcilePendingPayments(undefined, 100))
}
