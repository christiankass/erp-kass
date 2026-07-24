"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

async function getSessionCompanyId() {
  const session = await getServerSession(authOptions)
  return (session?.user as any)?.companyId as string | undefined
}

// ─── Employés ─────────────────────────────────────────────────────────────────

export async function getEmployees() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.employee.findMany({
    where: { companyId },
    include: { department: true }
  })
}

export async function createEmployee(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const firstName = formData.get('firstName') as string
  const lastName = formData.get('lastName') as string
  const email = formData.get('email') as string
  const position = formData.get('position') as string
  const contractType = (formData.get('contractType') as string) || 'CDI'
  const baseSalary = parseFloat(formData.get('baseSalary') as string) || 0
  const hireDateStr = formData.get('hireDate') as string
  const hireDate = hireDateStr ? new Date(hireDateStr) : new Date()

  if (!firstName || !lastName) return

  await prisma.employee.create({ 
    data: { 
      firstName, 
      lastName, 
      email, 
      position, 
      contractType,
      baseSalary,
      hireDate,
      companyId 
    } 
  })
  revalidatePath('/hr/employees')
}

export async function deleteEmployee(id: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  await prisma.employee.deleteMany({ where: { id, companyId } })
  revalidatePath('/hr/employees')
}

// ─── Congés ───────────────────────────────────────────────────────────────────

export async function getLeaveRequests() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.leaveRequest.findMany({
    where: { employee: { companyId } },
    include: { employee: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function createLeaveRequest(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const employeeId = formData.get('employeeId') as string
  const type = formData.get('type') as string
  const startDateStr = formData.get('startDate') as string
  const endDateStr = formData.get('endDate') as string

  if (!employeeId || !startDateStr || !endDateStr) return

  // Vérifie que l'employé appartient à l'entreprise
  const employee = await prisma.employee.findFirst({ where: { id: employeeId, companyId } })
  if (!employee) return

  await prisma.leaveRequest.create({
    data: {
      employeeId,
      type,
      startDate: new Date(startDateStr),
      endDate: new Date(endDateStr),
      status: 'PENDING'
    }
  })
  revalidatePath('/hr/leaves')
}

export async function updateLeaveRequestStatus(id: string, status: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  // Vérifie que la demande de congé appartient à un employé de cette entreprise
  const leave = await prisma.leaveRequest.findFirst({
    where: { id },
    include: { employee: true }
  })
  if (!leave || leave.employee.companyId !== companyId) return

  await prisma.leaveRequest.update({ where: { id }, data: { status } })
  revalidatePath('/hr/leaves')
}

// ─── Paie & Salaires ──────────────────────────────────────────────────────────

export async function getPayslips(month: number, year: number) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.payslip.findMany({
    where: { companyId, month, year },
    include: { employee: true },
    orderBy: { employee: { lastName: 'asc' } }
  })
}

export async function getPayslipById(id: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null
  return await prisma.payslip.findFirst({
    where: { id, companyId },
    include: { employee: true }
  })
}

export async function generateMonthlyPayroll(month: number, year: number) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  // 1. Get all active employees for this company
  const employees = await prisma.employee.findMany({
    where: { companyId }
  })

  // 2. Generate a DRAFT payslip for each employee if it doesn't already exist
  for (const emp of employees) {
    const existing = await prisma.payslip.findFirst({
      where: { companyId, employeeId: emp.id, month, year }
    })

    if (!existing) {
      // Calcul automatique des déductions liées au pointage
      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0)
      
      const absences = await prisma.attendance.count({
        where: {
          employeeId: emp.id,
          companyId,
          status: 'ABSENT',
          date: { gte: startDate, lte: endDate }
        }
      })
      
      const lateDays = await prisma.attendance.count({
        where: {
          employeeId: emp.id,
          companyId,
          status: 'LATE',
          date: { gte: startDate, lte: endDate }
        }
      })

      // Règle métier basique : 1 absence = 1/30ème du salaire déduit. 3 retards = 1 absence.
      const dailyRate = emp.baseSalary / 30
      const totalAbsenceDeduction = (absences + Math.floor(lateDays / 3)) * dailyRate

      // Avances sur salaire non encore remboursées (approuvées)
      const advances = await prisma.salaryAdvance.findMany({
        where: { employeeId: emp.id, companyId, status: 'APPROVED' }
      })
      
      const totalAdvances = advances.reduce((sum, a) => sum + a.amount, 0)
      const totalDeductions = totalAbsenceDeduction + totalAdvances

      const newPayslip = await prisma.payslip.create({
        data: {
          employeeId: emp.id,
          companyId,
          month,
          year,
          baseSalary: emp.baseSalary,
          deductions: totalDeductions,
          netSalary: emp.baseSalary - totalDeductions,
          status: 'DRAFT'
        }
      })
      
      // Marquer les avances comme remboursées
      if (advances.length > 0) {
        await prisma.salaryAdvance.updateMany({
          where: { employeeId: emp.id, companyId, status: 'APPROVED' },
          data: { status: 'PAID_BACK', monthToDeduct: month, yearToDeduct: year }
        })
      }
    }
  }

  revalidatePath('/hr/payroll')
}

