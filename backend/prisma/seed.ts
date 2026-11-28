import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Land Registry Seed Process...");

  // Clean existing tables in reverse dependency order
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.registrarReview.deleteMany();
  await prisma.fraudAlert.deleteMany();
  await prisma.blockchainTransaction.deleteMany();
  await prisma.ownershipRecord.deleteMany();
  await prisma.ownershipTransferRequest.deleteMany();
  await prisma.propertyDocument.deleteMany();
  await prisma.propertyDispute.deleteMany();
  await prisma.registrationApplication.deleteMany();
  await prisma.verificationRequest.deleteMany();
  await prisma.property.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Existing database records cleared.");

  // Standard Password for all accounts
  const passwordHash = await bcrypt.hash("Password123!", 10);

  // 1. Create System Admin and Registrar
  const admin = await prisma.user.create({
    data: {
      fullName: "Vikram Malhotra",
      email: "admin@landregistry.gov.in",
      passwordHash,
      role: "ADMIN",
      walletAddress: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      phone: "+91 98450 11001",
      jurisdiction: "Karnataka State",
      isActive: true,
      isVerified: true,
    },
  });

  const registrar = await prisma.user.create({
    data: {
      fullName: "Kavitha Sundaram",
      email: "registrar.blr@landregistry.gov.in",
      passwordHash,
      role: "REGISTRAR",
      walletAddress: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      phone: "+91 98450 22002",
      jurisdiction: "Bengaluru Urban",
      isActive: true,
      isVerified: true,
    },
  });

  // 2. Create Exactly 10 Land Owners
  const landownersData = [
    {
      fullName: "Rajeshwar Rao",
      email: "rajeshwar.rao@example.com",
      walletAddress: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
      phone: "+91 98450 44001",
      jurisdiction: "Bengaluru North",
    },
    {
      fullName: "Ananya Deshmukh",
      email: "ananya.deshmukh@example.com",
      walletAddress: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
      phone: "+91 98450 44002",
      jurisdiction: "Bengaluru South",
    },
    {
      fullName: "Sunil Gowda",
      email: "sunil.gowda@example.com",
      walletAddress: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
      phone: "+91 98450 44003",
      jurisdiction: "Hassan District",
    },
    {
      fullName: "Priya Chandrashekar",
      email: "priya.c@example.com",
      walletAddress: "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
      phone: "+91 98450 44004",
      jurisdiction: "Dakshina Kannada",
    },
    {
      fullName: "Ravi Kumar",
      email: "ravi.kumar@example.com",
      walletAddress: "0x2546BcD3c84621e976D8185a91A922aE77ECEc30",
      phone: "+91 98450 44005",
      jurisdiction: "Bengaluru East",
    },
    {
      fullName: "Suresh Patil",
      email: "suresh.patil@example.com",
      walletAddress: "0xbDA5747bFD65F08deb54cb465eB87D40e51B197E",
      phone: "+91 98450 44006",
      jurisdiction: "Mysuru",
    },
    {
      fullName: "Manjunath Swamy",
      email: "manjunath.swamy@example.com",
      walletAddress: "0xdD2FD4581271e230360230F9337D5c0430Bf44C0",
      phone: "+91 98450 44007",
      jurisdiction: "Bengaluru Urban",
    },
    {
      fullName: "Lakshmi Devi",
      email: "lakshmi.devi@example.com",
      walletAddress: "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
      phone: "+91 98450 44008",
      jurisdiction: "Mandya",
    },
    {
      fullName: "Venkatesh Murthy",
      email: "venkatesh.murthy@example.com",
      walletAddress: "0x09db221c97f4f6ddb1c97a1f592231ff61a5592a",
      phone: "+91 98450 44009",
      jurisdiction: "Shivamogga",
    },
    {
      fullName: "Kavita Joshi",
      email: "kavita.joshi@example.com",
      walletAddress: "0x40d58852e008d591873ea897a829e3a670e0a5c4",
      phone: "+91 98450 44010",
      jurisdiction: "Bengaluru South",
    },
  ];

  const landowners: any[] = [];
  for (const l of landownersData) {
    const user = await prisma.user.create({
      data: {
        ...l,
        passwordHash,
        role: "LANDOWNER",
        isActive: true,
        isVerified: true,
      },
    });
    landowners.push(user);
  }
  console.log(`🌾 10 Land Owners created.`);

  // 3. Create Exactly 10 Buyers
  const buyersData = [
    {
      fullName: "Arjun Venkatesh",
      email: "arjun.v@example.com",
      walletAddress: "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955",
      phone: "+91 98450 88001",
      jurisdiction: "Bengaluru South",
    },
    {
      fullName: "Deepika Narayan",
      email: "deepika.n@example.com",
      walletAddress: "0x236180554Cd979410E867288023314070acA3299",
      phone: "+91 98450 88002",
      jurisdiction: "Bengaluru Urban",
    },
    {
      fullName: "Kiran Mazumdar",
      email: "kiran.m@example.com",
      walletAddress: "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720",
      phone: "+91 98450 88003",
      jurisdiction: "Mysuru",
    },
    {
      fullName: "Rahul Sharma",
      email: "rahul.sharma@example.com",
      walletAddress: "0x3a4f6d8920bc7102e3895a123bc89f10a74d2b91",
      phone: "+91 98450 88004",
      jurisdiction: "Bengaluru North",
    },
    {
      fullName: "Sneha Reddy",
      email: "sneha.reddy@example.com",
      walletAddress: "0x4b5a6c7d8e9f0123456789abcdef0123456789ab",
      phone: "+91 98450 88005",
      jurisdiction: "Bengaluru East",
    },
    {
      fullName: "Amit Verma",
      email: "amit.verma@example.com",
      walletAddress: "0x5c6d7e8f9a0b123456789abcdef0123456789abc",
      phone: "+91 98450 88006",
      jurisdiction: "Bengaluru Urban",
    },
    {
      fullName: "Pooja Hegde",
      email: "pooja.hegde@example.com",
      walletAddress: "0x6d7e8f9a0b1c23456789abcdef0123456789abcd",
      phone: "+91 98450 88007",
      jurisdiction: "Dakshina Kannada",
    },
    {
      fullName: "Karthik Iyer",
      email: "karthik.iyer@example.com",
      walletAddress: "0x7e8f9a0b1c2d3456789abcdef0123456789abcde",
      phone: "+91 98450 88008",
      jurisdiction: "Hassan",
    },
    {
      fullName: "Neha Gupta",
      email: "neha.gupta@example.com",
      walletAddress: "0x8f9a0b1c2d3e456789abcdef0123456789abcdef",
      phone: "+91 98450 88009",
      jurisdiction: "Mandya",
    },
    {
      fullName: "Sanjay Kulkarni",
      email: "sanjay.kulkarni@example.com",
      walletAddress: "0x9a0b1c2d3e4f56789abcdef0123456789abcdef0",
      phone: "+91 98450 88010",
      jurisdiction: "Shivamogga",
    },
  ];

  const buyers: any[] = [];
  for (const b of buyersData) {
    const user = await prisma.user.create({
      data: {
        ...b,
        passwordHash,
        role: "BUYER",
        isActive: true,
        isVerified: true,
      },
    });
    buyers.push(user);
  }
  console.log(`🤝 10 Buyers created.`);

  // 4. Create Exactly 10 Properties - ONE Property per Land Owner
  const propertiesData = [
    {
      id: "PROP-KA-BLR-2026-1001",
      title: "Silver Oak Farmland Estate",
      district: "Bengaluru Urban",
      taluk: "Bengaluru North",
      village: "Yelahanka",
      surveyNumber: "101",
      subdivisionNumber: "01",
      area: 4.5,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Survey 101/01, Near Yelahanka Air Base Road, North Bengaluru",
      askingPrice: 6500000,
    },
    {
      id: "PROP-KA-BLR-2026-1002",
      title: "Greenfield Residential Villa Plot",
      district: "Bengaluru Urban",
      taluk: "Bengaluru South",
      village: "Begur",
      surveyNumber: "102",
      subdivisionNumber: "02",
      area: 2400,
      areaUnit: "SqFt",
      propertyType: "Residential",
      locationDesc: "Site 14, Greenfield Enclave, Begur Main Road",
      askingPrice: 4500000,
    },
    {
      id: "PROP-KA-HSN-2026-1003",
      title: "Sakleshpur Arabica Coffee Estate",
      district: "Hassan",
      taluk: "Sakleshpur",
      village: "Hanbal",
      surveyNumber: "103",
      subdivisionNumber: "01",
      area: 8.0,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Western Ghats Belt, Hanbal Hobli, Sakleshpur",
      askingPrice: 12000000,
    },
    {
      id: "PROP-KA-DKN-2026-1004",
      title: "Coastal Coconut & Areca Grove",
      district: "Dakshina Kannada",
      taluk: "Mangaluru",
      village: "Surathkal",
      surveyNumber: "104",
      subdivisionNumber: "01",
      area: 3.8,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Surathkal Beach Road, Mangaluru Taluk",
      askingPrice: 7500000,
    },
    {
      id: "PROP-KA-BLR-2026-1005",
      title: "Orchard Farmstead Estate",
      district: "Bengaluru Urban",
      taluk: "Anekal",
      village: "Sarjapura",
      surveyNumber: "105",
      subdivisionNumber: "01",
      area: 3.2,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Near Sarjapura Town Ring Road, Anekal Taluk",
      askingPrice: 5500000,
    },
    {
      id: "PROP-KA-MYS-2026-1006",
      title: "Chamundi Hill Agro Plantation",
      district: "Mysuru",
      taluk: "Mysuru Taluk",
      village: "Alanahalli",
      surveyNumber: "106",
      subdivisionNumber: "02",
      area: 5.0,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Opposite Chamundi Foothills Reserve, Alanahalli Village",
      askingPrice: 8000000,
    },
    {
      id: "PROP-KA-BLR-2026-1007",
      title: "Whitefield Commercial Tech Corridor Plot",
      district: "Bengaluru Urban",
      taluk: "Bengaluru East",
      village: "Whitefield",
      surveyNumber: "107",
      subdivisionNumber: "03",
      area: 1.25,
      areaUnit: "Acres",
      propertyType: "Commercial",
      locationDesc: "Plot 8B, EPIP Industrial Zone, Whitefield IT Corridor",
      askingPrice: 18000000,
    },
    {
      id: "PROP-KA-MND-2026-1008",
      title: "Kaveri Riverfront Sugarcane Farm",
      district: "Mandya",
      taluk: "Srirangapatna",
      village: "Arakere",
      surveyNumber: "108",
      subdivisionNumber: "01",
      area: 6.0,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Kaveri River Canal Basin, Arakere Hobli",
      askingPrice: 9000000,
    },
    {
      id: "PROP-KA-SHV-2026-1009",
      title: "Malnad Arecanut & Pepper Plantation",
      district: "Shivamogga",
      taluk: "Thirthahalli",
      village: "Agumbe Road",
      surveyNumber: "109",
      subdivisionNumber: "01",
      area: 7.5,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Western Ghats Rainforest Border, Thirthahalli",
      askingPrice: 11000000,
    },
    {
      id: "PROP-KA-BLR-2026-1010",
      title: "Electronic City Mixed Development Zone",
      district: "Bengaluru Urban",
      taluk: "Bengaluru South",
      village: "Electronic City",
      surveyNumber: "110",
      subdivisionNumber: "02",
      area: 2.0,
      areaUnit: "Acres",
      propertyType: "Commercial",
      locationDesc: "Near Phase 1 Metro Station, Electronic City",
      askingPrice: 22000000,
    },
  ];

  const sampleHashes = [
    "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb",
    "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
    "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
    "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451",
    "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
    "fcde2b2edba56bf408601fb721fe9b5c338d10ee429ea04fae5511b68fbf8fb9",
    "9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b",
    "1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
  ];

  for (let i = 0; i < 10; i++) {
    const p = propertiesData[i];
    const owner = landowners[i]; // Each landowner owns exactly one land
    const jurisdictionKey = `KA-${p.district.slice(0, 4).toUpperCase()}-${p.taluk.slice(0, 4).toUpperCase()}-${p.village.slice(0, 4).toUpperCase()}-SY${p.surveyNumber}-${p.subdivisionNumber}`;
    const docHash = sampleHashes[i];
    const cid = `QmRegisteredLandTitleDeedCID${(1001 + i).toString()}SHA256`;
    const txHash = `0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b${i.toString().padStart(4, "0")}`;

    const createdProperty = await prisma.property.create({
      data: {
        id: p.id,
        applicationRef: `APP-2026-KA-${1001 + i}`,
        propertyTitle: p.title,
        jurisdictionKey,
        state: "Karnataka",
        district: p.district,
        taluk: p.taluk,
        village: p.village,
        surveyNumber: p.surveyNumber,
        subdivisionNumber: p.subdivisionNumber,
        area: p.area,
        areaUnit: p.areaUnit,
        propertyType: p.propertyType,
        locationDesc: p.locationDesc,
        askingPrice: p.askingPrice,
        isListedForSale: true, // Available for buyers
        registeredOwnerId: owner.id,
        currentOwnerWallet: owner.walletAddress,
        blockchainTxHash: txHash,
        blockNumber: 1001 + i,
        status: "ACTIVE",
        fraudRiskLevel: "LOW_RISK",
        isDisputed: false,
        latestDocumentHash: docHash,
        latestIpfsCID: cid,
      },
    });

    // Create Supporting Title Deed
    await prisma.propertyDocument.create({
      data: {
        propertyId: createdProperty.id,
        documentType: "LandDeed",
        fileName: `${p.village}_Survey_${p.surveyNumber}_OfficialDeed.pdf`,
        mimeType: "application/pdf",
        fileSize: 1024 * (400 + i * 40),
        sha256Hash: docHash,
        ipfsCID: cid,
        ipfsGatewayUrl: `/api/v1/documents/ipfs/${cid}`,
        ipfsProvider: "LOCAL_ADAPTER",
        isVerified: true,
      },
    });

    // Create Initial Ownership Record
    await prisma.ownershipRecord.create({
      data: {
        propertyId: createdProperty.id,
        fromOwnerId: null,
        toOwnerId: owner.id,
        fromWallet: "0x0000000000000000000000000000000000000000",
        toWallet: owner.walletAddress || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        blockchainTxHash: txHash,
        blockNumber: 1001 + i,
        documentHash: docHash,
        ipfsCID: cid,
        transactionRef: `INITIAL-REG-${1001 + i}`,
      },
    });

    // Create Confirmed Blockchain Transaction
    await prisma.blockchainTransaction.create({
      data: {
        txHash,
        blockNumber: 1001 + i,
        eventType: "LandRegistered",
        propertyId: createdProperty.id,
        senderAddress: registrar.walletAddress || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        contractAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
        status: "CONFIRMED",
        gasUsed: "148200",
        details: JSON.stringify({
          propertyId: createdProperty.id,
          jurisdictionKey,
          ownerWallet: owner.walletAddress,
        }),
      },
    });
  }

  console.log(`🏡 Exactly 10 Registered Land Parcels created (1 per Land Owner).`);

  // 5. Seed 2 Pending Registration Applications awaiting Registrar Review
  const pendingApp1 = await prisma.registrationApplication.create({
    data: {
      applicationId: "APP-2026-KA-8801",
      applicantId: landowners[0].id, // Rajeshwar Rao
      propertyTitle: "Greenfield Coconut Orchard Plot 42",
      jurisdictionKey: "KA_BENGALURU_URBAN_YELAHANKA_JALAHALLI_42_01",
      state: "Karnataka",
      district: "Bengaluru Urban",
      taluk: "Yelahanka",
      village: "Jalahalli",
      surveyNumber: "42",
      subdivisionNumber: "01",
      area: 2.5,
      areaUnit: "Acres",
      propertyType: "AGRICULTURAL",
      locationDesc: "Survey No. 42/01, Near Jalahalli Metro Station. Boundaries: North: Panchayat Tar Road; South: Private farm; East: Canal; West: Plot 41",
      askingPrice: 6500000,
      isListedForSale: true,
      status: "PENDING_REVIEW",
      duplicateStatus: "NO_CONFLICT_FOUND",
      fraudRiskLevel: "LOW_RISK",
      fraudRiskScore: 0,
    },
  });

  const app1DocHash = crypto.createHash("sha256").update("APP_FORM16_DOC_8801").digest("hex");
  const app1Cid = `QmApp1Deed${app1DocHash.slice(0, 32)}`;
  await prisma.propertyDocument.create({
    data: {
      applicationId: pendingApp1.id,
      documentType: "LandDeed",
      fileName: "Jalahalli_Form16_Official_Deed_Signed.pdf",
      mimeType: "application/pdf",
      fileSize: 450120,
      ipfsCID: app1Cid,
      sha256Hash: app1DocHash,
      ipfsGatewayUrl: `/api/v1/documents/ipfs/${app1Cid}`,
      ipfsProvider: "LOCAL_ADAPTER",
      isVerified: true,
    },
  });

  const pendingApp2 = await prisma.registrationApplication.create({
    data: {
      applicationId: "APP-2026-KA-8802",
      applicantId: landowners[1].id, // Ananya Deshmukh
      propertyTitle: "Devanahalli Highway Commercial Plot 108",
      jurisdictionKey: "KA_BENGALURU_RURAL_DEVANAHALLI_KASABA_108_02",
      state: "Karnataka",
      district: "Bengaluru Rural",
      taluk: "Devanahalli",
      village: "Kasaba",
      surveyNumber: "108",
      subdivisionNumber: "02",
      area: 1.25,
      areaUnit: "Acres",
      propertyType: "COMMERCIAL",
      locationDesc: "NH-44 Airport Corridor, Kasaba Hobli. Boundaries: North: NH-44 Service Road; South: Estate; East: Logistics park; West: Reserved boundary",
      askingPrice: 8900000,
      isListedForSale: true,
      status: "PENDING_REVIEW",
      duplicateStatus: "NO_CONFLICT_FOUND",
      fraudRiskLevel: "LOW_RISK",
      fraudRiskScore: 5,
    },
  });

  const app2DocHash = crypto.createHash("sha256").update("APP_FORM16_DOC_8802").digest("hex");
  const app2Cid = `QmApp2Deed${app2DocHash.slice(0, 32)}`;
  await prisma.propertyDocument.create({
    data: {
      applicationId: pendingApp2.id,
      documentType: "LandDeed",
      fileName: "Devanahalli_Form16_Commercial_Deed.pdf",
      mimeType: "application/pdf",
      fileSize: 520840,
      ipfsCID: app2Cid,
      sha256Hash: app2DocHash,
      ipfsGatewayUrl: `/api/v1/documents/ipfs/${app2Cid}`,
      ipfsProvider: "LOCAL_ADAPTER",
      isVerified: true,
    },
  });

  // Notify Registrar about pending applications
  await prisma.notification.create({
    data: {
      userId: registrar.id,
      title: "New Land Registration Application",
      message: `A new land registration application (${pendingApp1.applicationId}) has been submitted by ${landowners[0].fullName} and requires your review.`,
      type: "INFO",
      link: `/registrar-review?appId=${pendingApp1.id}`,
    },
  });

  await prisma.notification.create({
    data: {
      userId: registrar.id,
      title: "New Land Registration Application",
      message: `A new land registration application (${pendingApp2.applicationId}) has been submitted by ${landowners[1].fullName} and requires your review.`,
      type: "INFO",
      link: `/registrar-review?appId=${pendingApp2.id}`,
    },
  });

  // System Initialization Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      actorRole: "ADMIN",
      action: "SYSTEM_INITIALIZED",
      affectedRecordType: "System",
      reason: "Seeded clean 10 Landowners, 10 Buyers, and 10 Properties",
    },
  });

  console.log("=======================================================");
  console.log("✅ Seed completed successfully! All extra accounts removed.");
  console.log("   - 1 Admin: admin@landregistry.gov.in");
  console.log("   - 1 Registrar: registrar.blr@landregistry.gov.in");
  console.log("   - 10 Land Owners (each owns 1 property)");
  console.log("   - 10 Buyers");
  console.log("   - Standard Password: Password123!");
  console.log("=======================================================");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
