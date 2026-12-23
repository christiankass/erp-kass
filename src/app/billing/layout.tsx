import { requireModule } from "@/lib/modules-guard"

export default async function BillingLayout({ children }: { children: React.ReactNode }) {
  await requireModule("BILLING")
  return <>{children}</>
}
