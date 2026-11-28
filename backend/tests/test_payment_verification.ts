import { PrismaClient } from "@prisma/client";
import { transferController } from "../src/controllers/transfer.controller";
import { walletController } from "../src/controllers/wallet.controller";
import { config } from "../src/config";

const prisma = new PrismaClient();

// Helper mock response
function createMockRes() {
  const res: any = {
    statusCode: 200,
    data: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.data = payload;
      return this;
    },
  };
  return res;
}

async function runPaymentSystemVerification() {
  console.log("================================================================================");
  console.log("🛡️ VERIFYING COMPLETE LANDCOIN PAYMENT, ESCROW & TRANSACTION HISTORY SYSTEM");
  console.log("================================================================================\n");

  try {
    // 1. Setup clean isolated test accounts
    const timestamp = Date.now();
    const buyerEmail = `test.buyer.${timestamp}@example.com`;
    const sellerEmail = `test.seller.${timestamp}@example.com`;

    const seller = await prisma.user.create({
      data: {
        email: sellerEmail,
        passwordHash: "$2a$10$testhash",
        fullName: "Ramesh Gowda (Landowner)",
        role: "LANDOWNER",
        walletAddress: `0xSeller_${timestamp}`,
        landCoinBalance: 0, // Initial balance: ₹0
        isActive: true,
      },
    });

    const buyer = await prisma.user.create({
      data: {
        email: buyerEmail,
        passwordHash: "$2a$10$testhash",
        fullName: "Siddharth Nair (Buyer)",
        role: "BUYER",
        walletAddress: `0xBuyer_${timestamp}`,
        landCoinBalance: 1000000, // Initial balance: ₹10,00,000
        isActive: true,
      },
    });

    const registrar = await prisma.user.findFirst({
      where: { role: "REGISTRAR", isActive: true },
    }) || await prisma.user.create({
      data: {
        email: `test.registrar.${timestamp}@example.com`,
        passwordHash: "$2a$10$testhash",
        fullName: "Official Registrar Bangalore",
        role: "REGISTRAR",
        walletAddress: `0xRegistrar_${timestamp}`,
        isActive: true,
      },
    });

    // 2. Create property owned by Landowner
    const property = await prisma.property.create({
      data: {
        propertyTitle: "Green Valley Agro Plot 44",
        state: "Karnataka",
        district: "Bengaluru Rural",
        taluk: "Devanahalli",
        village: "Kundana",
        surveyNumber: `SY-${timestamp % 10000}`,
        subdivisionNumber: "1A",
        area: 2.5,
        areaUnit: "Acres",
        propertyType: "AGRICULTURAL",
        locationDesc: "Near Devanahalli Airport corridor",
        askingPrice: 200000,
        isListedForSale: true,
        status: "ACTIVE",
        fraudRiskLevel: "LOW_RISK",
        jurisdictionKey: `KA-BLR-DEV-${timestamp % 10000}-1A`,
        registeredOwnerId: seller.id,
      },
    });

    console.log("--------------------------------------------------------------------------------");
    console.log("1. INITIAL BALANCES & SETUP VERIFICATION");
    console.log("--------------------------------------------------------------------------------");
    console.log(`Buyer: ${buyer.fullName} | Initial Wallet Balance: ₹${buyer.landCoinBalance.toLocaleString()}`);
    console.log(`Landowner: ${seller.fullName} | Initial Wallet Balance: ₹${seller.landCoinBalance.toLocaleString()}`);
    console.log(`Property: ${property.propertyTitle} (ID: ${property.id}, Survey: ${property.surveyNumber})\n`);

    if (buyer.landCoinBalance !== 1000000) throw new Error("Buyer initial balance mismatch");
    if (seller.landCoinBalance !== 0) throw new Error("Landowner initial balance mismatch");

    // 3. Buyer submits purchase offer for ₹2,00,000
    console.log("--------------------------------------------------------------------------------");
    console.log("2. BUYER INITIATES PURCHASE OFFER OF ₹2,00,000");
    console.log("--------------------------------------------------------------------------------");
    const purchaseAmount = 200000;
    const transferRequest = await prisma.ownershipTransferRequest.create({
      data: {
        requestId: `TRQ-${timestamp % 100000}`,
        propertyId: property.id,
        sellerId: seller.id,
        buyerId: buyer.id,
        buyerWallet: buyer.walletAddress!,
        agreedPrice: purchaseAmount,
        escrowAmount: purchaseAmount,
        status: "PENDING_SELLER_SELECTION",
        paymentStatus: "AWAITING_PAYMENT",
      },
    });
    console.log(`✅ Purchase offer created. ID: ${transferRequest.requestId}, Status: PENDING_SELLER_SELECTION\n`);

    // 4. Landowner accepts offer -> status becomes PENDING_REGISTRAR_REVIEW, AWAITING_PAYMENT
    console.log("--------------------------------------------------------------------------------");
    console.log("3. LANDOWNER ACCEPTS BUYER OFFER");
    console.log("--------------------------------------------------------------------------------");
    const mockSellerReq: any = {
      user: { id: seller.id, role: "LANDOWNER", fullName: seller.fullName },
      params: { id: transferRequest.id },
      body: { action: "ACCEPT" },
    };
    const sellerAcceptRes = createMockRes();
    await transferController.sellerResponse(mockSellerReq, sellerAcceptRes);
    console.log(`Seller response:`, sellerAcceptRes.data.message);

    const afterAcceptTRQ = await prisma.ownershipTransferRequest.findUnique({
      where: { id: transferRequest.id },
    });
    console.log(`✅ Status: ${afterAcceptTRQ!.status}, PaymentStatus: ${afterAcceptTRQ!.paymentStatus}, EscrowAmount: ₹${afterAcceptTRQ!.escrowAmount}\n`);

    // 5. REGISTRAR PREMATURE APPROVAL GUARD CHECK
    console.log("--------------------------------------------------------------------------------");
    console.log("4. REGISTRAR APPROVAL GUARD (CANNOT APPROVE WHILE AWAITING PAYMENT)");
    console.log("--------------------------------------------------------------------------------");
    const mockRegistrarPrematureReq: any = {
      user: { id: registrar.id, role: "REGISTRAR", fullName: registrar.fullName },
      params: { id: transferRequest.id },
      body: { decision: "APPROVED", reason: "Attempting premature approval" },
    };
    const prematureRes = createMockRes();
    await transferController.registrarExecuteTransfer(mockRegistrarPrematureReq, prematureRes);

    if (prematureRes.statusCode === 400) {
      console.log(`✅ PASS: Registrar approval correctly BLOCKED with HTTP 400! Message: "${prematureRes.data.message}"\n`);
    } else {
      throw new Error(`Guard failed! Expected HTTP 400 but got ${prematureRes.statusCode}`);
    }

    // 6. BUYER LOCKS PAYMENT IN ESCROW
    console.log("--------------------------------------------------------------------------------");
    console.log("5. BUYER CONFIRMS & LOCKS ₹2,00,000 INTO ESCROW");
    console.log("--------------------------------------------------------------------------------");
    const mockBuyerPayReq: any = {
      user: { id: buyer.id, role: "BUYER", fullName: buyer.fullName },
      params: { id: transferRequest.id },
    };
    const buyerPayRes = createMockRes();
    await transferController.buyerConfirmPayment(mockBuyerPayReq, buyerPayRes);

    console.log(`Buyer payment result:`, buyerPayRes.data.message);

    const buyerAfterPay = await prisma.user.findUnique({ where: { id: buyer.id } });
    const sellerAfterBuyerPay = await prisma.user.findUnique({ where: { id: seller.id } });
    const trqAfterPay = await prisma.ownershipTransferRequest.findUnique({ where: { id: transferRequest.id } });

    console.log(`Buyer balance after lock: ₹${buyerAfterPay!.landCoinBalance.toLocaleString()} (Expected: ₹8,00,000)`);
    console.log(`Landowner balance after lock: ₹${sellerAfterBuyerPay!.landCoinBalance.toLocaleString()} (Expected: ₹0 - escrow not released yet)`);
    console.log(`Transfer payment status: ${trqAfterPay!.paymentStatus} (Expected: PAYMENT_LOCKED)\n`);

    if (buyerAfterPay!.landCoinBalance !== 800000) {
      throw new Error(`Buyer balance after payment expected 800000, got ${buyerAfterPay!.landCoinBalance}`);
    }
    if (sellerAfterBuyerPay!.landCoinBalance !== 0) {
      throw new Error(`Landowner balance prematurely updated before registrar approval! Got ${sellerAfterBuyerPay!.landCoinBalance}`);
    }
    if (trqAfterPay!.paymentStatus !== "PAYMENT_LOCKED") {
      throw new Error(`Expected paymentStatus PAYMENT_LOCKED, got ${trqAfterPay!.paymentStatus}`);
    }

    // 7. REGISTRAR APPROVES TRANSFER & RELEASES ESCROW
    console.log("--------------------------------------------------------------------------------");
    console.log("6. REGISTRAR APPROVES DEED TRANSFER & RELEASES ESCROW");
    console.log("--------------------------------------------------------------------------------");
    const mockRegistrarExecReq: any = {
      user: { id: registrar.id, role: "REGISTRAR", fullName: registrar.fullName },
      params: { id: transferRequest.id },
      body: { decision: "APPROVED", reason: "Deed verified against Bhoomi survey records and IPFS document." },
    };
    const registrarExecRes = createMockRes();
    await transferController.registrarExecuteTransfer(mockRegistrarExecReq, registrarExecRes);

    console.log(`Registrar approval response:`, registrarExecRes.data.message);

    const buyerFinal = await prisma.user.findUnique({ where: { id: buyer.id } });
    const sellerFinal = await prisma.user.findUnique({ where: { id: seller.id } });
    const propertyFinal = await prisma.property.findUnique({ where: { id: property.id } });
    const trqFinal = await prisma.ownershipTransferRequest.findUnique({ where: { id: transferRequest.id } });

    console.log(`\nFinal Balances:`);
    console.log(`Buyer Final Balance: ₹${buyerFinal!.landCoinBalance.toLocaleString()} (Expected: ₹8,00,000)`);
    console.log(`Landowner Final Balance: ₹${sellerFinal!.landCoinBalance.toLocaleString()} (Expected: ₹2,00,000)`);
    console.log(`Property New Owner: ${propertyFinal!.registeredOwnerId} (Expected Buyer ID: ${buyer.id})`);
    console.log(`Transfer Final Status: ${trqFinal!.status}, PaymentStatus: ${trqFinal!.paymentStatus}\n`);

    if (buyerFinal!.landCoinBalance !== 800000) {
      throw new Error(`Buyer final balance expected 800000, got ${buyerFinal!.landCoinBalance}`);
    }
    if (sellerFinal!.landCoinBalance !== 200000) {
      throw new Error(`Landowner final balance expected 200000, got ${sellerFinal!.landCoinBalance}`);
    }
    if (propertyFinal!.registeredOwnerId !== buyer.id) {
      throw new Error(`Property ownership not transferred to buyer`);
    }
    if (trqFinal!.paymentStatus !== "COMPLETED") {
      throw new Error(`Payment status expected COMPLETED, got ${trqFinal!.paymentStatus}`);
    }

    // 8. VERIFY NOTIFICATIONS
    console.log("--------------------------------------------------------------------------------");
    console.log("7. VERIFY NOTIFICATIONS (EXACT REQUIRED WORDING)");
    console.log("--------------------------------------------------------------------------------");
    const sellerNotifs = await prisma.notification.findMany({
      where: { userId: seller.id },
      orderBy: { createdAt: "desc" },
    });
    const buyerNotifs = await prisma.notification.findMany({
      where: { userId: buyer.id },
      orderBy: { createdAt: "desc" },
    });

    console.log(`Landowner latest notifications:`);
    sellerNotifs.forEach(n => console.log(` - [${n.type}] ${n.title}: "${n.message}"`));

    console.log(`\nBuyer latest notifications:`);
    buyerNotifs.forEach(n => console.log(` - [${n.type}] ${n.title}: "${n.message}"`));

    const expectedSellerMsg = `Payment Received! ₹${purchaseAmount.toLocaleString()} has been credited to your wallet for the sale of Property ID ${property.id}.`;
    const expectedBuyerMsg = `Payment Successful! Your payment for Property ID ${property.id} has been completed.`;

    const hasSellerMsg = sellerNotifs.some(n => n.message === expectedSellerMsg);
    const hasBuyerMsg = buyerNotifs.some(n => n.message === expectedBuyerMsg);

    if (!hasSellerMsg) {
      throw new Error(`Missing expected landowner notification:\n"${expectedSellerMsg}"`);
    }
    console.log(`✅ PASS: Landowner received exact notification: "${expectedSellerMsg}"`);

    if (!hasBuyerMsg) {
      throw new Error(`Missing expected buyer notification:\n"${expectedBuyerMsg}"`);
    }
    console.log(`✅ PASS: Buyer received exact notification: "${expectedBuyerMsg}"\n`);

    // 9. VERIFY TRANSACTION HISTORY QUERIES FOR BOTH WALLETS
    console.log("--------------------------------------------------------------------------------");
    console.log("8. VERIFY WALLET TRANSACTION HISTORY FOR BOTH PARTIES");
    console.log("--------------------------------------------------------------------------------");
    // Query wallet for Buyer
    const mockBuyerWalletReq: any = { user: { id: buyer.id, role: "BUYER" } };
    const buyerWalletRes = createMockRes();
    await walletController.getWalletDetails(mockBuyerWalletReq, buyerWalletRes);

    const buyerTxs = buyerWalletRes.data.transactions;
    console.log(`Buyer Transaction History Records: ${buyerTxs.length}`);
    buyerTxs.forEach((t: any) => {
      console.log(` - Tx ${t.txHash.slice(0, 20)}... | Type: ${t.txType} | Amount: ₹${t.amount.toLocaleString()} | Property: ${t.transferRequest?.property?.propertyTitle || t.note} | Receiver: ${t.transferRequest?.seller?.fullName || t.toUser?.fullName || '—'}`);
    });

    const buyerDepositTx = buyerTxs.find((t: any) => t.txType === "ESCROW_DEPOSIT");
    if (!buyerDepositTx) throw new Error("Buyer transaction history missing ESCROW_DEPOSIT");
    if (buyerDepositTx.amount !== purchaseAmount) throw new Error("Buyer transaction amount mismatch");
    console.log(`✅ PASS: Buyer sees payment debit of ₹${buyerDepositTx.amount.toLocaleString()} with Property & Landowner details!`);

    // Query wallet for Landowner
    const mockSellerWalletReq: any = { user: { id: seller.id, role: "LANDOWNER" } };
    const sellerWalletRes = createMockRes();
    await walletController.getWalletDetails(mockSellerWalletReq, sellerWalletRes);

    const sellerTxs = sellerWalletRes.data.transactions;
    console.log(`\nLandowner Transaction History Records: ${sellerTxs.length}`);
    sellerTxs.forEach((t: any) => {
      console.log(` - Tx ${t.txHash.slice(0, 20)}... | Type: ${t.txType} | Amount: ₹${t.amount.toLocaleString()} | Property: ${t.transferRequest?.property?.propertyTitle || t.note} | Sender: ${t.transferRequest?.buyer?.fullName || t.fromUser?.fullName || '—'}`);
    });

    const sellerReleaseTx = sellerTxs.find((t: any) => t.txType === "ESCROW_RELEASE");
    if (!sellerReleaseTx) throw new Error("Landowner transaction history missing ESCROW_RELEASE");
    if (sellerReleaseTx.amount !== purchaseAmount) throw new Error("Landowner transaction amount mismatch");
    console.log(`✅ PASS: Landowner sees payment credit of ₹${sellerReleaseTx.amount.toLocaleString()} with Property & Buyer details!\n`);

    // 10. REFUND ESCROW TEST (WHEN REGISTRAR REJECTS)
    console.log("--------------------------------------------------------------------------------");
    console.log("9. VERIFY REFUND WHEN REGISTRAR REJECTS (MONEY RETURNED TO BUYER)");
    console.log("--------------------------------------------------------------------------------");
    const refundProp = await prisma.property.create({
      data: {
        propertyTitle: "Devanahalli Disputed Parcel 12",
        state: "Karnataka",
        district: "Bengaluru Rural",
        taluk: "Devanahalli",
        village: "Kundana",
        surveyNumber: `SY-REFUND-${timestamp % 1000}`,
        subdivisionNumber: "2B",
        area: 1.0,
        areaUnit: "Acres",
        propertyType: "AGRICULTURAL",
        locationDesc: "Disputed area test",
        askingPrice: 150000,
        isListedForSale: true,
        status: "ACTIVE",
        fraudRiskLevel: "LOW_RISK",
        jurisdictionKey: `KA-BLR-DEV-REFUND-${timestamp % 10000}-2B`,
        registeredOwnerId: seller.id,
      },
    });

    const refundTRQ = await prisma.ownershipTransferRequest.create({
      data: {
        requestId: `TRQ-REFUND-${timestamp % 10000}`,
        propertyId: refundProp.id,
        sellerId: seller.id,
        buyerId: buyer.id,
        buyerWallet: buyer.walletAddress!,
        agreedPrice: 150000,
        escrowAmount: 150000,
        status: "PENDING_REGISTRAR_REVIEW",
        paymentStatus: "AWAITING_PAYMENT",
      },
    });

    // Buyer pays 150,000 (balance 800,000 -> 650,000)
    await transferController.buyerConfirmPayment(
      { user: { id: buyer.id, role: "BUYER", fullName: buyer.fullName }, params: { id: refundTRQ.id } } as any,
      createMockRes()
    );

    const buyerMidRefund = await prisma.user.findUnique({ where: { id: buyer.id } });
    console.log(`Buyer balance after locking ₹1,50,000: ₹${buyerMidRefund!.landCoinBalance.toLocaleString()}`);

    // Registrar rejects transfer
    const mockRejectReq: any = {
      user: { id: registrar.id, role: "REGISTRAR", fullName: registrar.fullName },
      params: { id: refundTRQ.id },
      body: { decision: "REJECTED", reason: "Boundary dispute detected during field verification." },
    };
    const rejectRes = createMockRes();
    await transferController.registrarExecuteTransfer(mockRejectReq, rejectRes);

    const buyerAfterRefund = await prisma.user.findUnique({ where: { id: buyer.id } });
    const sellerAfterRefund = await prisma.user.findUnique({ where: { id: seller.id } });
    const trqAfterRefund = await prisma.ownershipTransferRequest.findUnique({ where: { id: refundTRQ.id } });

    console.log(`Buyer balance after rejection refund: ₹${buyerAfterRefund!.landCoinBalance.toLocaleString()} (Expected: ₹8,00,000 restored)`);
    console.log(`Landowner balance: ₹${sellerAfterRefund!.landCoinBalance.toLocaleString()} (Expected: ₹2,00,000 unchanged)`);
    console.log(`Transfer status: ${trqAfterRefund!.status}, PaymentStatus: ${trqAfterRefund!.paymentStatus}`);

    if (buyerAfterRefund!.landCoinBalance !== 800000) {
      throw new Error(`Refund failed! Buyer balance expected 800000, got ${buyerAfterRefund!.landCoinBalance}`);
    }
    if (sellerAfterRefund!.landCoinBalance !== 200000) {
      throw new Error(`Seller balance incorrectly modified during refund`);
    }
    console.log(`✅ PASS: Escrow refunded successfully upon Registrar rejection!\n`);

    console.log("================================================================================");
    console.log("🎉 ALL PAYMENT & ESCROW TESTS PASSED WITH 100% SUCCESS!");
    console.log("================================================================================");
    await prisma.$disconnect();
    process.exit(0);
  } catch (err: any) {
    console.error("❌ TEST FAILED:", err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

runPaymentSystemVerification();
