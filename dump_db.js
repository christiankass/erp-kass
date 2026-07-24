const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const keys = await prisma.licenseKey.findMany();
  console.log("ALL KEYS IN DB:", keys);
  
  const companies = await prisma.company.findMany();
  console.log("ALL COMPANIES:", companies);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
