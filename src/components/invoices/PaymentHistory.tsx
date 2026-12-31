"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Undo2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { cancelPayment } from '@/app/finance-actions'
import { PAYMENT_METHODS, formatMoney } from '@/lib/invoicing'
import { Badge, Button, ConfirmDialog } from '@/components/ui'
import { cn } from '@/lib/cn'

type Payment = {
  id: string
  amount: number
  method: string
  reference: string | null
  date: Date
  cancelledAt: Date | null
  cancelReason: string | null
}

const day = (d: Date) => new Date(d).toLocaleDateString('fr-FR')

// Paiements reçus sur la fiche facture. Un encaissement annulé reste visible à l'écran
// (barré, avec son motif) mais n'apparaît pas sur la facture imprimée.
export default function PaymentHistory({ payments, currency, canCancel }: { payments: Payment[]; currency: string; canCancel: boolean }) {
  const router = useRouter()
  const [target, setTarget] = useState<Payment | null>(null)
  const [busy, setBusy] = useState(false)
  const money = (n: number) => formatMoney(n, currency)

  const confirmCancel = async (reason: string) => {
    if (!target) return
    setBusy(true)
    const result = await cancelPayment(target.id, reason)
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setTarget(null)
    toast.success('Encaissement annulé : le reste à payer est mis à jour')
    router.refresh()
  }

  return (
    <>
      <table className="w-full border-collapse text-[0.9rem]">
        <tbody>
          {payments.map(p => {
            const cancelled = Boolean(p.cancelledAt)
            return (
              <tr key={p.id} className={cn("border-b border-slate-100", cancelled && "text-slate-400 print:hidden")}>
                <td className="py-2 pr-2 align-top whitespace-nowrap text-slate-600">{day(p.date)}</td>
                <td className="px-2 py-2 align-top wrap-anywhere text-slate-600">
                  <span className={cn(cancelled && "line-through")}>
                    {PAYMENT_METHODS[p.method] || p.method}{p.reference && ` · ${p.reference}`}
                  </span>
                  {cancelled && (
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[0.8rem] text-slate-500">
                      <Badge tone="danger">Annulé le {day(p.cancelledAt!)}</Badge>
                      {p.cancelReason && <span>{p.cancelReason}</span>}
                    </span>
                  )}
                </td>
                <td className={cn("py-2 pl-2 text-right align-top font-semibold whitespace-nowrap", cancelled && "line-through")}>{money(p.amount)}</td>
                {canCancel && (
                  <td className="w-0 py-1.5 pl-2 text-right align-top print:hidden">
                    {!cancelled && (
                      <Button size="sm" variant="danger-ghost" onClick={() => setTarget(p)} aria-label={`Annuler l'encaissement de ${money(p.amount)}`}>
                        <Undo2 size={14} /> <span className="hidden sm:inline">Annuler</span>
                      </Button>
                    )}
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>

      <ConfirmDialog
        open={target !== null}
        onClose={() => setTarget(null)}
        busy={busy}
        title="Annuler cet encaissement ?"
        confirmLabel={<><Undo2 size={16} /> Annuler l&apos;encaissement</>}
        cancelLabel="Ne pas annuler"
        reasonLabel="Motif de l'annulation"
        reasonPlaceholder="Erreur de montant, chèque rejeté, doublon…"
        onConfirm={confirmCancel}
      >
        {target && (
          <p>
            Paiement de <strong>{money(target.amount)}</strong> du {day(target.date)} ({PAYMENT_METHODS[target.method] || target.method}).
          </p>
        )}
        <p>Il restera dans l&apos;historique, marqué annulé. L&apos;écriture de règlement est contre-passée, et le montant revient dans le reste à payer de la facture.</p>
      </ConfirmDialog>
    </>
  )
}
