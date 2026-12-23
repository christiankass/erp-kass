import { requireModule } from "@/lib/modules-guard"

export default async function FinanceLayout({ children }: { children: React.ReactNode }) {
  await requireModule("FINANCE")
  return <>{children}</>
}
