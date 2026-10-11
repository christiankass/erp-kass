const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const user = await prisma.user.findFirst();
  if (!user) return console.log('No user');
  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl: '/test.png' }
    });
    console.log('Success');
  } catch(e) {
    console.log('ERROR:', e.message);
  }
}
main().finally(() => prisma.$disconnect());
