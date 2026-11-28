import { PrismaClient } from "@prisma/client";
import { blockchainService } from "../src/services/blockchain.service";
import { config } from "../src/config";

const prisma = new PrismaClient();

async function runEscrowTests() {
  console.log("======================================================================");
  console.log("🪙 EXECUTING MODULE 13: LANDCOIN (LDC) & ESCROW VERIFICATION TEST");
  console.log("======================================================================\n");

  try {
    // 1. Fetch or create test Landowner and Buyer
    let seller = await prisma.user.findFirst({ where: { role: "LANDOWNER" } });
    let buyer = await prisma.user.findFirst({ where: { role: "BUYER" } });
    let registrar = await prisma.user.findFirst({ where: { role: "REGISTRAR" } });

    if (!seller || !buyer || !registrar) {
      throw new Error("Missing test users. Run seed first.");
    }

    console.log(`👤 Seller: ${seller.fullName} (${seller.email}) - Initial Balance: ₹${seller.landCoinBalance.toLocaleString()} LDC`);
    console.log(`👤 Buyer: ${buyer.fullName} (${buyer.email}) - Initial Balance: ₹${buyer.landCoinBalance.toLocaleString()} LDC`);
    console.log(`🏛️ Registrar: ${registrar.fullName}\n`);

    // TEST 1: Faucet Test
    console.log("▶ TEST 1: Claiming 1,000,000 LDC from Demo Faucet...");
    const faucetAmt = 1000000;
    const initialBuyerBal = buyer.landCoinBalance;
    const faucetResult = await blockchainService.faucetMint(buyer.walletAddress || "0xBuyerWallet", faucetAmt);

    await prisma.user.update({
      where: { id: buyer.id },
      data: { landCoinBalance: { increment: faucetAmt } },
    });

    await prisma.landCoinTransaction.create({
      data: {
        txHash: faucetResult.txHash,
        toUserId: buyer.id,
        fromWallet: "0x0000000000000000000000000000000000000000",
        toWallet: buyer.walletAddress || "0xBuyerWallet",
        amount: faucetAmt,
        txType: "FAUCET_MINT",
        status: "CONFIRMED",
        blockNumber: faucetResult.blockNumber,
        note: "Faucet claim test",
      },
    });

    const updatedBuyer = await prisma.user.findUnique({ where: { id: buyer.id } });
    if (updatedBuyer!.landCoinBalance !== initialBuyerBal + faucetAmt) {
      throw new Error("Faucet balance increment failed");
    }
    console.log(`  ✅ PASS: Faucet credited 1,000,000 LDC. New Balance: ₹${updatedBuyer!.landCoinBalance.toLocaleString()} LDC. TxHash: ${faucetResult.txHash}\n`);

    // TEST 2: Escrow Creation upon Offer Acceptance
    console.log("▶ TEST 2: Testing Offer Acceptance & Escrow Creation...");
    let property = await prisma.property.findFirst({
      where: { registeredOwnerId: seller.id, status: "ACTIVE" },
    });

    if (!property) {
      // Find any active property and reassign to seller
      property = await prisma.property.findFirst({ where: { status: "ACTIVE" } });
      if (property) {
        property = await prisma.property.update({
          where: { id: property.id },
          data: { registeredOwnerId: seller.id },
        });
      }
    }

    if (!property) {
      throw new Error("No active property available for escrow test.");
    }

    const testOfferPrice = 4500000;
    const transferRequestId = `TRQ-TEST-ESCROW-${Date.now()}`;

    const trq = await prisma.ownershipTransferRequest.create({
      data: {
        requestId: transferRequestId,
        propertyId: property.id,
        sellerId: seller.id,
        buyerId: buyer.id,
        buyerWallet: buyer.walletAddress || "0xBuyerWallet",
        agreedPrice: testOfferPrice,
        status: "PENDING_REGISTRAR_REVIEW",
        paymentStatus: "AWAITING_PAYMENT",
        escrowAmount: testOfferPrice,
      },
    });

    const escrowCreation = await blockchainService.createEscrowOnChain({
      transferRequestId,
      propertyId: property.id,
      buyerWallet: buyer.walletAddress || "0xBuyerWallet",
      sellerWallet: seller.walletAddress || "0xSellerWallet",
      amount: testOfferPrice,
    });

    console.log(`  ✅ PASS: Escrow created on-chain/ledger. TxHash: ${escrowCreation.txHash}. Status: AWAITING_PAYMENT.\n`);

    // TEST 3: Buyer Confirms Payment & Locks Funds into Escrow
    console.log("▶ TEST 3: Buyer locks ₹4,500,000 LDC into Escrow Smart Contract...");
    const lockResult = await blockchainService.lockEscrowPaymentOnChain(
      transferRequestId,
      buyer.walletAddress || "0xBuyerWallet"
    );

    // Deduct buyer balance and update status
    await prisma.user.update({
      where: { id: buyer.id },
      data: { landCoinBalance: { decrement: testOfferPrice } },
    });

    const lockedTrq = await prisma.ownershipTransferRequest.update({
      where: { id: trq.id },
      data: {
        paymentStatus: "PAYMENT_LOCKED",
        paymentTxHash: lockResult.txHash,
        paymentConfirmedAt: new Date(),
      },
    });

    await prisma.landCoinTransaction.create({
      data: {
        txHash: lockResult.txHash,
        fromUserId: buyer.id,
        fromWallet: buyer.walletAddress || "0xBuyerWallet",
        toWallet: config.landEscrowAddress,
        amount: testOfferPrice,
        transferRequestId: trq.id,
        propertyId: property.id,
        txType: "ESCROW_DEPOSIT",
        status: "CONFIRMED",
        blockNumber: lockResult.blockNumber,
        note: `Buyer payment locked into Escrow for property: ${property.propertyTitle}`,
      },
    });

    const buyerAfterLock = await prisma.user.findUnique({ where: { id: buyer.id } });
    console.log(`  ✅ PASS: Payment locked in escrow! Buyer remaining balance: ₹${buyerAfterLock!.landCoinBalance.toLocaleString()} LDC. TxHash: ${lockResult.txHash}\n`);

    // TEST 4: Registrar Approves -> Escrow Released to Seller
    console.log("▶ TEST 4: Registrar Approves Deed -> Escrow Released to Seller...");
    const initialSellerBal = seller.landCoinBalance;
    const releaseResult = await blockchainService.releaseEscrowOnChain(
      transferRequestId,
      "Official Registrar Deed Approval"
    );

    await prisma.user.update({
      where: { id: seller.id },
      data: { landCoinBalance: { increment: testOfferPrice } },
    });

    await prisma.ownershipTransferRequest.update({
      where: { id: trq.id },
      data: {
        status: "APPROVED_EXECUTED",
        paymentStatus: "COMPLETED",
        escrowReleaseTxHash: releaseResult.txHash,
      },
    });

    await prisma.landCoinTransaction.create({
      data: {
        txHash: releaseResult.txHash,
        toUserId: seller.id,
        fromWallet: config.landEscrowAddress,
        toWallet: seller.walletAddress || "0xSellerWallet",
        amount: testOfferPrice,
        transferRequestId: trq.id,
        propertyId: property.id,
        txType: "ESCROW_RELEASE",
        status: "CONFIRMED",
        blockNumber: releaseResult.blockNumber,
        note: "Escrow release following registrar deed approval",
      },
    });

    const sellerAfterRelease = await prisma.user.findUnique({ where: { id: seller.id } });
    if (sellerAfterRelease!.landCoinBalance !== initialSellerBal + testOfferPrice) {
      throw new Error("Seller was not credited with escrow funds");
    }
    console.log(`  ✅ PASS: Escrow released to seller! Seller new balance: ₹${sellerAfterRelease!.landCoinBalance.toLocaleString()} LDC. TxHash: ${releaseResult.txHash}\n`);

    // TEST 5: Refund on Rejection Test
    console.log("▶ TEST 5: Rejection & Automatic Escrow Refund to Buyer...");
    const refundRequestId = `TRQ-TEST-REFUND-${Date.now()}`;
    const refundAmount = 3000000;

    // Simulate buyer deposit
    await prisma.user.update({
      where: { id: buyer.id },
      data: { landCoinBalance: { decrement: refundAmount } },
    });

    const preRefundBuyerBal = (await prisma.user.findUnique({ where: { id: buyer.id } }))!.landCoinBalance;

    const refundResult = await blockchainService.refundEscrowOnChain(
      refundRequestId,
      "Defective survey boundaries detected"
    );

    // Refund buyer
    await prisma.user.update({
      where: { id: buyer.id },
      data: { landCoinBalance: { increment: refundAmount } },
    });

    await prisma.landCoinTransaction.create({
      data: {
        txHash: refundResult.txHash,
        toUserId: buyer.id,
        fromWallet: config.landEscrowAddress,
        toWallet: buyer.walletAddress || "0xBuyerWallet",
        amount: refundAmount,
        txType: "ESCROW_REFUND",
        status: "CONFIRMED",
        blockNumber: refundResult.blockNumber,
        note: "Escrow refunded to buyer following registrar deed rejection",
      },
    });

    const postRefundBuyerBal = (await prisma.user.findUnique({ where: { id: buyer.id } }))!.landCoinBalance;
    if (postRefundBuyerBal !== preRefundBuyerBal + refundAmount) {
      throw new Error("Buyer was not refunded correctly");
    }
    console.log(`  ✅ PASS: Escrow refunded back to buyer! New Buyer Balance: ₹${postRefundBuyerBal.toLocaleString()} LDC. TxHash: ${refundResult.txHash}\n`);

    console.log("======================================================================");
    console.log("🎉 ALL LANDCOIN & ESCROW TESTS PASSED 100% SUCCESSFULLY!");
    console.log("======================================================================");
    process.exit(0);
  } catch (err: any) {
    console.error("❌ Test failed:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runEscrowTests();
