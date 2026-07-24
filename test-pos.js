const { processPosSale } = require('./.next/server/app/pos-actions.js');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
  const product = await prisma.product.findFirst({ where: { name: 'Aspirine' } });
  if (!product) return console.log('Product not found');
  
  const initialStock = product.stock;
  
  // Create a fake session context if possible. Actually processPosSale relies on getServerSession!
  // This means calling processPosSale directly from a node script won't work because getServerSession expects a Next.js request context.
  console.log('Cannot test Server Action directly outside Next.js context.');
}
test();
