import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function inspectUsers() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      walletAddress: true,
    },
    take: 10,
  });

  const properties = await prisma.property.findMany({
    select: {
      id: true,
      propertyTitle: true,
      registeredOwnerId: true,
      status: true,
      isListedForSale: true,
      latestIpfsCID: true,
      documents: {
        select: {
          id: true,
          documentType: true,
          ipfsCID: true,
        },
      },
    },
    take: 5,
  });

  const transfers = await prisma.ownershipTransferRequest.findMany({
    select: {
      id: true,
      propertyId: true,
      sellerId: true,
      buyerId: true,
      agreedPrice: true,
      status: true,
      paymentStatus: true,
    },
    take: 5,
  });

  console.log(JSON.stringify({ users, properties, transfers }, null, 2));
  await prisma.$disconnect();
}

inspectUsers();
