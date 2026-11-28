const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const txs = await prisma.landCoinTransaction.findMany({
    select: {
      id: true,
      txHash: true,
      txType: true,
      amount: true,
      fromUserId: true,
      toUserId: true,
      fromWallet: true,
      toWallet: true,
      transferRequestId: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });
  console.log(JSON.stringify(txs, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
