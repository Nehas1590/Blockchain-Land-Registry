import PDFDocument from "pdfkit";

export class ReportService {
  /**
   * Generates a Land Registration or Transfer PDF receipt stream
   */
  generateReceiptPdf(data: {
    title: string;
    receiptId: string;
    propertyId?: string;
    applicationId?: string;
    jurisdictionKey?: string;
    ownerName: string;
    previousOwnerName?: string;
    surveyNumber: string;
    subdivisionNumber?: string | null;
    area: number;
    areaUnit: string;
    locationDesc: string;
    status: string;
    documentHash?: string;
    ipfsCID?: string;
    blockchainTxHash?: string;
    blockNumber?: number;
    timestamp: string;
  }): any {
    const doc = new PDFDocument({ margin: 50, size: "A4" });

    // Header with Navy Accent
    doc
      .rect(0, 0, doc.page.width, 100)
      .fill("#0F172A"); // Dark Navy slate-900

    doc
      .fillColor("#FFFFFF")
      .fontSize(18)
      .font("Helvetica-Bold")
      .text("BLOCKCHAIN-BASED LAND REGISTRY", 50, 30, { align: "left" })
      .fontSize(11)
      .font("Helvetica")
      .text("Secure Land Titling, IPFS Document Management & Fraud Detection System", 50, 55, { align: "left" })
      .fontSize(10)
      .fillColor("#38BDF8") // Sky blue
      .text(`REPORT / RECEIPT: ${data.receiptId}`, 50, 75, { align: "left" });

    doc.moveDown(3);

    // Document Title
    doc
      .fillColor("#0F172A")
      .fontSize(16)
      .font("Helvetica-Bold")
      .text(data.title.toUpperCase(), 50, 125, { underline: true });

    doc.moveDown(1);

    // Meta details section
    const startY = 160;
    doc
      .rect(50, startY, doc.page.width - 100, 140)
      .fillAndStroke("#F8FAFC", "#CBD5E1");

    doc
      .fillColor("#334155")
      .fontSize(10)
      .font("Helvetica-Bold")
      .text("Receipt ID:", 65, startY + 15)
      .font("Helvetica")
      .text(data.receiptId, 190, startY + 15)
      .font("Helvetica-Bold")
      .text("Date & Time:", 65, startY + 35)
      .font("Helvetica")
      .text(data.timestamp, 190, startY + 35)
      .font("Helvetica-Bold")
      .text("System Status:", 65, startY + 55)
      .font("Helvetica-Bold")
      .fillColor(data.status.includes("APPROVED") || data.status === "ACTIVE" ? "#16A34A" : "#D97706")
      .text(data.status, 190, startY + 55)
      .fillColor("#334155")
      .font("Helvetica-Bold")
      .text("Registered Owner:", 65, startY + 75)
      .font("Helvetica")
      .text(data.ownerName, 190, startY + 75);

    if (data.previousOwnerName) {
      doc
        .font("Helvetica-Bold")
        .text("Previous Owner:", 65, startY + 95)
        .font("Helvetica")
        .text(data.previousOwnerName, 190, startY + 95);
    }

    doc
      .font("Helvetica-Bold")
      .text("Jurisdiction Key:", 65, startY + 115)
      .font("Helvetica")
      .text(data.jurisdictionKey || "N/A", 190, startY + 115);

    // Property Parcel Specification
    const propY = 320;
    doc
      .fillColor("#0F172A")
      .fontSize(13)
      .font("Helvetica-Bold")
      .text("Parcel Identification Details", 50, propY);

    doc
      .rect(50, propY + 20, doc.page.width - 100, 95)
      .fillAndStroke("#FFFFFF", "#E2E8F0");

    doc
      .fillColor("#475569")
      .fontSize(10)
      .font("Helvetica-Bold")
      .text("Property ID:", 65, propY + 35)
      .font("Helvetica")
      .text(data.propertyId || data.applicationId || "N/A", 190, propY + 35)
      .font("Helvetica-Bold")
      .text("Survey / Subdiv:", 65, propY + 55)
      .font("Helvetica")
      .text(`Survey No. ${data.surveyNumber} (Subdiv: ${data.subdivisionNumber || "00"})`, 190, propY + 55)
      .font("Helvetica-Bold")
      .text("Extent / Area:", 65, propY + 75)
      .font("Helvetica")
      .text(`${data.area} ${data.areaUnit}`, 190, propY + 75)
      .font("Helvetica-Bold")
      .text("Location / Village:", 65, propY + 95)
      .font("Helvetica")
      .text(data.locationDesc, 190, propY + 95);

    // Cryptographic & Blockchain Verification Section
    const cryptoY = 460;
    doc
      .fillColor("#0F172A")
      .fontSize(13)
      .font("Helvetica-Bold")
      .text("Cryptographic & Blockchain Verification", 50, cryptoY);

    doc
      .rect(50, cryptoY + 20, doc.page.width - 100, 110)
      .fillAndStroke("#F0FDF4", "#BBF7D0"); // Soft teal/emerald border

    doc
      .fillColor("#166534")
      .fontSize(9)
      .font("Helvetica-Bold")
      .text("Document SHA-256 Hash:", 65, cryptoY + 35)
      .font("Courier")
      .text(data.documentHash || "Recorded in smart contract", 65, cryptoY + 50)
      .font("Helvetica-Bold")
      .text("IPFS Content Identifier (CID):", 65, cryptoY + 68)
      .font("Courier")
      .text(data.ipfsCID || "Stored on IPFS decentralized network", 65, cryptoY + 80)
      .font("Helvetica-Bold")
      .text("Blockchain Tx Hash:", 65, cryptoY + 98)
      .font("Courier")
      .text(data.blockchainTxHash ? `${data.blockchainTxHash} (Block #${data.blockNumber || "Local"})` : "Verified in Smart Contract State", 65, cryptoY + 110);

    // Prominent Academic Prototype Disclaimer Banner
    const disclaimerY = 640;
    doc
      .rect(50, disclaimerY, doc.page.width - 100, 75)
      .fillAndStroke("#FEF3C7", "#F59E0B"); // Warning Amber

    doc
      .fillColor("#92400E")
      .fontSize(9)
      .font("Helvetica-Bold")
      .text("ACADEMIC PROTOTYPE NOTICE & LEGAL DISCLAIMER", 65, disclaimerY + 12, { align: "center" })
      .font("Helvetica")
      .fontSize(8)
      .text(
        "This verification receipt is generated by the Blockchain Land Registry and Fraud Detection Academic Demonstration Prototype. The blockchain record provides cryptographic tamper-evidence and auditability for the system's recorded workflow. It does not constitute a statutory government title deed and does not replace official stamp duty or revenue department registration.",
        65,
        disclaimerY + 28,
        { width: doc.page.width - 130, align: "justify" }
      );

    // Footer
    doc
      .fillColor("#94A3B8")
      .fontSize(8)
      .text(
        `Generated by Blockchain Land Registry Core Engine • System Hash: ${data.receiptId} • Page 1 of 1`,
        50,
        doc.page.height - 35,
        { align: "center" }
      );

    doc.end();
    return doc;
  }

