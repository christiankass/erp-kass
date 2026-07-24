const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const code = 'KASS-KAS-F1726D';
  const companyId = 'ddce313a-d0c0-4c26-8e16-0a8bfd6348ab'; // Entreprise Principale

  const company = await prisma.company.findUnique({ where: { id: companyId } })
  const licenseKey = await prisma.licenseKey.findFirst({ where: { code } })

  console.log("Found company:", company.name);
  console.log("Found licenseKey:", licenseKey ? licenseKey.code : 'NULL');
  
  if (licenseKey) {
    if (licenseKey.companyName.toLowerCase() !== company.name.toLowerCase()) {
      console.log(`ERROR: Ce code a été généré pour "${licenseKey.companyName}", mais vous êtes connecté avec "${company.name}". Les noms doivent correspondre exactement.`);
    } else {
      console.log("SUCCESS!");
    }
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
