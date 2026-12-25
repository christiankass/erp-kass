import React from 'react'
import { getJournalEntries, createJournalEntry, getAccounts } from "@/app/finance-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { formatMoney } from "@/lib/invoicing"
import { Alert, Button, Card, Field, Input, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"

export default async function JournalPage() {
  const entries = await getJournalEntries()
  const accounts = await getAccounts()
  const company = await getCompanyInfo()
  const money = (n: number) => formatMoney(n, company?.currency || 'CDF')

  return (
    <div>
      <PageHeader title="Journal Comptable" subtitle="Enregistrement des écritures en partie double" />

      <SplitLayout
        asideWidth="380px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">Saisir une écriture</h2>
            {accounts.length === 0 ? (
              <Alert tone="warning">⚠️ Créez d&apos;abord des comptes dans le Plan Comptable.</Alert>
            ) : (
              <form action={createJournalEntry}>
                <Field label="Date de l'écriture" htmlFor="je-date">
                  <Input id="je-date" type="date" name="date" defaultValue={new Date().toISOString().split('T')[0]} required />
                </Field>
                <Field label="Référence Pièce" htmlFor="je-ref">
                  <Input id="je-ref" type="text" name="reference" placeholder="FAC-2026-001" required />
                </Field>
                <Field label="Libellé" htmlFor="je-desc">
                  <Input id="je-desc" type="text" name="description" placeholder="Description de l'opération" />
                </Field>
                <hr className="mb-5 border-line" />
                <Field label="Compte à Débiter" htmlFor="je-debit">
                  <Select id="je-debit" name="debitAccountId" required>
                    <option value="">-- Choisir un compte --</option>
                    {accounts.map(a => <option key={a.id} value={a.id}>[{a.code}] {a.name}</option>)}
                  </Select>
                </Field>
                <Field label="Compte à Créditer" htmlFor="je-credit">
                  <Select id="je-credit" name="creditAccountId" required>
                    <option value="">-- Choisir un compte --</option>
                    {accounts.map(a => <option key={a.id} value={a.id}>[{a.code}] {a.name}</option>)}
                  </Select>
                </Field>
                <Field label={`Montant (${company?.currency || "CDF"})`} htmlFor="je-amount" hint="Montant appliqué au débit ET au crédit (partie double)">
                  <Input id="je-amount" type="number" step="0.01" min="0.01" name="amount" required />
                </Field>
                <Button type="submit" className="w-full">Enregistrer l&apos;écriture</Button>
              </form>
            )}
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Écritures du Journal</h2>
          <Table>
            <THead>
              <tr>
                <Th>Date & Réf.</Th>
                <Th>Compte</Th>
                <Th className="text-right">Débit</Th>
                <Th className="text-right">Crédit</Th>
              </tr>
            </THead>
            <TBody>
              {entries.map(entry => (
                <React.Fragment key={entry.id}>
                  <tr>
                    <Td colSpan={4} className="bg-slate-50 text-[0.85rem] font-bold text-primary-dark">
                      {new Date(entry.date).toLocaleDateString('fr-FR')} — {entry.reference}
                      <span className="ml-4 font-normal text-muted">{entry.description}</span>
                    </Td>
                  </tr>
                  {entry.lines.map(line => (
                    <Tr key={line.id}>
                      <Td></Td>
                      <Td className={cn("text-[0.9rem]", line.credit > 0 && "pl-8")}>
                        <span className="font-mono text-muted">[{line.account.code}]</span> {line.account.name}
                      </Td>
                      <Td className={cn("text-right whitespace-nowrap", line.debit > 0 && "font-semibold text-green-800")}>
                        {line.debit > 0 ? money(line.debit) : '—'}
                      </Td>
                      <Td className={cn("text-right whitespace-nowrap", line.credit > 0 && "font-semibold text-red-800")}>
                        {line.credit > 0 ? money(line.credit) : '—'}
                      </Td>
                    </Tr>
                  ))}
                </React.Fragment>
              ))}
              {entries.length === 0 && <EmptyRow colSpan={4}>Aucune écriture comptable.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
