import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const users = await prisma.user.findMany()

  for (const user of users) {
    if (!user.password.startsWith("$2a$")) {
      console.log(`Hashing password for ${user.email}`)
      const hashedPassword = await bcrypt.hash(user.password, 10)
      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword }
      })
    }
  }
  console.log("Done hashing existing passwords.")
}

main().catch(console.error).finally(() => prisma.$disconnect())
