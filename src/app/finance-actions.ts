"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

async function getSessionCompanyId() {
  const session = await getServerSession(authOptions)
  return (session?.user as any)?.companyId as string | undefined
}

// ─── Plan Comptable ───────────────────────────────────────────────────────────

export async function getAccounts() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.account.findMany({ where: { companyId }, orderBy: { code: 'asc' } })
}

export async function createAccount(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const code = formData.get('code') as string
  const name = formData.get('name') as string
  const type = formData.get('type') as string

  if (!code || !name) return

  try {
    await prisma.account.create({ data: { code, name, type, companyId } })
  } catch (e) { /* ignore duplicate code */ }
  revalidatePath('/finance/accounts')
}

// ─── Journal des écritures ────────────────────────────────────────────────────

export async function getJournalEntries() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.journalEntry.findMany({
    where: { companyId },
    include: { lines: { include: { account: true } } },
    orderBy: { date: 'desc' }
  })
}

export async function createJournalEntry(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const reference = formData.get('reference') as string
  const description = formData.get('description') as string
  const debitAccountId = formData.get('debitAccountId') as string
  const debitAmount = parseFloat(formData.get('amount') as string)
  const creditAccountId = formData.get('creditAccountId') as string

  if (!reference || !debitAccountId || !creditAccountId || isNaN(debitAmount)) return

  // Vérifie que les comptes appartiennent à l'entreprise
  const [debitAcc, creditAcc] = await Promise.all([
    prisma.account.findFirst({ where: { id: debitAccountId, companyId } }),
    prisma.account.findFirst({ where: { id: creditAccountId, companyId } })
  ])
  if (!debitAcc || !creditAcc) return

  await prisma.journalEntry.create({
    data: {
      reference,
      description,
      companyId,
      lines: {
        create: [
          { accountId: debitAccountId, debit: debitAmount, credit: 0 },
          { accountId: creditAccountId, debit: 0, credit: debitAmount }
        ]
      }
    }
  })

  revalidatePath('/finance/journal')
}

// ─── Factures ────────────────────────────────────────────────────────────────

export async function getInvoices() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.invoice.findMany({
    where: { companyId },
    include: { customer: true, lines: { include: { product: true } } },
    orderBy: { createdAt: 'desc' }
  })
}

export async function updateInvoiceStatus(id: string, status: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  await prisma.invoice.updateMany({ where: { id, companyId }, data: { status } })
  revalidatePath('/finance/invoices')
}

export async function markInvoiceAsPaid(id: string, paymentMethod: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non autorisé")

  await prisma.$transaction(async (tx) => {
    // 1. Get the invoice
    const invoice = await tx.invoice.findFirst({
      where: { id, companyId }
    })
    
    if (!invoice || invoice.status === 'PAID') {
      throw new Error("Facture introuvable ou déjà payée")
    }

    // 2. Update status
    await tx.invoice.update({
      where: { id },
      data: { 
        status: 'PAID',
        paymentMethod
      }
    })

    // 3. Create accounting entries
    const getOrCreateAccount = async (code: string, name: string, type: string) => {
      let acc = await tx.account.findFirst({ where: { code, companyId } })
      if (!acc) {
        acc = await tx.account.create({ data: { code, name, type, companyId } })
      }
      return acc.id
    }

    const cashAccountId = await getOrCreateAccount(
      paymentMethod === 'CASH' ? '531' : '512', 
      paymentMethod === 'CASH' ? 'Caisse' : 'Banque', 
      'ASSET'
    )
    const receivablesAccountId = await getOrCreateAccount('411', 'Clients', 'ASSET')

    await tx.journalEntry.create({
      data: {
        reference: `PAY-${invoice.reference}`,
        description: `Règlement facture ${invoice.reference} (${paymentMethod})`,
        date: new Date(),
        companyId,
        lines: {
          create: [
            { accountId: cashAccountId, debit: invoice.total, credit: 0 },
            { accountId: receivablesAccountId, debit: 0, credit: invoice.total }
          ]
        }
      }
    })
  })

  revalidatePath('/finance/invoices')
  revalidatePath('/finance/journal')
}

export async function getInvoiceById(id: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null
  return await prisma.invoice.findFirst({
    where: { id, companyId },
    include: { customer: true, lines: { include: { product: true } } }
  })
}
