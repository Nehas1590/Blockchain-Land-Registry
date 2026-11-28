import prisma from "../src/utils/prisma";
import { UserRole } from "../src/types";
import { transferController } from "../src/controllers/transfer.controller";
import { propertyController } from "../src/controllers/property.controller";
import crypto from "crypto";

async function runMultiBuyerTest() {
  console.log("=== Testing Multi-Buyer Competing Offer Flow ===");

  const timestamp = Date.now();
  const surveyNumber = `${Math.floor(1000 + Math.random() * 8999)}`;

  // 1. Create Landowner, Buyer 1, Buyer 2, and Registrar
  const owner = await prisma.user.create({
    data: {
      fullName: `Seller Landowner ${timestamp}`,
      email: `seller_${timestamp}@test.gov.in`,
      passwordHash: "hash123",
      role: UserRole.LANDOWNER,
      walletAddress: `0x${crypto.randomBytes(20).toString("hex")}`,
      phone: "+919876543210",
      isActive: true,
    },
  });

  const buyer1 = await prisma.user.create({
    data: {
      fullName: `Buyer One ${timestamp}`,
      email: `buyer1_${timestamp}@test.gov.in`,
      passwordHash: "hash123",
      role: UserRole.BUYER,
      walletAddress: `0x${crypto.randomBytes(20).toString("hex")}`,
      phone: "+919876543211",
      isActive: true,
    },
  });

  const buyer2 = await prisma.user.create({
    data: {
      fullName: `Buyer Two ${timestamp}`,
      email: `buyer2_${timestamp}@test.gov.in`,
      passwordHash: "hash123",
      role: UserRole.BUYER,
      walletAddress: `0x${crypto.randomBytes(20).toString("hex")}`,
      phone: "+919876543212",
      isActive: true,
    },
  });

  const registrar = await prisma.user.create({
    data: {
      fullName: `Registrar ${timestamp}`,
      email: `registrar_${timestamp}@test.gov.in`,
      passwordHash: "hash123",
      role: UserRole.REGISTRAR,
      walletAddress: `0x${crypto.randomBytes(20).toString("hex")}`,
      phone: "+919876543213",
      jurisdiction: "KA-BLR-001",
      isActive: true,
    },
  });

  console.log("1. Users created successfully.");

  // 2. Submit Land Registration
  const propertyTitle = `Orchard Parcel ${surveyNumber}`;
  const jurisdictionKey = `KA-BLR-${surveyNumber}`;
  const app = await prisma.registrationApplication.create({
    data: {
      applicationId: `APP-MULTI-${timestamp}`,
      applicantId: owner.id,
      propertyTitle,
      jurisdictionKey,
      state: "Karnataka",
      district: "Bengaluru Urban",
      taluk: "Anekal",
      village: "Sarjapura",
      surveyNumber,
      area: 2.5,
      areaUnit: "Acres",
      propertyType: "AGRICULTURAL",
      locationDesc: "Near Green Lake Road",
      fraudRiskLevel: "LOW_RISK",
      fraudRiskScore: 0,
      duplicateStatus: "NO_CONFLICT_FOUND",
      status: "PENDING_REVIEW",
    },
  });

  console.log("2. Registration application submitted:", app.applicationId);

  // 3. Registrar approves registration -> creates active property & notifies buyers
  let resStatus = 200;
  let resData: any = null;
  const mockRes = {
    status: (s: number) => {
      resStatus = s;
      return mockRes;
    },
    json: (d: any) => {
      resData = d;
      return mockRes;
    },
  } as any;

  await propertyController.reviewApplication(
    {
      user: registrar as any,
      params: { id: app.id },
      body: { decision: "APPROVED", reason: "Verified against Bhoomi Pahani records." },
    } as any,
    mockRes
  );

  console.log("3. Registrar approved registration. Status:", resStatus);
  const property = await prisma.property.findUnique({
    where: { jurisdictionKey },
  });
  if (!property) throw new Error("Property not found after approval");
  console.log("   Property Created:", property.id, property.propertyTitle, "Status:", property.status);

  // Check buyer notification
  const buyerNotif = await prisma.notification.findFirst({
    where: { userId: buyer1.id },
  });
  console.log("   Buyer 1 Notification Broadcasted:", buyerNotif?.title);

  // 4. Buyer 1 sends purchase offer (₹4,500,000)
  let b1ResData: any = null;
  const mockB1Res = {
    status: (s: number) => {
      resStatus = s;
      return mockB1Res;
    },
    json: (d: any) => {
      b1ResData = d;
      return mockB1Res;
    },
  } as any;

  await transferController.buyerRequestPurchase(
    {
      user: buyer1 as any,
      body: {
        propertyId: property.id,
        agreedPrice: "4500000",
        notes: "Offer of 45 Lakhs with instant escrow payment.",
      },
    } as any,
    mockB1Res
  );
  console.log("4. Buyer 1 submitted offer:", b1ResData?.transferRequest?.requestId, "Status:", b1ResData?.transferRequest?.status);

  // 5. Buyer 2 sends higher purchase offer (₹5,000,000)
  let b2ResData: any = null;
  const mockB2Res = {
    status: (s: number) => {
      resStatus = s;
      return mockB2Res;
    },
    json: (d: any) => {
      b2ResData = d;
      return mockB2Res;
    },
  } as any;

  await transferController.buyerRequestPurchase(
    {
      user: buyer2 as any,
      body: {
        propertyId: property.id,
        agreedPrice: "5000000",
        notes: "Offer of 50 Lakhs cash settlement.",
      },
    } as any,
    mockB2Res
  );
  console.log("5. Buyer 2 submitted offer:", b2ResData?.transferRequest?.requestId, "Status:", b2ResData?.transferRequest?.status);

  // 6. Landowner accepts Buyer 2's offer (₹5,000,000)
  let selResData: any = null;
  const mockSelRes = {
    status: (s: number) => {
      resStatus = s;
      return mockSelRes;
    },
    json: (d: any) => {
      selResData = d;
      return mockSelRes;
    },
  } as any;

  await transferController.sellerResponse(
    {
      user: owner as any,
      params: { id: b2ResData.transferRequest.id },
      body: { action: "ACCEPT" },
    } as any,
    mockSelRes
  );
  console.log("6. Landowner accepted Buyer 2. Rejected other offers:", selResData?.otherRequestsRejected);

  // Verify status of Buyer 1 (must be REJECTED) and Buyer 2 (must be PENDING_REGISTRAR_REVIEW)
  const req1 = await prisma.ownershipTransferRequest.findUnique({
    where: { id: b1ResData.transferRequest.id },
  });
  const req2 = await prisma.ownershipTransferRequest.findUnique({
    where: { id: b2ResData.transferRequest.id },
  });
  console.log("   Buyer 1 Request Status:", req1?.status, "(Reason:", req1?.rejectionReason, ")");
  console.log("   Buyer 2 Request Status:", req2?.status);

  if (req1?.status !== "REJECTED" || req2?.status !== "PENDING_REGISTRAR_REVIEW") {
    throw new Error("Selection validation failed!");
  }

  // 6b. Buyer 2 deposits payment into Escrow
  await transferController.buyerConfirmPayment(
    {
      user: buyer2 as any,
      params: { id: b2ResData.transferRequest.id },
    } as any,
    mockSelRes
  );
  console.log("   Buyer 2 payment locked in escrow.");

  // 7. Registrar executes transfer for Buyer 2
  let regExecData: any = null;
  const mockRegRes = {
    status: (s: number) => {
      resStatus = s;
      return mockRegRes;
    },
    json: (d: any) => {
      regExecData = d;
      return mockRegRes;
    },
  } as any;

  await transferController.registrarExecuteTransfer(
    {
      user: registrar as any,
      params: { id: b2ResData.transferRequest.id },
      body: {
        decision: "APPROVED",
        reason: "Valid stamp duty paid, Aadhaar biometric authentication complete.",
      },
    } as any,
    mockRegRes
  );
  console.log("7. Registrar signed on-chain. Blockchain Tx:", regExecData?.blockchainTxHash?.slice(0, 18) + "...");

  // 8. Confirm final recorded owner is Buyer 2
  const updatedProperty = await prisma.property.findUnique({
    where: { id: property.id },
    include: { registeredOwner: true },
  });

  console.log("8. Final Recorded Owner:", updatedProperty?.registeredOwner?.fullName);
  if (updatedProperty?.registeredOwnerId !== buyer2.id) {
    throw new Error("Ownership transfer did not update registeredOwnerId to Buyer 2!");
  }

  console.log("\n=======================================================");
  console.log("🎉 SUCCESS: Entire Landowner -> Multi-Buyer -> Landowner Accept -> Registrar Execute workflow works 100%!");
  console.log("=======================================================");
  process.exit(0);
}

runMultiBuyerTest()
  .catch((e) => {
    console.error("Test Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
