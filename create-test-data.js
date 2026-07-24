const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const company = await prisma.company.findFirst() || await prisma.company.create({ data: { name: 'Test Corp', isMainCompany: true } });
  let location = await prisma.location.findFirst({ where: { companyId: company.id, type: 'STORE' } });
  if (!location) {
    location = await prisma.location.create({ data: { name: 'Main Store', type: 'STORE', companyId: company.id } });
  }
  
  let product = await prisma.product.findFirst({ where: { name: 'Aspirine', companyId: company.id } });
  if (!product) {
    product = await prisma.product.create({ 
      data: { name: 'Aspirine', price: 10, stock: 100, type: 'MEDICINE', companyId: company.id }
    });
  }
  
  let stock = await prisma.stock.findFirst({ where: { productId: product.id, locationId: location.id } });
  if (!stock) {
    stock = await prisma.stock.create({
      data: { productId: product.id, locationId: location.id, quantity: 100 }
    });
  } else if (stock.quantity < 10) {
    await prisma.stock.update({ where: { id: stock.id }, data: { quantity: 100 } });
  }
  console.log('Test data ready. Product ID:', product.id);
}
main().finally(() => prisma.$disconnect());