export async function updatePayslip(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const id = formData.get('id') as string
  const bonuses = parseFloat(formData.get('bonuses') as string) || 0
  const deductions = parseFloat(formData.get('deductions') as string) || 0

  const payslip = await prisma.payslip.findFirst({ where: { id, companyId } })
  if (!payslip || payslip.status === 'PAID') return

  const netSalary = payslip.baseSalary + bonuses - deductions

  await prisma.payslip.update({
    where: { id },
    data: { bonuses, deductions, netSalary }
  })

  revalidatePath('/hr/payroll')
  revalidatePath(`/hr/payroll/${id}`)
}

export async function markPayslipAsPaid(id: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  await prisma.payslip.updateMany({
    where: { id, companyId },
    data: { status: 'PAID' }
  })
  revalidatePath('/hr/payroll')
  revalidatePath(`/hr/payroll/${id}`)
}

// ─── Pointage (Attendance) ────────────────────────────────────────────────────

export async function getDailyAttendance(dateStr: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  
  const date = new Date(dateStr)
  
  // Get all active employees
  const employees = await prisma.employee.findMany({ where: { companyId }, orderBy: { firstName: 'asc' } })
  
  // Get attendances for that day
  const attendances = await prisma.attendance.findMany({
    where: { companyId, date }
  })
  
  // Merge
  return employees.map(emp => {
    const record = attendances.find(a => a.employeeId === emp.id)
    return {
      employee: emp,
      attendance: record || null
    }
  })
}

export async function saveAttendance(dateStr: string, employeeId: string, status: string, notes: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  
  const date = new Date(dateStr)
  
  const existing = await prisma.attendance.findFirst({
    where: { companyId, employeeId, date }
  })
  
  if (existing) {
    await prisma.attendance.update({
      where: { id: existing.id },
      data: { status, notes }
    })
  } else {
    await prisma.attendance.create({
      data: { employeeId, date, status, notes, companyId }
    })
  }
  
  revalidatePath('/hr/attendance')
}

// ─── Avances sur Salaire ──────────────────────────────────────────────────────

export async function getSalaryAdvances() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.salaryAdvance.findMany({
    where: { companyId },
    include: { employee: true },
    orderBy: { requestDate: 'desc' }
  })
}

export async function requestSalaryAdvance(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const employeeId = formData.get('employeeId') as string
  const amount = parseFloat(formData.get('amount') as string) || 0
  const reason = formData.get('reason') as string

  if (!employeeId || amount <= 0) return

  await prisma.salaryAdvance.create({
    data: { employeeId, amount, reason, companyId, status: 'PENDING' }
  })
  revalidatePath('/hr/advances')
}

export async function updateAdvanceStatus(id: string, status: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  await prisma.salaryAdvance.updateMany({
    where: { id, companyId },
    data: { status }
  })
  revalidatePath('/hr/advances')
}
