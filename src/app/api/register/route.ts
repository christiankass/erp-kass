import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function POST(req: Request) {
  try {
    const { companyName, companyType, rccm, idNat, nif, cnss, userName, phone, email, password, activeModules } = await req.json()

    if (!companyName || !userName || !phone || !email || !password || !companyType) {
      return NextResponse.json({ message: "Tous les champs obligatoires doivent être remplis." }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ message: "Cet email est déjà utilisé." }, { status: 400 })
    }

    // 1. Create the Company with a 7-day TRIAL
    const trialEndDate = new Date()
    trialEndDate.setDate(trialEndDate.getDate() + 7)

    const defaultModules = ["CRM", "SALES", "INVENTORY", "FINANCE", "HR", "OPS"]
    const finalModules = activeModules && Array.isArray(activeModules) && activeModules.length > 0 
      ? activeModules 
      : defaultModules

    const company = await prisma.company.create({
      data: { 
        name: companyName,
        type: companyType,
        rccm: rccm,
        idNat: idNat,
        nif: nif,
        cnss: cnss,
        licenseType: "TRIAL",
        licenseValidUntil: trialEndDate,
        activeModules: finalModules
      }
    })

    // 2. Hash the password for the new user
    const hashedPassword = await bcrypt.hash(password, 10)

    // 3. Create the Admin User for this Company
    // Wait, first find or create the SUPER_ADMIN role (we use SUPER_ADMIN for company owners initially)
    let role = await prisma.role.findUnique({ where: { name: "SUPER_ADMIN" } })
    if (!role) {
      role = await prisma.role.create({ data: { name: "SUPER_ADMIN" } })
    }

    const user = await prisma.user.create({
      data: {
        name: userName,
        phone: phone,
        email: email,
        password: hashedPassword,
        companyId: company.id,
        roleId: role.id
      }
    })

    revalidatePath('/admin/licenses')
    revalidatePath('/companies')
    return NextResponse.json({ message: "Entreprise créée avec succès.", companyId: company.id }, { status: 201 })
  } catch (error) {
    console.error("Erreur lors de l'inscription:", error)
    return NextResponse.json({ message: "Erreur interne du serveur." }, { status: 500 })
  }
}
