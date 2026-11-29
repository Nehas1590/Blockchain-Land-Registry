import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

function generateSha256(content: string): string {
  return crypto.createHash("sha256").update(content).digest("hex");
}

async function main() {
  console.log("🌱 Starting Land Registry Clean Demo Setup...");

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
  await prisma.landCoinTransaction.deleteMany();
  await prisma.property.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Previous database records cleared.");

  // Standard Password for all demo accounts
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
      landCoinBalance: 50000000,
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
      jurisdiction: "Bengaluru Urban SRO",
      isActive: true,
      isVerified: true,
      landCoinBalance: 20000000,
    },
  });

  // 2. Exactly 10 Land Owners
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
        landCoinBalance: 25000000,
      },
    });
    landowners.push(user);
  }
  console.log(`🌾 Exactly 10 Land Owners created.`);

  // 3. Exactly 10 Buyers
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
        landCoinBalance: 15000000,
      },
    });
    buyers.push(user);
  }
  console.log(`🤝 Exactly 10 Buyers created.`);

  // 4. Exactly 10 Properties - ONE Property per Land Owner
  const propertiesData = [
    {
      id: "PROP-KA-BLR-2026-1001",
      title: "Silver Oak Farmland Estate",
      district: "Bengaluru Urban",
      taluk: "Bengaluru North",
      village: "Yelahanka",
      hobli: "Yelahanka Hobli",
      surveyNumber: "101",
      subdivisionNumber: "01",
      area: 4.5,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Survey 101/01, Near Yelahanka Air Base Road, North Bengaluru",
      boundariesNorth: "Panchayat Tar Road",
      boundariesSouth: "Survey 101/02 Farmland",
      boundariesEast: "Drainage Canal Basin",
      boundariesWest: "Private Coconut Grove",
      askingPrice: 6500000,
    },
    {
      id: "PROP-KA-BLR-2026-1002",
      title: "Greenfield Residential Villa Plot",
      district: "Bengaluru Urban",
      taluk: "Bengaluru South",
      village: "Begur",
      hobli: "Begur Hobli",
      surveyNumber: "102",
      subdivisionNumber: "02",
      area: 2400,
      areaUnit: "SqFt",
      propertyType: "Residential",
      locationDesc: "Site 14, Greenfield Enclave, Begur Main Road",
      boundariesNorth: "30ft Layout Road",
      boundariesSouth: "Site No 15",
      boundariesEast: "Site No 13",
      boundariesWest: "Private Compound Wall",
      askingPrice: 4500000,
    },
    {
      id: "PROP-KA-HSN-2026-1003",
      title: "Sakleshpur Arabica Coffee Estate",
      district: "Hassan",
      taluk: "Sakleshpur",
      village: "Hanbal",
      hobli: "Hanbal Hobli",
      surveyNumber: "103",
      subdivisionNumber: "01",
      area: 8.0,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Western Ghats Belt, Hanbal Hobli, Sakleshpur",
      boundariesNorth: "Forest Boundary Reserve",
      boundariesSouth: "Stream Waterway",
      boundariesEast: "Coffee Plantation Plot 104",
      boundariesWest: "Hanbal PWD Road",
      askingPrice: 12000000,
    },
    {
      id: "PROP-KA-DKN-2026-1004",
      title: "Coastal Coconut & Areca Grove",
      district: "Dakshina Kannada",
      taluk: "Mangaluru",
      village: "Surathkal",
      hobli: "Surathkal Hobli",
      surveyNumber: "104",
      subdivisionNumber: "01",
      area: 3.8,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Surathkal Beach Road, Mangaluru Taluk",
      boundariesNorth: "Beach Approach Road",
      boundariesSouth: "Private Areca Farm",
      boundariesEast: "Coastal Canal",
      boundariesWest: "Govt Poramboke Land",
      askingPrice: 7500000,
    },
    {
      id: "PROP-KA-BLR-2026-1005",
      title: "Orchard Farmstead Estate",
      district: "Bengaluru Urban",
      taluk: "Anekal",
      village: "Sarjapura",
      hobli: "Sarjapura Hobli",
      surveyNumber: "105",
      subdivisionNumber: "01",
      area: 3.2,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Near Sarjapura Town Ring Road, Anekal Taluk",
      boundariesNorth: "Village Cart Track",
      boundariesSouth: "Survey 105/02 Farm",
      boundariesEast: "Mango Orchard",
      boundariesWest: "Sarjapura Main Road",
      askingPrice: 5500000,
    },
    {
      id: "PROP-KA-MYS-2026-1006",
      title: "Chamundi Hill Agro Plantation",
      district: "Mysuru",
      taluk: "Mysuru Taluk",
      village: "Alanahalli",
      hobli: "Varuna Hobli",
      surveyNumber: "106",
      subdivisionNumber: "02",
      area: 5.0,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Opposite Chamundi Foothills Reserve, Alanahalli Village",
      boundariesNorth: "Chamundi Foothill Buffer Zone",
      boundariesSouth: "Village Settlement",
      boundariesEast: "Lake Catchment",
      boundariesWest: "Varuna Canal Bund",
      askingPrice: 8000000,
    },
    {
      id: "PROP-KA-BLR-2026-1007",
      title: "Whitefield Commercial Tech Corridor Plot",
      district: "Bengaluru Urban",
      taluk: "Bengaluru East",
      village: "Whitefield",
      hobli: "K.R. Puram Hobli",
      surveyNumber: "107",
      subdivisionNumber: "03",
      area: 1.25,
      areaUnit: "Acres",
      propertyType: "Commercial",
      locationDesc: "Plot 8B, EPIP Industrial Zone, Whitefield IT Corridor",
      boundariesNorth: "60ft Industrial Sector Road",
      boundariesSouth: "Tech Park Perimeter",
      boundariesEast: "Substation Boundary",
      boundariesWest: "Software Campus Gate 2",
      askingPrice: 18000000,
    },
    {
      id: "PROP-KA-MND-2026-1008",
      title: "Kaveri Riverfront Sugarcane Farm",
      district: "Mandya",
      taluk: "Srirangapatna",
      village: "Arakere",
      hobli: "Arakere Hobli",
      surveyNumber: "108",
      subdivisionNumber: "01",
      area: 6.0,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Kaveri River Canal Basin, Arakere Hobli",
      boundariesNorth: "Kaveri Branch Channel",
      boundariesSouth: "Sugar Factory Link Road",
      boundariesEast: "Paddy Field 108/02",
      boundariesWest: "River Embankment",
      askingPrice: 9000000,
    },
    {
      id: "PROP-KA-SHV-2026-1009",
      title: "Malnad Arecanut & Pepper Plantation",
      district: "Shivamogga",
      taluk: "Thirthahalli",
      village: "Agumbe Road",
      hobli: "Agumbe Hobli",
      surveyNumber: "109",
      subdivisionNumber: "01",
      area: 7.5,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Western Ghats Rainforest Border, Thirthahalli",
      boundariesNorth: "Hill Slope Reserve",
      boundariesSouth: "Thirthahalli Highway",
      boundariesEast: "Perennial Stream",
      boundariesWest: "Estate Boundary Wall",
      askingPrice: 11000000,
    },
    {
      id: "PROP-KA-BLR-2026-1010",
      title: "Electronic City Mixed Development Zone",
      district: "Bengaluru Urban",
      taluk: "Bengaluru South",
      village: "Electronic City",
      hobli: "Begur Hobli",
      surveyNumber: "110",
      subdivisionNumber: "02",
      area: 2.0,
      areaUnit: "Acres",
      propertyType: "Commercial",
      locationDesc: "Near Phase 1 Metro Station, Electronic City",
      boundariesNorth: "Tollway Service Lane",
      boundariesSouth: "Industrial Enclave",
      boundariesEast: "Metro Viaduct",
      boundariesWest: "Hardware Park",
      askingPrice: 22000000,
    },
  ];

  for (let i = 0; i < 10; i++) {
    const p = propertiesData[i];
    const owner = landowners[i]; // Each landowner owns exactly their own property
    const jurisdictionKey = `KA-${p.district.slice(0, 4).toUpperCase()}-${p.taluk.slice(0, 4).toUpperCase()}-${p.village.slice(0, 4).toUpperCase()}-SY${p.surveyNumber}-${p.subdivisionNumber}`;
    const appId = `APP-2026-KA-${1001 + i}`;

    const rtcHash = generateSha256(`RTC_PAHANI_RECORD_${p.surveyNumber}_${owner.id}`);
    const deedHash = generateSha256(`KAVERI_SALE_DEED_${p.surveyNumber}_${owner.id}`);
    const ecHash = generateSha256(`ENCUMBRANCE_CERT_${p.surveyNumber}_${owner.id}`);
    const treeHash = generateSha256(`FAMILY_TREE_VAMSHA_${p.surveyNumber}_${owner.id}`);

    const rtcCid = `QmBhoomiRTC${p.surveyNumber}KA${(1001 + i).toString()}`;
    const deedCid = `QmKaveriDeed${p.surveyNumber}KA${(1001 + i).toString()}`;
    const ecCid = `QmKaveriEC15${p.surveyNumber}KA${(1001 + i).toString()}`;
    const treeCid = `QmVamshaTree${p.surveyNumber}KA${(1001 + i).toString()}`;

    const txHash = `0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b${i.toString().padStart(4, "0")}`;

    // Create the Registered Property on Ledger
    const createdProperty = await prisma.property.create({
      data: {
        id: p.id,
        applicationRef: appId,
        propertyTitle: p.title,
        jurisdictionKey,
        state: "Karnataka",
        district: p.district,
        taluk: p.taluk,
        village: `${p.village} (Hobli: ${p.hobli})`,
        surveyNumber: p.surveyNumber,
        subdivisionNumber: p.subdivisionNumber,
        area: p.area,
        areaUnit: p.areaUnit,
        propertyType: p.propertyType,
        locationDesc: `${p.locationDesc}. Boundaries: North: ${p.boundariesNorth}; South: ${p.boundariesSouth}; East: ${p.boundariesEast}; West: ${p.boundariesWest}`,
        askingPrice: p.askingPrice,
        isListedForSale: true,
        registeredOwnerId: owner.id,
        currentOwnerWallet: owner.walletAddress,
        blockchainTxHash: txHash,
        blockNumber: 1001 + i,
        status: "ACTIVE",
        fraudRiskLevel: "LOW_RISK",
        isDisputed: false,
        latestDocumentHash: deedHash,
        latestIpfsCID: deedCid,
      },
    });

    // Create the Approved RegistrationApplication Record linking property to landowner
    const application = await prisma.registrationApplication.create({
      data: {
        applicationId: appId,
        propertyId: createdProperty.id,
        applicantId: owner.id,
        propertyTitle: p.title,
        jurisdictionKey,
        state: "Karnataka",
        district: p.district,
        taluk: p.taluk,
        village: `${p.village} (Hobli: ${p.hobli})`,
        surveyNumber: p.surveyNumber,
        subdivisionNumber: p.subdivisionNumber,
        area: p.area,
        areaUnit: p.areaUnit,
        propertyType: p.propertyType,
        locationDesc: createdProperty.locationDesc,
        askingPrice: p.askingPrice,
        isListedForSale: true,
        status: "APPROVED",
        fraudRiskLevel: "LOW_RISK",
        fraudRiskScore: 0,
        duplicateStatus: "NO_CONFLICT_FOUND",
        blockchainTxHash: txHash,
        blockNumber: 1001 + i,
        governmentVerificationStatus: "VERIFIED_OFFICIAL_RECORD",
        bhoomiVerificationStatus: "VERIFIED",
        bhoomiVerificationDetails: JSON.stringify({
          hobli: p.hobli,
          village: p.village,
          surveyNumber: p.surveyNumber,
          ownerName: owner.fullName,
          verifiedAt: new Date().toISOString(),
          crossDocumentConsistency: {
            overallStatus: "FORMAT_VALIDATED",
            surveyNumberMatch: true,
            ownerAlignment: true,
            documentCount: 4,
          },
        }),
      },
    });

    // Create All 4 Genuine Karnataka Supporting Land Documents
    const docs = [
      {
        documentType: "RTC_PAHANI",
        fileName: `${p.village}_Survey_${p.surveyNumber}_Bhoomi_RTC_Form2.pdf`,
        mimeType: "application/pdf",
        fileSize: 1024 * (320 + i * 15),
        sha256Hash: rtcHash,
        ipfsCID: rtcCid,
        verificationNotes: JSON.stringify({
          status: "FORMAT_VALIDATED",
          detectedType: "RTC_PAHANI",
          detectedTypeLabel: "Karnataka Bhoomi RTC (Village Account Form 2)",
          matchScore: 98,
          confidence: "HIGH",
          extractedFields: {
            "Survey Number": p.surveyNumber,
            "Village": p.village,
            "Hobli": p.hobli,
            "Taluk": p.taluk,
            "District": p.district,
            "Owner Name": owner.fullName,
            "Extent (Acre)": p.area.toString(),
            "Bhoomi Digital Signature": "VERIFIED_DIRECTOR_BHOOMI",
          },
        }),
      },
      {
        documentType: "SALE_DEED",
        fileName: `${p.village}_Survey_${p.surveyNumber}_Kaveri_Registered_Sale_Deed.pdf`,
        mimeType: "application/pdf",
        fileSize: 1024 * (540 + i * 20),
        sha256Hash: deedHash,
        ipfsCID: deedCid,
        verificationNotes: JSON.stringify({
          status: "FORMAT_VALIDATED",
          detectedType: "SALE_DEED",
          detectedTypeLabel: "Karnataka Registered Kaveri Sale Deed",
          matchScore: 96,
          confidence: "HIGH",
          extractedFields: {
            "Survey Number": p.surveyNumber,
            "Purchaser": owner.fullName,
            "Consideration": `₹${p.askingPrice.toLocaleString()}`,
            "Registration Number": `KA-${p.district.slice(0, 3).toUpperCase()}-SRO-${1001 + i}`,
          },
        }),
      },
      {
        documentType: "ENCUMBRANCE_CERT",
        fileName: `${p.village}_Survey_${p.surveyNumber}_Kaveri_EC_Form15.pdf`,
        mimeType: "application/pdf",
        fileSize: 1024 * (280 + i * 10),
        sha256Hash: ecHash,
        ipfsCID: ecCid,
        verificationNotes: JSON.stringify({
          status: "FORMAT_VALIDATED",
          detectedType: "ENCUMBRANCE_CERT",
          detectedTypeLabel: "Karnataka Kaveri Encumbrance Certificate (Form 15)",
          matchScore: 94,
          confidence: "HIGH",
          extractedFields: {
            "Survey Number": p.surveyNumber,
            "Village": p.village,
            "Property Number": `${p.surveyNumber}*${p.subdivisionNumber}`,
            "Search Period": "01-01-2004 to 15-03-2026",
            "Encumbrance Status": "Nil Encumbrance (Title Clear)",
          },
        }),
      },
      {
        documentType: "VAMSHAVRUKSHA",
        fileName: `${p.village}_Survey_${p.surveyNumber}_Family_Tree_Affidavit.pdf`,
        mimeType: "application/pdf",
        fileSize: 1024 * (210 + i * 12),
        sha256Hash: treeHash,
        ipfsCID: treeCid,
        verificationNotes: JSON.stringify({
          status: "FORMAT_VALIDATED",
          detectedType: "VAMSHAVRUKSHA",
          detectedTypeLabel: "Karnataka Revenue Department Family Tree (Vamshavruksha)",
          matchScore: 93,
          confidence: "HIGH",
          extractedFields: {
            "Family Head": owner.fullName,
            "Village": p.village,
            "Taluk": p.taluk,
            "Attestation": "Verified by Revenue Inspector (RI)",
          },
        }),
      },
    ];

    for (const doc of docs) {
      await prisma.propertyDocument.create({
        data: {
          propertyId: createdProperty.id,
          applicationId: application.id,
          documentType: doc.documentType,
          fileName: doc.fileName,
          mimeType: doc.mimeType,
          fileSize: doc.fileSize,
          sha256Hash: doc.sha256Hash,
          ipfsCID: doc.ipfsCID,
          ipfsGatewayUrl: `/api/v1/documents/ipfs/${doc.ipfsCID}`,
          ipfsProvider: "LOCAL_ADAPTER",
          isVerified: true,
          verificationNotes: doc.verificationNotes,
        },
      });
    }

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
        documentHash: deedHash,
        ipfsCID: deedCid,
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

  console.log(`🏡 Exactly 10 Registered Land Parcels created (1 per Landowner, each with 4 genuine documents).`);

  // 5. Seed 2 Pending Registration Applications awaiting Registrar Review (NOT in Property table)
  const pendingApp1 = await prisma.registrationApplication.create({
    data: {
      applicationId: "APP-2026-KA-8801",
      applicantId: landowners[0].id, // Rajeshwar Rao
      propertyTitle: "Greenfield Coconut Orchard Plot 42",
      jurisdictionKey: "KA-BLRU-YELA-JALA-SY42-01",
      state: "Karnataka",
      district: "Bengaluru Urban",
      taluk: "Yelahanka",
      village: "Jalahalli (Hobli: Jalahalli Hobli)",
      surveyNumber: "42",
      subdivisionNumber: "01",
      area: 2.5,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Survey No. 42/01, Near Jalahalli Metro Station. Boundaries: North: Tar Road; South: Farm; East: Canal; West: Plot 41",
      askingPrice: 6500000,
      isListedForSale: true,
      status: "PENDING_VERIFICATION",
      duplicateStatus: "NO_CONFLICT_FOUND",
      fraudRiskLevel: "LOW_RISK",
      fraudRiskScore: 0,
      governmentVerificationStatus: "VERIFIED_OFFICIAL_RECORD",
      bhoomiVerificationDetails: JSON.stringify({
        hobli: "Jalahalli Hobli",
        village: "Jalahalli",
        surveyNumber: "42",
        ownerName: landowners[0].fullName,
      }),
    },
  });

  const app1Docs = [
    { type: "RTC_PAHANI", name: "Jalahalli_Survey_42_Bhoomi_RTC_Form2.pdf", cid: "QmPendApp1RTC" },
    { type: "SALE_DEED", name: "Jalahalli_Survey_42_SaleDeed.pdf", cid: "QmPendApp1Deed" },
    { type: "ENCUMBRANCE_CERT", name: "Jalahalli_Survey_42_EC_Form15.pdf", cid: "QmPendApp1EC" },
    { type: "VAMSHAVRUKSHA", name: "Jalahalli_Survey_42_FamilyTree.pdf", cid: "QmPendApp1Tree" },
  ];

  for (const doc of app1Docs) {
    const hash = generateSha256(`PENDING_DOC_${doc.name}`);
    await prisma.propertyDocument.create({
      data: {
        applicationId: pendingApp1.id,
        documentType: doc.type,
        fileName: doc.name,
        mimeType: "application/pdf",
        fileSize: 450120,
        ipfsCID: doc.cid,
        sha256Hash: hash,
        ipfsGatewayUrl: `/api/v1/documents/ipfs/${doc.cid}`,
        ipfsProvider: "LOCAL_ADAPTER",
        isVerified: true,
      },
    });
  }

  const pendingApp2 = await prisma.registrationApplication.create({
    data: {
      applicationId: "APP-2026-KA-8802",
      applicantId: landowners[1].id, // Ananya Deshmukh
      propertyTitle: "Devanahalli Highway Commercial Plot 88",
      jurisdictionKey: "KA-BLRR-DEVA-KASA-SY88-02",
      state: "Karnataka",
      district: "Bengaluru Rural",
      taluk: "Devanahalli",
      village: "Kasaba (Hobli: Kasaba Hobli)",
      surveyNumber: "88",
      subdivisionNumber: "02",
      area: 1.25,
      areaUnit: "Acres",
      propertyType: "Commercial",
      locationDesc: "NH-44 Airport Corridor, Kasaba Hobli. Boundaries: North: Service Road; South: Estate; East: Logistics; West: Boundary",
      askingPrice: 8900000,
      isListedForSale: true,
      status: "PENDING_VERIFICATION",
      duplicateStatus: "NO_CONFLICT_FOUND",
      fraudRiskLevel: "LOW_RISK",
      fraudRiskScore: 5,
      governmentVerificationStatus: "VERIFIED_OFFICIAL_RECORD",
      bhoomiVerificationDetails: JSON.stringify({
        hobli: "Kasaba Hobli",
        village: "Kasaba",
        surveyNumber: "88",
        ownerName: landowners[1].fullName,
      }),
    },
  });

  const app2Docs = [
    { type: "RTC_PAHANI", name: "Devanahalli_Survey_88_Bhoomi_RTC_Form2.pdf", cid: "QmPendApp2RTC" },
    { type: "SALE_DEED", name: "Devanahalli_Survey_88_SaleDeed.pdf", cid: "QmPendApp2Deed" },
    { type: "ENCUMBRANCE_CERT", name: "Devanahalli_Survey_88_EC_Form15.pdf", cid: "QmPendApp2EC" },
    { type: "VAMSHAVRUKSHA", name: "Devanahalli_Survey_88_FamilyTree.pdf", cid: "QmPendApp2Tree" },
  ];

  for (const doc of app2Docs) {
    const hash = generateSha256(`PENDING_DOC_${doc.name}`);
    await prisma.propertyDocument.create({
      data: {
        applicationId: pendingApp2.id,
        documentType: doc.type,
        fileName: doc.name,
        mimeType: "application/pdf",
        fileSize: 520840,
        ipfsCID: doc.cid,
        sha256Hash: hash,
        ipfsGatewayUrl: `/api/v1/documents/ipfs/${doc.cid}`,
        ipfsProvider: "LOCAL_ADAPTER",
        isVerified: true,
      },
    });
  }

  // 6. Seed 1 Rejected Application (NOT in Property table)
  const rejectedApp = await prisma.registrationApplication.create({
    data: {
      applicationId: "APP-2026-KA-8803",
      applicantId: landowners[2].id, // Sunil Gowda
      propertyTitle: "Hassan Coffee Plantation Extension",
      jurisdictionKey: "KA-HASS-SAKL-HANB-SY103-99",
      state: "Karnataka",
      district: "Hassan",
      taluk: "Sakleshpur",
      village: "Hanbal (Hobli: Hanbal Hobli)",
      surveyNumber: "103",
      subdivisionNumber: "99",
      area: 2.0,
      areaUnit: "Acres",
      propertyType: "Agricultural",
      locationDesc: "Buffer zone parcel adjoining forest border.",
      askingPrice: 3000000,
      isListedForSale: false,
      status: "REJECTED",
      rejectionReason: "Attached Form 15 EC indicates an active mortgage lien with State Bank. Revenue boundary overlaps forest reserve.",
      duplicateStatus: "CONFIRMED_SYSTEM_RECORD_CONFLICT",
      fraudRiskLevel: "HIGH_RISK",
      fraudRiskScore: 65,
      bhoomiVerificationDetails: JSON.stringify({
        hobli: "Hanbal Hobli",
        village: "Hanbal",
        surveyNumber: "103",
        ownerName: landowners[2].fullName,
      }),
    },
  });

  // Notify Registrar about pending applications
  await prisma.notification.create({
    data: {
      userId: registrar.id,
      title: "New Land Registration Application",
      message: `Application ID: ${pendingApp1.applicationId} | Landowner: ${landowners[0].fullName} | Survey No: 42/01 (Jalahalli, Bengaluru Urban) | Submitted on: 29 Nov 2026. Supporting Documents: 4 attached.`,
      type: "INFO",
      link: `/registrar-review?appId=${pendingApp1.id}`,
    },
  });

  await prisma.notification.create({
    data: {
      userId: registrar.id,
      title: "New Land Registration Application",
      message: `Application ID: ${pendingApp2.applicationId} | Landowner: ${landowners[1].fullName} | Survey No: 108/02 (Kasaba, Bengaluru Rural) | Submitted on: 29 Nov 2026. Supporting Documents: 4 attached.`,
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
      reason: "Seeded clean 10 Landowners, 10 Buyers, 10 Properties with 4 Karnataka documents each, 2 pending applications, and 1 rejected application.",
    },
  });

  console.log("=======================================================");
  console.log("✅ Seed completed successfully! Perfect demo setup.");
  console.log("   - 1 Admin: admin@landregistry.gov.in");
  console.log("   - 1 Registrar: registrar.blr@landregistry.gov.in");
  console.log("   - 10 Land Owners (each owns exactly 1 registered property with 4 genuine documents)");
  console.log("   - 10 Buyers (separate from landowners, ready to browse and transact)");
  console.log("   - 2 Pending applications for Registrar queue");
  console.log("   - 1 Rejected application");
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
