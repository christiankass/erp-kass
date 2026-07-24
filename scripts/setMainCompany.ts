import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const kassOne = await prisma.company.findFirst({
    where: { name: 'kassOne' }
  })

  if (kassOne) {
    await prisma.company.update({
      where: { id: kassOne.id },
      data: { isMainCompany: true }
    })
    console.log('kassOne a été défini comme Super-Admin !')
  } else {
    // S'il n'y a pas de compagnie kassOne, on prend la toute première créée
    const firstCompany = await prisma.company.findFirst({
      orderBy: { createdAt: 'asc' }
    })
    
    if (firstCompany) {
      await prisma.company.update({
        where: { id: firstCompany.id },
        data: { isMainCompany: true }
      })
      console.log(`${firstCompany.name} a été définie comme Super-Admin !`)
    } else {
      console.log("Aucune entreprise trouvée dans la base.")
    }
  }
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