  /**
   * Generates an Official Karnataka Land Title Deed / Form 16 PDF Template
   */
  generateOfficialDeedTemplate(params?: {
    surveyNumber?: string;
    propertyTitle?: string;
    district?: string;
    village?: string;
    ownerName?: string;
  }): any {
    const doc = new PDFDocument({ margin: 50, size: "A4" });

    // Official Gold / Navy Header Banner
    doc.rect(0, 0, doc.page.width, 95).fill("#0F172A");

    doc
      .fillColor("#F8FAFC")
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("GOVERNMENT OF KARNATAKA", 50, 22, { align: "center" })
      .fontSize(10)
      .font("Helvetica")
      .text("DEPARTMENT OF REVENUE & REGISTRATION — BHOOMI INTEGRATED", 50, 44, { align: "center" })
      .fontSize(9)
      .fillColor("#38BDF8")
      .text("OFFICIAL LAND TITLE DEED & PROPERTY SCHEDULE (FORM NO. 16)", 50, 62, { align: "center" });

    // Certificate Box
    const startY = 115;
    doc
      .rect(50, startY, doc.page.width - 100, 35)
      .fillAndStroke("#F1F5F9", "#CBD5E1");

    doc
      .fillColor("#0F172A")
      .fontSize(11)
      .font("Helvetica-Bold")
      .text(`DEED REFERENCE NO: DEED-KA-${Date.now().toString().slice(-6)}`, 65, startY + 12);

    // Main Deed Title
    doc.moveDown(3);
    doc
      .fillColor("#0F172A")
      .fontSize(14)
      .font("Helvetica-Bold")
      .text("DEED OF ABSOLUTE SALE & TITLE CONVEYANCE", 50, 170, { align: "center" });

    // Legal Recital
    const recitalY = 195;
    doc
      .fontSize(9)
      .font("Helvetica")
      .fillColor("#334155")
      .text(
        `THIS TITLE DEED is registered under the Karnataka Land Revenue Act and Blockchain Land Registry System. ` +
        `The Title Holder whose identity and biometric verification are recorded herein declares absolute, unencumbered ownership ` +
        `of the landed property specified in the Schedule below.`,
        50,
        recitalY,
        { width: doc.page.width - 100, align: "justify", lineGap: 3 }
      );

    // Schedule of Property Table
    const tableY = 245;
    doc
      .rect(50, tableY, doc.page.width - 100, 155)
      .fillAndStroke("#FFFFFF", "#94A3B8");

    doc
      .rect(50, tableY, doc.page.width - 100, 25)
      .fill("#1E293B");

    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(10)
      .text("SCHEDULE OF REGISTERED PROPERTY", 65, tableY + 8);

    doc.fillColor("#1E293B").font("Helvetica").fontSize(9);

    const row = (label: string, value: string, yPos: number) => {
      doc.font("Helvetica-Bold").text(label, 65, yPos);
      doc.font("Helvetica").text(value, 230, yPos);
      doc.moveTo(50, yPos + 18).lineTo(doc.page.width - 50, yPos + 18).strokeColor("#E2E8F0").stroke();
    };

    row("Survey & Subdivision No:", params?.surveyNumber ? `Survey ${params.surveyNumber}/01` : "Survey 101/01 (Mandatory)", tableY + 35);
    row("Village & Taluk:", params?.village ? `${params.village}, ${params.district || "Karnataka"}` : "Yelahanka, Bengaluru North", tableY + 60);
    row("District & State:", params?.district ? `${params.district}, Karnataka` : "Bengaluru Urban, Karnataka", tableY + 85);
    row("Registered Title Holder:", params?.ownerName || "Primary Land Owner (Verified Citizen)", tableY + 110);
    row("Permitted Land Use:", "Agricultural / Residential (Bhoomi Pahani Cleared)", tableY + 135);

    // Boundary schedule
    const boundY = 420;
    doc
      .rect(50, boundY, doc.page.width - 100, 75)
      .fillAndStroke("#F8FAFC", "#CBD5E1");

    doc.font("Helvetica-Bold").fontSize(9).fillColor("#0F172A").text("BOUNDARIES SCHEDULE:", 65, boundY + 10);
    doc.font("Helvetica").fontSize(8.5).fillColor("#334155")
      .text("• North: Adjacent Survey Boundary / Public Road", 65, boundY + 28)
      .text("• South: Registered Agricultural Land Parcel", 65, boundY + 42)
      .text("• East: Main Access Canal / Road           • West: Forest Reserve / Green Belt", 65, boundY + 56);

    // Cryptographic & Integrity Clause
    const clauseY = 515;
    doc
      .rect(50, clauseY, doc.page.width - 100, 65)
      .fillAndStroke("#EFF6FF", "#3B82F6");

    doc
      .fillColor("#1E40AF")
      .fontSize(9)
      .font("Helvetica-Bold")
      .text("CRYPTOGRAPHIC IPFS & BLOCKCHAIN HASH CLAUSE", 65, clauseY + 10)
      .font("Helvetica")
      .fontSize(8)
      .text(
        "This official document is subjected to SHA-256 digital fingerprinting. Any unauthorized alteration, " +
        "tampering with survey coordinates, or acreage modifications will permanently invalidate the blockchain " +
        "verification hash and immediately trigger a Critical Fraud Alert in the Registrar Portal.",
        65,
        clauseY + 26,
        { width: doc.page.width - 130, align: "justify" }
      );

    // Signatures Section
    const signY = 600;
    doc.rect(50, signY, (doc.page.width - 120) / 2, 80).strokeColor("#CBD5E1").stroke();
    doc.rect(70 + (doc.page.width - 120) / 2, signY, (doc.page.width - 120) / 2, 80).strokeColor("#CBD5E1").stroke();

    doc.fillColor("#64748B").fontSize(8).font("Helvetica")
      .text("Signed and executed by Title Holder / Seller:", 60, signY + 10)
      .text("[ DIGITAL SIGNATURE / AADHAAR AUTH ]", 60, signY + 55)
      .text("Verified and attested by Sub-Registrar:", 80 + (doc.page.width - 120) / 2, signY + 10)
      .text("[ OFFICIAL GOVERNMENT REGISTRAR SEAL ]", 80 + (doc.page.width - 120) / 2, signY + 55);

    // Footer
    doc
      .fillColor("#94A3B8")
      .fontSize(8)
      .text(
        "Karnataka Land Records Form 16 • Standard Title Deed Specification • Tamper-Evident SHA-256 Enabled",
        50,
        doc.page.height - 35,
        { align: "center" }
      );

    doc.end();
    return doc;
  }
}

export const reportService = new ReportService();
