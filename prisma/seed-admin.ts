import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const existingUser = await prisma.user.findUnique({
    where: { email: 'admin@erp.com' }
  })

  if (!existingUser) {
    console.log("Admin user not found. Creating...")
    const adminRole = await prisma.role.upsert({
      where: { name: 'Admin' },
      update: {},
      create: { name: 'Admin' }
    })

    const hashedPassword = await bcrypt.hash('password123', 10)

    await prisma.user.create({
      data: {
        name: 'Administrateur',
        email: 'admin@erp.com',
        password: hashedPassword,
        roleId: adminRole.id
      }
    })
    console.log("Admin user created successfully!")
  } else {
    console.log("Admin user already exists.")
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
