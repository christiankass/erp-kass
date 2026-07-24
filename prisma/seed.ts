import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // 1. Create a default Company
  const company = await prisma.company.create({
    data: {
      name: 'Entreprise Principale',
    },
  })

  console.log(`Created company: ${company.name}`)

  // 2. Create a default Branch
  const branch = await prisma.branch.create({
    data: {
      name: 'Siège Social',
      companyId: company.id,
    },
  })

  console.log(`Created branch: ${branch.name}`)

  // 3. Create basic Roles
  const superAdminRole = await prisma.role.create({
    data: { name: 'Super Administrateur' },
  })

  const adminRole = await prisma.role.create({
    data: { name: 'Administrateur' },
  })

  const userRole = await prisma.role.create({
    data: { name: 'Utilisateur Standard' },
  })

  console.log('Created roles')

  // 4. Create an initial Super Admin user
  const bcrypt = require('bcryptjs')
  const hashedPassword = await bcrypt.hash('password123', 10)
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@erp.com',
      password: hashedPassword,
      name: 'Super Admin',
      roleId: superAdminRole.id,
      companyId: company.id,
      branchId: branch.id,
    },
  })

  console.log(`Created admin user: ${adminUser.email}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
