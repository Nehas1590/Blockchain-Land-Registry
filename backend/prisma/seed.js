"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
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
    await prisma.registrationApplication.deleteMany();
    await prisma.property.deleteMany();
    await prisma.verificationRequest.deleteMany();
    await prisma.user.deleteMany();
    console.log("🧹 Existing database records cleared.");
    // Standard Password for all demo accounts
    const passwordHash = await bcryptjs_1.default.hash("Password123!", 10);
    // 1. Create Users
    const admin = await prisma.user.create({
        data: {
            fullName: "Vikram Malhotra",
            email: "admin@landregistry.gov.in",
            passwordHash,
            role: "ADMIN",
            walletAddress: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
            phone: "+91 98450 11001",
            jurisdiction: "Karnataka State",
        },
    });
    const registrarBLR = await prisma.user.create({
        data: {
            fullName: "Kavitha Sundaram",
            email: "registrar.blr@landregistry.gov.in",
            passwordHash,
            role: "REGISTRAR",
            walletAddress: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
            phone: "+91 98450 22002",
            jurisdiction: "Bengaluru Urban",
        },
    });
    const registrarMYS = await prisma.user.create({
        data: {
            fullName: "Dr. Ramesh Hegde",
            email: "registrar.mysore@landregistry.gov.in",
            passwordHash,
            role: "REGISTRAR",
            walletAddress: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
            phone: "+91 98450 33003",
            jurisdiction: "Mysuru Division",
        },
    });
    const landowner1 = await prisma.user.create({
        data: {
            fullName: "Rajeshwar Rao",
            email: "rajeshwar.rao@example.com",
            passwordHash,
            role: "LANDOWNER",
            walletAddress: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
            phone: "+91 98450 44004",
            jurisdiction: "Bengaluru North",
        },
    });
    const landowner2 = await prisma.user.create({
        data: {
            fullName: "Ananya Deshmukh",
            email: "ananya.deshmukh@example.com",
            passwordHash,
            role: "LANDOWNER",
            walletAddress: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
            phone: "+91 98450 55005",
            jurisdiction: "Bengaluru East",
        },
    });
    const landowner3 = await prisma.user.create({
        data: {
            fullName: "Sunil Gowda",
            email: "sunil.gowda@example.com",
            passwordHash,
            role: "LANDOWNER",
            walletAddress: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
            phone: "+91 98450 66006",
            jurisdiction: "Hassan District",
        },
    });
    const landowner4 = await prisma.user.create({
        data: {
            fullName: "Priya Chandrashekar",
            email: "priya.c@example.com",
            passwordHash,
            role: "LANDOWNER",
            walletAddress: "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
            phone: "+91 98450 77007",
            jurisdiction: "Dakshina Kannada",
        },
    });
    const buyer1 = await prisma.user.create({
        data: {
            fullName: "Arjun Venkatesh",
            email: "arjun.v@example.com",
            passwordHash,
            role: "BUYER",
            walletAddress: "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955",
            phone: "+91 98450 88008",
            jurisdiction: "Bengaluru South",
        },
    });
    const buyer2 = await prisma.user.create({
        data: {
            fullName: "Deepika Narayan",
            email: "deepika.n@example.com",
            passwordHash,
            role: "BUYER",
            walletAddress: "0x236180554Cd979410E867288023314070acA3299",
            phone: "+91 98450 99009",
            jurisdiction: "Bengaluru Urban",
        },
    });
    const buyer3 = await prisma.user.create({
        data: {
            fullName: "Kiran Mazumdar",
            email: "kiran.m@example.com",
            passwordHash,
            role: "BUYER",
            walletAddress: "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720",
            phone: "+91 98450 00110",
            jurisdiction: "Mysuru",
        },
    });
    const badActor = await prisma.user.create({
        data: {
            fullName: "Devendra Patel (Demo Fraud Scenario Actor)",
            email: "devendra.patel@example.com",
            passwordHash,
            role: "LANDOWNER",
            walletAddress: "0xBcd4042DE499D14e55001CcbB24a551F3b954096",
            phone: "+91 98450 12345",
            jurisdiction: "Bengaluru Urban",
        },
    });
    console.log("👤 11 Demo Users Created.");
    // Sample Documents Hash Repository
    const sampleHashes = [
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb",
        "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
        "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
        "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
        "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451",
        "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
        "fcde2b2edba56bf408601fb721fe9b5c338d10ee429ea04fae5511b68fbf8fb9",
    ];
    // Helper for fake deterministic CIDs
    const fakeCid = (index) => `QmDemoPropertyDocumentCID${index.toString().padStart(4, "0")}HashValidation`;
    // 2. Create 15+ Diverse Properties in Karnataka
    const propertiesData = [
        {
            id: "PROP-KA-BLR-2026-1001",
            title: "Silver Oak Agricultural Estate",
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Bengaluru North",
            village: "Yelahanka",
            surveyNumber: "104",
            subdivisionNumber: "01",
            area: 4.5,
            areaUnit: "Acres",
            propertyType: "Agricultural",
            locationDesc: "Survey 104/01, Near Yelahanka Air Base Road, North Bengaluru",
            owner: landowner1,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-BLR-2026-1002",
            title: "Greenfield Residential Villa Plot",
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Bengaluru South",
            village: "Begur",
            surveyNumber: "88",
            subdivisionNumber: "03",
            area: 2400,
            areaUnit: "SqFt",
            propertyType: "Residential",
            locationDesc: "Site 14, Greenfield Enclave, Begur Main Road",
            owner: landowner2,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-BLR-2026-1003",
            title: "Whitefield Commercial Tech Corridor Plot",
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Bengaluru East",
            village: "Whitefield",
            surveyNumber: "215",
            subdivisionNumber: "02",
            area: 1.25,
            areaUnit: "Acres",
            propertyType: "Commercial",
            locationDesc: "Plot 8B, EPIP Zone, Whitefield IT Corridor",
            owner: landowner4,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-MYS-2026-1004",
            title: "Chamundi Hill View Agro Plantation",
            state: "Karnataka",
            district: "Mysuru",
            taluk: "Mysuru Taluk",
            village: "Alanahalli",
            surveyNumber: "45",
            subdivisionNumber: "01",
            area: 6.2,
            areaUnit: "Acres",
            propertyType: "Agricultural",
            locationDesc: "Opposite Chamundi Foothills Reserve, Alanahalli Village",
            owner: landowner3,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-MYS-2026-1005",
            title: "Hebbal Industrial Warehouse Land",
            state: "Karnataka",
            district: "Mysuru",
            taluk: "Mysuru Taluk",
            village: "Hebbal",
            surveyNumber: "132",
            subdivisionNumber: "04",
            area: 2.0,
            areaUnit: "Acres",
            propertyType: "Industrial",
            locationDesc: "KIADB Industrial Area 2nd Stage, Hebbal, Mysuru",
            owner: landowner1,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-DKN-2026-1006",
            title: "Coastal Coconut & Areca Grove",
            state: "Karnataka",
            district: "Dakshina Kannada",
            taluk: "Mangaluru",
            village: "Surathkal",
            surveyNumber: "51",
            subdivisionNumber: "02",
            area: 3.8,
            areaUnit: "Acres",
            propertyType: "Agricultural",
            locationDesc: "Surathkal Beach Road, Dakshina Kannada",
            owner: landowner4,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-HSN-2026-1007",
            title: "Sakleshpur Arabica Coffee Estate",
            state: "Karnataka",
            district: "Hassan",
            taluk: "Sakleshpur",
            village: "Hanbal",
            surveyNumber: "308",
            subdivisionNumber: "01",
            area: 12.0,
            areaUnit: "Acres",
            propertyType: "Agricultural",
            locationDesc: "Western Ghats Belt, Hanbal Hobli, Sakleshpur",
            owner: landowner3,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-BLR-2026-1008",
            title: "Sarjapur Road Mixed-Use Development",
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Anekal",
            village: "Sarjapur",
            surveyNumber: "77",
            subdivisionNumber: "05",
            area: 2.5,
            areaUnit: "Acres",
            propertyType: "Commercial",
            locationDesc: "Main Road Frontage, Sarjapur Town Boundary",
            owner: landowner2,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-MND-2026-1009",
            title: "Cauvery Basin Sugarcane Farm",
            state: "Karnataka",
            district: "Mandya",
            taluk: "Srirangapatna",
            village: "Palahalli",
            surveyNumber: "19",
            subdivisionNumber: "01",
            area: 5.0,
            areaUnit: "Acres",
            propertyType: "Agricultural",
            locationDesc: "Canal Irrigated Farmland, Palahalli Village",
            owner: landowner1,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-SHV-2026-1010",
            title: "Malnad Arecanut Plantation",
            state: "Karnataka",
            district: "Shivamogga",
            taluk: "Thirthahalli",
            village: "Mandagadde",
            surveyNumber: "142",
            subdivisionNumber: "02",
            area: 7.5,
            areaUnit: "Acres",
            propertyType: "Agricultural",
            locationDesc: "Tunga Riverbank Catchment, Mandagadde",
            owner: landowner3,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-BLR-2026-1011",
            title: "Electronic City Logistics Depot",
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Anekal",
            village: "Konappana Agrahara",
            surveyNumber: "63",
            subdivisionNumber: "01",
            area: 1.8,
            areaUnit: "Acres",
            propertyType: "Industrial",
            locationDesc: "Phase 1 Industrial Corridor, Electronic City",
            owner: landowner4,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        {
            id: "PROP-KA-BLR-2026-1012",
            title: "Devanahalli International Airport Zone Plot",
            state: "Karnataka",
            district: "Bengaluru Rural",
            taluk: "Devanahalli",
            village: "Bidalur",
            surveyNumber: "95",
            subdivisionNumber: "03",
            area: 3.2,
            areaUnit: "Acres",
            propertyType: "Commercial",
            locationDesc: "Aerotropolis Commercial Cluster, Devanahalli",
            owner: landowner2,
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        // Fraud Scenario Property 1: Disputed Property
        {
            id: "PROP-KA-BLR-2026-1013",
            title: "Kanakapura Highway Dispute Parcel (DEMO DISPUTE)",
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Bengaluru South",
            village: "Kaggalipura",
            surveyNumber: "150",
            subdivisionNumber: "01",
            area: 2.1,
            areaUnit: "Acres",
            propertyType: "Agricultural",
            locationDesc: "DEMO: Frozen parcel subject to boundary dispute in Survey Court",
            owner: landowner1,
            status: "FLAGGED_DISPUTED",
            fraudRisk: "HIGH_RISK",
            isDisputed: true,
            disputeReason: "Survey court injunction filed regarding overlapping boundary with Survey 150/02",
        },
        // Fraud Scenario Property 2: Transferred Property (To demonstrate former owner re-sale attempt)
        {
            id: "PROP-KA-BLR-2026-1014",
            title: "Hennur Road Suburban Residential Plot",
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Bengaluru East",
            village: "Hennur",
            surveyNumber: "41",
            subdivisionNumber: "02",
            area: 3600,
            areaUnit: "SqFt",
            propertyType: "Residential",
            locationDesc: "Site 22, Hennur Gardens Phase 2 (Previously owned by Devendra Patel)",
            owner: buyer1, // Current lawful owner
            previousOwner: badActor, // Devendra Patel was former owner
            status: "ACTIVE",
            fraudRisk: "LOW_RISK",
        },
        // Fraud Scenario Property 3: Property with multiple competing sales
        {
            id: "PROP-KA-BLR-2026-1015",
            title: "Kengeri Satellite Township Land (DEMO MULTIPLE SALE)",
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Bengaluru South",
            village: "Kengeri",
            surveyNumber: "220",
            subdivisionNumber: "01",
            area: 1.5,
            areaUnit: "Acres",
            propertyType: "Residential",
            locationDesc: "Near Mysore Road Metro Junction, Kengeri",
            owner: landowner1,
            status: "ACTIVE",
            fraudRisk: "CRITICAL_CONFLICT",
        },
    ];
    for (let i = 0; i < propertiesData.length; i++) {
        const p = propertiesData[i];
        const jurisdictionKey = `KA-${p.district.slice(0, 4).toUpperCase()}-${p.taluk.slice(0, 4).toUpperCase()}-${p.village.slice(0, 4).toUpperCase()}-SY${p.surveyNumber}-${p.subdivisionNumber}`;
        const docHash = sampleHashes[i % sampleHashes.length];
        const cid = fakeCid(i + 1);
        const txHash = `0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b${i.toString().padStart(4, "0")}`;
        const createdProperty = await prisma.property.create({
            data: {
                id: p.id,
                applicationRef: `APP-2026-KA-${1000 + i}`,
                propertyTitle: p.title,
                jurisdictionKey,
                state: p.state,
                district: p.district,
                taluk: p.taluk,
                village: p.village,
                surveyNumber: p.surveyNumber,
                subdivisionNumber: p.subdivisionNumber,
                area: p.area,
                areaUnit: p.areaUnit,
                propertyType: p.propertyType,
                locationDesc: p.locationDesc,
                registeredOwnerId: p.owner.id,
                previousOwnerId: p.previousOwner ? p.previousOwner.id : null,
                currentOwnerWallet: p.owner.walletAddress,
                blockchainTxHash: txHash,
                blockNumber: 1000 + i,
                status: p.status,
                fraudRiskLevel: p.fraudRisk,
                isDisputed: p.isDisputed || false,
                disputeReason: p.disputeReason || null,
                latestDocumentHash: docHash,
                latestIpfsCID: cid,
            },
        });
        // Create Document record
        await prisma.propertyDocument.create({
            data: {
                propertyId: createdProperty.id,
                documentType: "LandDeed",
                fileName: `${p.village}_Survey_${p.surveyNumber}_TitleDeed.pdf`,
                mimeType: "application/pdf",
                fileSize: 1024 * (450 + i * 50),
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
                fromOwnerId: p.previousOwner ? p.previousOwner.id : null,
                toOwnerId: p.owner.id,
                fromWallet: p.previousOwner ? p.previousOwner.walletAddress : "0x0000000000000000000000000000000000000000",
                toWallet: p.owner.walletAddress || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
                blockchainTxHash: txHash,
                blockNumber: 1000 + i,
                documentHash: docHash,
                ipfsCID: cid,
                transactionRef: `INITIAL-REG-${1000 + i}`,
            },
        });
        // Create Blockchain Transaction Record
        await prisma.blockchainTransaction.create({
            data: {
                txHash,
                blockNumber: 1000 + i,
                eventType: p.previousOwner ? "OwnershipTransferred" : "LandRegistered",
                propertyId: createdProperty.id,
                senderAddress: registrarBLR.walletAddress || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
                contractAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
                status: "CONFIRMED",
                gasUsed: "148200",
                details: JSON.stringify({
                    propertyId: createdProperty.id,
                    jurisdictionKey,
                    ownerWallet: p.owner.walletAddress,
                }),
            },
        });
    }
    console.log("🏡 15 Seed Properties Created with Deeds, CIDs, and Blockchain Records.");
    // 3. Create Pending Registration Application
    const pendingApp = await prisma.registrationApplication.create({
        data: {
            applicationId: "APP-2026-KA-5501",
            applicantId: landowner2.id,
            propertyTitle: "Bellandur Outer Ring Road Commercial Plot",
            jurisdictionKey: "KA-BLRU-BLRE-BELL-SY99-01",
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Bengaluru East",
            village: "Bellandur",
            surveyNumber: "99",
            subdivisionNumber: "01",
            area: 1.1,
            areaUnit: "Acres",
            propertyType: "Commercial",
            locationDesc: "Opposite Ecospace Tech Park, Bellandur, Bengaluru",
            status: "PENDING_REVIEW",
            fraudRiskLevel: "LOW_RISK",
            fraudRiskScore: 5,
            duplicateStatus: "NO_CONFLICT_FOUND",
            documents: {
                create: {
                    documentType: "LandDeed",
                    fileName: "Bellandur_Survey_99_Deed.pdf",
                    mimeType: "application/pdf",
                    fileSize: 620000,
                    sha256Hash: "3a8b2c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
                    ipfsCID: "QmPendingBellandurDeedCID9901HashCheck",
                    ipfsGatewayUrl: "/api/v1/documents/ipfs/QmPendingBellandurDeedCID9901HashCheck",
                    ipfsProvider: "LOCAL_ADAPTER",
                    isVerified: true,
                },
            },
        },
    });
    // 4. Duplicate Registration Attempt (DEMO SCENARIO - Conflict with PROP-KA-BLR-2026-1001)
    const dupApp = await prisma.registrationApplication.create({
        data: {
            applicationId: "APP-2026-KA-DUPLICATE",
            applicantId: badActor.id,
            propertyTitle: "Silver Oak Farmland Duplicate Claim (DEMO FRAUD ATTEMPT)",
            jurisdictionKey: "KA-BENG-BENG-YELA-SY104-01", // Exact match with PROP-KA-BLR-2026-1001
            state: "Karnataka",
            district: "Bengaluru Urban",
            taluk: "Bengaluru North",
            village: "Yelahanka",
            surveyNumber: "104",
            subdivisionNumber: "01",
            area: 4.5,
            areaUnit: "Acres",
            propertyType: "Agricultural",
            locationDesc: "DEMO ATTEMPT: Fraudulent registration attempt on already registered parcel",
            status: "UNDER_INVESTIGATION",
            fraudRiskLevel: "CRITICAL_CONFLICT",
            fraudRiskScore: 85,
            duplicateStatus: "CONFIRMED_SYSTEM_RECORD_CONFLICT",
            conflictDetails: "Active land record already exists for KA-BENG-BENG-YELA-SY104-01. Existing Property ID: PROP-KA-BLR-2026-1001, Registered Owner: Rajeshwar Rao",
            documents: {
                create: {
                    documentType: "LandDeed",
                    fileName: "Forged_Yelahanka_Deed_Copy.pdf",
                    mimeType: "application/pdf",
                    fileSize: 490000,
                    sha256Hash: sampleHashes[0], // Reused hash!
                    ipfsCID: "QmDuplicateAttemptCID10401ReusedHash",
                    ipfsGatewayUrl: "/api/v1/documents/ipfs/QmDuplicateAttemptCID10401ReusedHash",
                    ipfsProvider: "LOCAL_ADAPTER",
                    isVerified: false,
                },
            },
        },
    });
    // Create Fraud Alerts for Duplicate and Reused Hash
    await prisma.fraudAlert.create({
        data: {
            alertId: "ALT-2026-0001",
            applicationId: dupApp.id,
            alertType: "DUPLICATE_IDENTIFIER",
            severity: "CRITICAL",
            detectionReason: "Confirmed system record conflict: Attempted duplicate registration of active jurisdiction key KA-BENG-BENG-YELA-SY104-01",
            riskScoreImpact: 50,
            status: "OPEN",
        },
    });
    await prisma.fraudAlert.create({
        data: {
            alertId: "ALT-2026-0002",
            applicationId: dupApp.id,
            alertType: "REUSED_DOCUMENT_HASH",
            severity: "HIGH",
            detectionReason: `Reused document hash detected: Uploaded document matches deed of registered owner Rajeshwar Rao on property PROP-KA-BLR-2026-1001`,
            riskScoreImpact: 35,
            status: "OPEN",
        },
    });
    // 5. Create Ownership Transfer Scenarios
    // Legitimate pending transfer (Landowner 1 -> Buyer 2 on PROP-KA-BLR-2026-1002)
    const validTransfer = await prisma.ownershipTransferRequest.create({
        data: {
            requestId: "TRQ-2026-KA-001",
            propertyId: "PROP-KA-BLR-2026-1002",
            sellerId: landowner2.id,
            buyerId: buyer2.id,
            buyerWallet: buyer2.walletAddress || "0x236180554Cd979410E867288023314070acA3299",
            agreedPrice: 8500000,
            status: "PENDING_REGISTRAR_REVIEW",
            fraudRiskLevel: "LOW_RISK",
            fraudRiskScore: 0,
            agreementDocHash: "5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c",
            agreementCID: "QmLawfulSaleAgreementBegurVilla001",
        },
    });
    // Scenario 1: Multiple Competing Sale Requests on PROP-KA-BLR-2026-1015
    // Request A to Buyer 1
    const compTransferA = await prisma.ownershipTransferRequest.create({
        data: {
            requestId: "TRQ-2026-KA-COMP-A",
            propertyId: "PROP-KA-BLR-2026-1015",
            sellerId: landowner1.id,
            buyerId: buyer1.id,
            buyerWallet: buyer1.walletAddress || "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955",
            agreedPrice: 42000000,
            status: "PENDING_REGISTRAR_REVIEW",
            fraudRiskLevel: "LOW_RISK",
            fraudRiskScore: 0,
            agreementDocHash: "7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b",
            agreementCID: "QmKengeriSaleAgreementBuyerA",
        },
    });
    // Request B to Buyer 3 (Conflicting duplicate sale attempt)
    const compTransferB = await prisma.ownershipTransferRequest.create({
        data: {
            requestId: "TRQ-2026-KA-COMP-B",
            propertyId: "PROP-KA-BLR-2026-1015",
            sellerId: landowner1.id,
            buyerId: buyer3.id,
            buyerWallet: buyer3.walletAddress || "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720",
            agreedPrice: 45000000,
            status: "UNDER_INVESTIGATION",
            fraudRiskLevel: "CRITICAL_CONFLICT",
            fraudRiskScore: 75,
            conflictExplanation: "Multiple sale conflict: Property already has active pending transfer request TRQ-2026-KA-COMP-A for buyer Arjun Venkatesh.",
            agreementDocHash: "8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c",
            agreementCID: "QmKengeriSaleAgreementBuyerB",
        },
    });
    // Multiple sale alert
    await prisma.fraudAlert.create({
        data: {
            alertId: "ALT-2026-0003",
            propertyId: "PROP-KA-BLR-2026-1015",
            transferRequestId: compTransferB.id,
            alertType: "MULTIPLE_SALE_ATTEMPT",
            severity: "CRITICAL",
            detectionReason: "Multiple sale conflict: Simultaneous transfer requests submitted for competing buyers (Arjun Venkatesh and Kiran Mazumdar) on property PROP-KA-BLR-2026-1015",
            riskScoreImpact: 60,
            status: "OPEN",
        },
    });
    // Document integrity mismatch example
    await prisma.fraudAlert.create({
        data: {
            alertId: "ALT-2026-0004",
            propertyId: "PROP-KA-BLR-2026-1013",
            alertType: "DISPUTED_TRANSFER_ATTEMPT",
            severity: "HIGH",
            detectionReason: "Transfer attempt blocked on frozen disputed property PROP-KA-BLR-2026-1013 due to active survey court dispute.",
            riskScoreImpact: 70,
            status: "UNDER_REVIEW",
            assignedRegistrarId: registrarBLR.id,
        },
    });
    // Resolved alert example for history
    await prisma.fraudAlert.create({
        data: {
            alertId: "ALT-2026-0000-RESOLVED",
            propertyId: "PROP-KA-BLR-2026-1003",
            alertType: "DUPLICATE_IDENTIFIER",
            severity: "MEDIUM",
            detectionReason: "Minor survey subdivision number ambiguity on survey 215/02 resolved after physical survey verification.",
            riskScoreImpact: 20,
            status: "RESOLVED",
            assignedRegistrarId: registrarBLR.id,
            resolutionNotes: "Physical boundary survey confirmed distinct subdivision boundaries. No overlap with adjacent IT parcel.",
            resolvedAt: new Date(Date.now() - 86400000 * 2),
        },
    });
    // 6. Notifications
    await prisma.notification.createMany({
        data: [
            {
                userId: landowner2.id,
                title: "Registration Application Received",
                message: "Your application APP-2026-KA-5501 has been received and is queued for verification.",
                type: "INFO",
            },
            {
                userId: buyer2.id,
                title: "Transfer Request Ready for Review",
                message: "Ananya Deshmukh has invited you to complete transfer TRQ-2026-KA-001 for Begur Villa Plot.",
                type: "SUCCESS",
            },
            {
                userId: registrarBLR.id,
                title: "CRITICAL FRAUD ALERT",
                message: "Duplicate registration attempt detected on Survey 104/01 (Alert ALT-2026-0001).",
                type: "ALERT",
            },
            {
                userId: registrarBLR.id,
                title: "MULTIPLE SALE ALERT",
                message: "Multiple conflicting transfer requests detected on Kengeri Land (Alert ALT-2026-0003).",
                type: "ALERT",
            },
        ],
    });
    // 7. Audit Log entries
    await prisma.auditLog.createMany({
        data: [
            {
                actorId: admin.id,
                actorRole: "ADMIN",
                action: "SYSTEM_INITIALIZED",
                affectedRecordType: "System",
                reason: "Seeded demonstration jurisdiction data for Karnataka State",
            },
            {
                actorId: registrarBLR.id,
                actorRole: "REGISTRAR",
                action: "REGISTRATION_APPROVED",
                affectedRecordType: "Property",
                affectedRecordId: "PROP-KA-BLR-2026-1001",
                reason: "Verified survey records and physical land deed",
                txHash: "0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b0000",
            },
            {
                actorId: badActor.id,
                actorRole: "LANDOWNER",
                action: "FRAUD_DETECTION_TRIGGERED",
                affectedRecordType: "RegistrationApplication",
                affectedRecordId: dupApp.id,
                reason: "Duplicate registration prevented by automated jurisdiction key normalizer",
            },
        ],
    });
    console.log("✅ Database seeding completed successfully!");
    console.log("-------------------------------------------------------");
    console.log("Demo Accounts (Password for all: Password123!)");
    console.log("👑 ADMIN:      admin@landregistry.gov.in");
    console.log("🏛️  REGISTRAR:  registrar.blr@landregistry.gov.in");
    console.log("🌾 LANDOWNER:  rajeshwar.rao@example.com");
    console.log("🤝 BUYER:      arjun.v@example.com");
    console.log("-------------------------------------------------------");
}
main()
    .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
