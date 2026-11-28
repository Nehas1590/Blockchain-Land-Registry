const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const stuckTransfers = await prisma.ownershipTransferRequest.findMany({
    where: {
      status: 'APPROVED_EXECUTED',
      paymentStatus: 'PAYMENT_LOCKED',
    },
    include: {
      property: true,
      seller: true,
      buyer: true,
    },
  });

  console.log(`Found ${stuckTransfers.length} stuck transfer(s) awaiting escrow settlement.`);

  for (const tr of stuckTransfers) {
    const escrowAmt = tr.escrowAmount || tr.agreedPrice || 0;
    const releaseTxHash = `0xescrow_release_${Date.now()}_${Math.floor(Math.random() * 1000000).toString(16)}`;

    await prisma.$transaction(async (tx) => {
      // 1. Credit landowner's wallet immediately
      await tx.user.update({
        where: { id: tr.sellerId },
        data: { landCoinBalance: { increment: escrowAmt } },
      });

      // 2. Record LandCoin release transaction
      await tx.landCoinTransaction.create({
        data: {
          txHash: releaseTxHash,
          fromUserId: tr.buyerId,
          toUserId: tr.sellerId,
          fromWallet: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
          toWallet: tr.seller.walletAddress || '0xSeller',
          amount: escrowAmt,
          transferRequestId: tr.id,
          propertyId: tr.propertyId,
          txType: 'ESCROW_RELEASE',
          status: 'CONFIRMED',
          blockNumber: 1048,
          note: `Payment released to landowner ${tr.seller.fullName} for sale of Property ID: ${tr.propertyId} (${tr.property.propertyTitle})`,
        },
      });

      // 3. Update transfer request payment status to COMPLETED
      await tx.ownershipTransferRequest.update({
        where: { id: tr.id },
        data: {
          paymentStatus: 'COMPLETED',
          escrowReleaseTxHash: releaseTxHash,
        },
      });

      // 4. Send exact notifications
      await tx.notification.create({
        data: {
          userId: tr.sellerId,
          title: 'Payment Received!',
          message: `Payment Received! ₹${escrowAmt.toLocaleString()} has been credited to your wallet for the sale of Property ID ${tr.propertyId}.`,
          type: 'SUCCESS',
          link: '/wallet',
        },
      });

      await tx.notification.create({
        data: {
          userId: tr.buyerId,
          title: 'Payment Successful!',
          message: `Payment Successful! Your payment for Property ID ${tr.propertyId} has been completed.`,
          type: 'SUCCESS',
          link: `/properties/${tr.propertyId}`,
        },
      });
    });

    console.log(`✅ Settled transfer ${tr.requestId}: Credited ₹${escrowAmt.toLocaleString()} to ${tr.seller.fullName} (${tr.seller.email})`);
  }
}

main()
  .catch((e) => {
    console.error('Error settling escrows:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
