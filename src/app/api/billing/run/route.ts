import { NextResponse } from "next/server"
import crypto from "crypto"
import { revalidatePath } from "next/cache"
import { runDueBilling } from "@/lib/billing-run"

// Facturation automatique des abonnements, à appeler une fois par jour par une tâche planifiée :
//   curl -X POST -H "Authorization: Bearer $BILLING_CRON_SECRET" https://votre-domaine/api/billing/run
export async function POST(req: Request) {
  const secret = process.env.BILLING_CRON_SECRET
  if (!secret) return NextResponse.json({ message: "BILLING_CRON_SECRET n'est pas configuré" }, { status: 503 })

  const given = Buffer.from(req.headers.get("authorization") || "")
  const expected = Buffer.from(`Bearer ${secret}`)
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return NextResponse.json({ message: "Non autorisé" }, { status: 401 })
  }

  const result = await runDueBilling()
  revalidatePath("/billing", "layout")
  revalidatePath("/finance", "layout")
  return NextResponse.json(result)
}
