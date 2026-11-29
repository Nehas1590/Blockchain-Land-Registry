import PDFDocument from "pdfkit";

/**
 * Service to generate authentic, publicly aligned Karnataka Land Document Reference Templates
 * Conforms strictly to official Karnataka Government revenue and registration formats:
 * 1. Kaveri Registered Absolute Sale Deed (Book 1)
 * 2. Bhoomi Village Account Form No. 2 (RTC / Pahani / Form 16)
 * 3. Nadakacheri Form 3 (Vamshavruksha / Genealogical Tree Certificate)
 * 4. Kaveri Form 15 / Form 16 (Encumbrance Certificate)
 */
export class TemplateService {
  /**
   * 1. Official Kaveri Registered Absolute Sale Deed (Khareedi Patra / Book 1)
   */
  generateSaleDeedTemplate(params?: {
    surveyNumber?: string;
    village?: string;
    taluk?: string;
    district?: string;
    ownerName?: string;
  }): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    const surveyNo = params?.surveyNumber || "42/1A";
    const village = params?.village || "Devanahalli";
    const taluk = params?.taluk || "Bengaluru North";
    const district = params?.district || "Bengaluru Urban";
    const owner = params?.ownerName || "Rajeshwar Rao";

    this.drawOfficialHeader(
      doc,
      "GOVERNMENT OF KARNATAKA — DEPARTMENT OF STAMPS & REGISTRATION (KAVERI)",
      "REGISTERED DEED OF ABSOLUTE SALE (KHAREEDI PATRA)",
      "KAVERI REGISTRATION ENDORSEMENT: BOOK 1 • DOC NO: BNG-1-04218-2024-25"
    );

    let y = 110;
    // Kaveri SRO Registration Endorsement Box
    doc.rect(45, y, doc.page.width - 90, 48).fillAndStroke("#F8FAFC", "#94A3B8");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("Sub-Registrar Office (SRO):", 55, y + 8)
      .font("Helvetica")
      .text(`${taluk} SRO, ${district}`, 180, y + 8)
      .font("Helvetica-Bold")
      .text("Book / Category:", 340, y + 8)
      .font("Helvetica")
      .text("Book 1 (Immovable Property)", 420, y + 8);

    doc
      .font("Helvetica-Bold")
      .text("Kaveri Document No:", 55, y + 24)
      .font("Helvetica")
      .text("BNG-1-04218-2024-25", 180, y + 24)
      .font("Helvetica-Bold")
      .text("e-Stamp Certificate:", 340, y + 24)
      .font("Helvetica")
      .text("IN-KA9842107412M", 420, y + 24);

    y += 58;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("DEED OF ABSOLUTE SALE AND TITLE CONVEYANCE", 45, y, { align: "center" });

    y += 20;
    doc
      .fontSize(8.5)
      .font("Helvetica")
      .fillColor("#334155")
      .text(
        `THIS ABSOLUTE SALE DEED is executed on this 14th day of October 2024, at ${taluk} Sub-Registrar Office, by and between:`,
        45,
        y,
        { width: doc.page.width - 90, lineGap: 3 }
      );

    y += 20;
    // Parties Box
    doc.rect(45, y, doc.page.width - 90, 72).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("1. VENDOR / EXECUTANT (SELLER):", 55, y + 8)
      .font("Helvetica")
      .fillColor("#334155")
      .text(`Sri ${owner}, S/o Late N. Rao, Age: 52 Years, Residing at #42, Main Road, ${village}, ${district}.`, 55, y + 18)
      .font("Helvetica-Bold")
      .fillColor("#0F2942")
      .text("2. VENDEE / CLAIMANT (PURCHASER / BUYER):", 55, y + 38)
      .font("Helvetica")
      .fillColor("#334155")
      .text(`Sri Arjun Venkatesh, S/o V. Venkatesh, Age: 38 Years, Residing at Bengaluru, Karnataka.`, 55, y + 48);

    y += 82;
    // Title Flow & Recitals
    doc
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .fillColor("#0F2942")
      .text("WHEREAS AND TITLE FLOW RECITALS:", 45, y)
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#475569")
      .text(
        `WHEREAS the Vendor is the absolute and undisputed owner of the agricultural property detailed in the Schedule hereunder, ` +
        `having acquired title through registered partition deed and duly mutated in Bhoomi records under MR No. 8421. ` +
        `The Vendor has marketable title, completely free from all encumbrances, court attachments, government acquisition notices, or private claims. ` +
        `The Vendor has agreed to sell and convey absolute title and peaceful possession to the Vendee for the agreed total consideration.`,
        45,
        y + 12,
        { width: doc.page.width - 90, align: "justify", lineGap: 2.5 }
      );

    y += 62;
    // Consideration
    doc
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .fillColor("#0F2942")
      .text("CONSIDERATION AND RECEIPT ACKNOWLEDGMENT:", 45, y)
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#475569")
      .text(
        `The total consideration amount of ₹25,00,000/- (Rupees Twenty Five Lakhs Only) has been fully settled and received by the Vendor ` +
        `via verified bank transfer / demand draft. The Vendor acknowledges receipt in full satisfaction and delivers vacant physical possession.`,
        45,
        y + 12,
        { width: doc.page.width - 90, align: "justify", lineGap: 2.5 }
      );

    y += 50;
    // Schedule of Property
    doc.rect(45, y, doc.page.width - 90, 130).fillAndStroke("#F1F5F9", "#94A3B8");
    doc.rect(45, y, doc.page.width - 90, 18).fill("#1E293B");
    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("SCHEDULE OF REGISTERED IMMOVABLE PROPERTY", 55, y + 5);

    const schedY = y + 24;
    doc
      .fillColor("#1E293B")
      .fontSize(8)
      .font("Helvetica-Bold")
      .text("State / Jurisdiction:", 55, schedY)
      .font("Helvetica")
      .text("Karnataka", 160, schedY)
      .font("Helvetica-Bold")
      .text("District & Taluk:", 320, schedY)
      .font("Helvetica")
      .text(`${district}, ${taluk}`, 420, schedY);

    doc
      .font("Helvetica-Bold")
      .text("Village / Hobli:", 55, schedY + 14)
      .font("Helvetica")
      .text(village, 160, schedY + 14)
      .font("Helvetica-Bold")
      .text("Survey / Subdivision No:", 320, schedY + 14)
      .font("Helvetica")
      .text(surveyNo, 420, schedY + 14);

    doc
      .font("Helvetica-Bold")
      .text("Extent / Land Area:", 55, schedY + 28)
      .font("Helvetica")
      .text("2 Acres 16 Guntas (Agricultural)", 160, schedY + 28)
      .font("Helvetica-Bold")
      .text("Assessment / Revenue:", 320, schedY + 28)
      .font("Helvetica")
      .text("₹42.50 per annum", 420, schedY + 28);

    doc
      .font("Helvetica-Bold")
      .text("SCHEDULE BOUNDARIES:", 55, schedY + 48)
      .font("Helvetica")
      .text("North: Public Road / Canal", 55, schedY + 60)
      .text("South: Survey No. 43 Land", 260, schedY + 60)
      .text("East: Private Agricultural Land", 55, schedY + 72)
      .text("West: Gramathana Road & Survey No. 41 Boundary", 260, schedY + 72);

    // Witnesses & Execution
    y = schedY + 115;
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor("#0F2942")
      .text("IN WITNESS WHEREOF the Vendor and Vendee have set their hands in the presence of witnesses.", 45, y);

    y += 18;
    doc
      .fontSize(7.5)
      .font("Helvetica")
      .text("Vendor Signature: __________________", 55, y)
      .text("Vendee Signature: __________________", 330, y)
      .text("Witness 1: Sri K. Sharma (Devanahalli)", 55, y + 14)
      .text("Witness 2: Smt. L. Gowda (Bengaluru)", 330, y + 14);

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * 2. Official Bhoomi RTC / Pahani (Village Account Form No. 2 / Form 16)
   */
  generateRtcPahaniTemplate(params?: {
    surveyNumber?: string;
    village?: string;
    taluk?: string;
    district?: string;
    ownerName?: string;
  }): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    const surveyNo = params?.surveyNumber || "42/1A";
    const village = params?.village || "Devanahalli";
    const taluk = params?.taluk || "Bengaluru North";
    const district = params?.district || "Bengaluru Urban";
    const owner = params?.ownerName || "Rajeshwar Rao";

    this.drawOfficialHeader(
      doc,
      "GOVERNMENT OF KARNATAKA — REVENUE DEPARTMENT (BHOOMI)",
      "RECORD OF RIGHTS, TENANCY AND CROPS (RTC / PAHANI)",
      "VILLAGE ACCOUNT FORM NO. 2 (FORM NO. 16) • BHOOMI ONLINE REVENUE RECORDS"
    );

    let y = 110;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(10.5)
      .text("BHOOMI ONLINE RECORD OF RIGHTS & CROP PARTICULARS (FORM 16)", 45, y, { align: "center" });

    y += 18;
    // Cadastral Identification Header Box
    doc.rect(45, y, doc.page.width - 90, 50).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("District:", 55, y + 8)
      .font("Helvetica")
      .text(district, 105, y + 8)
      .font("Helvetica-Bold")
      .text("Taluk:", 220, y + 8)
      .font("Helvetica")
      .text(taluk, 260, y + 8)
      .font("Helvetica-Bold")
      .text("Hobli:", 380, y + 8)
      .font("Helvetica")
      .text("Kasaba", 420, y + 8);

    doc
      .font("Helvetica-Bold")
      .text("Village:", 55, y + 22)
      .font("Helvetica")
      .text(village, 105, y + 22)
      .font("Helvetica-Bold")
      .text("Survey No:", 220, y + 22)
      .font("Helvetica")
      .text(surveyNo, 275, y + 22)
      .font("Helvetica-Bold")
      .text("Hissa Number:", 380, y + 22)
      .font("Helvetica")
      .text("01", 450, y + 22);

    doc
      .font("Helvetica-Bold")
      .text("Total Extent:", 55, y + 36)
      .font("Helvetica")
      .text("2 Acres 16 Guntas (A-Kharab: 0.02)", 125, y + 36)
      .font("Helvetica-Bold")
      .text("Revenue Assessment:", 320, y + 36)
      .font("Helvetica")
      .text("₹ 42.50", 435, y + 36);

    y += 58;
    // Statutory Columns 9 to 12 Table
    doc.rect(45, y, doc.page.width - 90, 160).fillAndStroke("#FFFFFF", "#64748B");
    doc.rect(45, y, doc.page.width - 90, 20).fill("#1E293B");

    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("COLUMN 9 & 10: OWNERSHIP & KABZEDAR", 55, y + 6)
      .text("COLUMN 11: LIABILITIES", 240, y + 6)
      .text("COLUMN 12: CROP & CULTIVATION", 380, y + 6);

    const rowY = y + 26;
    doc
      .fillColor("#1E293B")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("Khatedar / Kabzedar Name:", 55, rowY)
      .font("Helvetica")
      .text(owner, 55, rowY + 12)
      .text("S/o Late N. Rao", 55, rowY + 24)
      .text("Khata Number: 148", 55, rowY + 36)
      .text("Acquisition: Purchase / Partition", 55, rowY + 48)
      .text("MR Mutation Ref: MR-8421/2020-21", 55, rowY + 60)
      .text("Extent Held: 2A - 14G", 55, rowY + 72);

    // Column 11 Liabilities
    doc
      .font("Helvetica-Bold")
      .text("Other Rights & Liabilities:", 240, rowY)
      .font("Helvetica")
      .text("NO ENCUMBRANCE", 240, rowY + 12)
      .text("Status: Clear Title", 240, rowY + 24)
      .text("No Bank Loans / Mortgages", 240, rowY + 36)
      .text("Court Stay: None", 240, rowY + 48);

    // Column 12 Cultivator & Crops
    doc
      .font("Helvetica-Bold")
      .text("Cultivator Name & Season:", 380, rowY)
      .font("Helvetica")
      .text("Owner Cultivated (Self)", 380, rowY + 12)
      .text("Crop: Ragi / Maize", 380, rowY + 24)
      .text("Season: Kharif 2024", 380, rowY + 36)
      .text("Cultivated Extent: 2A - 00G", 380, rowY + 48)
      .text("Soil Class: Dry / Kushki", 380, rowY + 60);

    y += 172;
    // Bhoomi Computer Generated Authentication Notice
    doc.rect(45, y, doc.page.width - 90, 52).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("BHOOMI REVENUE DEPARTMENT DIGITAL RECORD VERIFICATION", 55, y + 8)
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor("#475569")
      .text(
        `This is a computer generated document extracted from the Bhoomi Land Records database of the Government of Karnataka. ` +
        `The entries in Column 9 through 12 have been cross-checked with the Jamabandi survey records. No physical signature is required.`,
        55,
        y + 20,
        { width: doc.page.width - 110, lineGap: 2 }
      );

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * 3. Official Nadakacheri Form 3 (Vamshavruksha / Family Tree Certificate)
   */
  generateVamshavrukshaTemplate(params?: {
    village?: string;
    taluk?: string;
    district?: string;
    applicantName?: string;
  }): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    const village = params?.village || "Devanahalli";
    const taluk = params?.taluk || "Bengaluru North";
    const district = params?.district || "Bengaluru Urban";
    const applicant = params?.applicantName || "Rajeshwar Rao";

    this.drawOfficialHeader(
      doc,
      "GOVERNMENT OF KARNATAKA — REVENUE DEPARTMENT (ATALJI JANASNEHI KENDRA)",
      "VAMSHAVRUKSHA / GENEALOGICAL FAMILY TREE CERTIFICATE",
      "FORM NO. 3 • SAKALA SERVICES • NADAKACHERI REVENUE INQUIRY CERTIFICATE"
    );

    let y = 110;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("VAMSHAVRUKSHA (FAMILY TREE) CERTIFICATE (FORM 3)", 45, y, { align: "center" });

    y += 18;
    // Certificate Statement
    doc
      .fontSize(8)
      .font("Helvetica")
      .fillColor("#334155")
      .text(
        `This is to certify that upon mahazar inquiry and verification conducted by the Village Accountant and ` +
        `Revenue Inspector of ${village} Village, ${taluk} Taluk, ${district} District, ` +
        `the genealogical family tree of the deceased ancestor / original title holder is verified as under:`,
        45,
        y,
        { width: doc.page.width - 90, lineGap: 3 }
      );

    y += 40;
    // Ancestor (Propositus) Box
    doc.rect(45, y, doc.page.width - 90, 32).fillAndStroke("#F1F5F9", "#94A3B8");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("ORIGINAL KHATEDAR / DECEASED PROPOSITUS (ANCESTOR):", 55, y + 6)
      .font("Helvetica")
      .fillColor("#334155")
      .text("Late Narayana Rao (Expired on 12-08-2014) • Resident of Devanahalli", 55, y + 18);

    y += 42;
    // Verified Legal Heirs Schedule Table
    doc.rect(45, y, doc.page.width - 90, 140).fillAndStroke("#FFFFFF", "#64748B");
    doc.rect(45, y, doc.page.width - 90, 18).fill("#1E293B");
    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("VERIFIED LEGAL HEIRS AND FAMILY TREE SCHEDULE", 55, y + 5);

    const treeY = y + 24;
    const heirs = [
      { sl: "1", name: "Late Smt. Kamalamma", rel: "Wife of Ancestor", age: "Deceased", status: "Expired" },
      { sl: "2", name: applicant, rel: "Elder Son (Title Applicant)", age: "52 Years", status: "Living" },
      { sl: "3", name: "Suresh Rao", rel: "Younger Son", age: "47 Years", status: "Living" },
      { sl: "4", name: "Smt. Shailaja Bai", rel: "Daughter", age: "44 Years", status: "Living (Married)" },
    ];

    doc
      .fillColor("#475569")
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .text("Sl No", 55, treeY)
      .text("Full Name of Family Member", 95, treeY)
      .text("Relationship with Ancestor", 260, treeY)
      .text("Age", 420, treeY)
      .text("Status", 470, treeY);

    let rowY = treeY + 14;
    heirs.forEach((h) => {
      doc
        .font("Helvetica")
        .fontSize(7.5)
        .fillColor("#1E293B")
        .text(h.sl, 55, rowY)
        .text(h.name, 95, rowY)
        .text(h.rel, 260, rowY)
        .text(h.age, 420, rowY)
        .text(h.status, 470, rowY);
      rowY += 18;
    });

    y += 152;
    // Official Tahasildar Attestation Box
    doc.rect(45, y, doc.page.width - 90, 58).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("REVENUE ATTESTATION & TAHASILDAR STATUTORY DECLARATION:", 55, y + 7)
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor("#475569")
      .text(
        `It is certified upon field enquiry by the Revenue Inspector that there are no other surviving legal heirs ` +
        `to the deceased khatedar except those listed above. This certificate is officially issued under Section 128 ` +
        `of the Karnataka Land Revenue Act for title succession. Signed and sealed by Tahasildar, Revenue Department.`,
        55,
        y + 19,
        { width: doc.page.width - 110, lineGap: 2 }
      );

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * 4. Official Kaveri Encumbrance Certificate (Form 16 - Nil Encumbrance)
   */
  generateEncumbranceCertificateTemplate(params?: {
    surveyNumber?: string;
    village?: string;
    taluk?: string;
    district?: string;
    ownerName?: string;
  }): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    const surveyNo = params?.surveyNumber || "42/1A";
    const village = params?.village || "Devanahalli";
    const taluk = params?.taluk || "Bengaluru North";
    const district = params?.district || "Bengaluru Urban";
    const owner = params?.ownerName || "Rajeshwar Rao";

    this.drawOfficialHeader(
      doc,
      "GOVERNMENT OF KARNATAKA — DEPARTMENT OF STAMPS & REGISTRATION (KAVERI)",
      "CERTIFICATE OF ENCUMBRANCE ON PROPERTY (EC)",
      "FORM NO. 16 • CERTIFICATE OF NIL ENCUMBRANCE (RULE 148 OF KARNATAKA REGISTRATION RULES)"
    );

    let y = 110;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("KAVERI ONLINE ENCUMBRANCE SEARCH CERTIFICATE (FORM 16)", 45, y, { align: "center" });

    y += 18;
    // Search Scope Header Box
    doc.rect(45, y, doc.page.width - 90, 52).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("Sub-Registrar Office (SRO):", 55, y + 8)
      .font("Helvetica")
      .text(`${taluk} SRO`, 180, y + 8)
      .font("Helvetica-Bold")
      .text("Search Period:", 320, y + 8)
      .font("Helvetica")
      .text("01-04-2004 to 28-11-2026 (22 Years)", 395, y + 8);

    doc
      .font("Helvetica-Bold")
      .text("Revenue Village / Hobli:", 55, y + 22)
      .font("Helvetica")
      .text(`${village} / Kasaba`, 180, y + 22)
      .font("Helvetica-Bold")
      .text("Registration District:", 320, y + 22)
      .font("Helvetica")
      .text(district, 420, y + 22);

    doc
      .font("Helvetica-Bold")
      .text("Survey / Subdivision No:", 55, y + 36)
      .font("Helvetica")
      .text(surveyNo, 180, y + 36)
      .font("Helvetica-Bold")
      .text("EC Application No:", 320, y + 36)
      .font("Helvetica")
      .text("KVR-EC-2026-94821", 420, y + 36);

    y += 62;
    // Property Description Box
    doc.rect(45, y, doc.page.width - 90, 75).fillAndStroke("#F8FAFC", "#94A3B8");
    doc.rect(45, y, doc.page.width - 90, 18).fill("#1E293B");
    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("DESCRIPTION OF PROPERTY SEARCHED IN BOOK 1", 55, y + 5);

    const descY = y + 24;
    doc
      .fillColor("#1E293B")
      .font("Helvetica")
      .fontSize(7.5)
      .text(`All that piece and parcel of agricultural land situated at ${village} Village, ${taluk} Taluk, ${district}, ` +
            `bearing Survey No. ${surveyNo}, measuring an extent of 2 Acres 16 Guntas, standing in the khata of ${owner}.`, 55, descY, { width: doc.page.width - 110, lineGap: 2 });

    doc
      .font("Helvetica-Bold")
      .text("Boundaries:", 55, descY + 22)
      .font("Helvetica")
      .text("North: Public Road • South: Sy No. 43 • East: Agricultural Land • West: Gramathana Road", 115, descY + 22);

    y += 85;
    // Form 16 Nil Encumbrance Statutory Certificate Box
    doc.rect(45, y, doc.page.width - 90, 80).fillAndStroke("#F0FDF4", "#22C55E");
    doc
      .fillColor("#166534")
      .font("Helvetica-Bold")
      .fontSize(9)
      .text("CERTIFICATE OF NIL ENCUMBRANCE (FORM NO. 16)", 55, y + 8)
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor("#14532D")
      .text(
        `Having examined the registers and indexes maintained in Book 1 in this office for the search period from ` +
        `01-04-2004 to 28-11-2026 relating to the property described above, I hereby certify that search has been made in Book 1 ` +
        `and indexes relating thereto, and that no encumbrance has been found affecting the property during the said period. ` +
        `The property is completely free from all encumbrance and registered charges.`,
        55,
        y + 22,
        { width: doc.page.width - 110, align: "justify", lineGap: 2.5 }
      );

    y += 92;
    doc
      .fontSize(7.5)
      .font("Helvetica-Bold")
      .fillColor("#0F2942")
      .text("Digitally Certified by Sub-Registrar Office, Department of Stamps and Registration, Government of Karnataka.", 45, y);

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * Sample: Ordinary Sale Agreement (to verify strict rejection)
   */
  generateSaleAgreementSample(): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    this.drawOfficialHeader(
      doc,
      "PRIVATE CONTRACTUAL INSTRUMENT",
      "AGREEMENT OF SALE (UNREGISTERED CONTRACT TO SELL)",
      "UNREGISTERED PRIVATE SALE AGREEMENT • NOT A TITLE CONVEYANCE DEED"
    );

    let y = 120;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("MEMORANDUM OF AGREEMENT OF SALE", 45, y, { align: "center" });

    y += 24;
    doc
      .fontSize(8.5)
      .font("Helvetica")
      .fillColor("#334155")
      .text(
        "THIS AGREEMENT OF SALE (CONTRACT TO SELL) is made between Sri Seller and Sri Buyer. " +
        "The Vendor agrees to sell the immovable property in the future subject to complete balance payment within 6 months. " +
        "This is an unexecuted sale agreement and does not convey title under Book 1 of the Registration Act.",
        45,
        y,
        { width: doc.page.width - 90, lineGap: 3 }
      );

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * Sample: Generic Ownership Certificate (to verify strict rejection)
   */
  generateGenericOwnershipCertificateSample(): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    this.drawOfficialHeader(
      doc,
      "PRIVATE DECLARATION LETTER",
      "CERTIFICATE OF OWNERSHIP",
      "GENERIC PRIVATE CERTIFICATE • PRIVATE OWNERSHIP DECLARATION"
    );

    let y = 120;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("TO WHOMSOEVER IT MAY CONCERN", 45, y, { align: "center" });

    y += 24;
    doc
      .fontSize(8.5)
      .font("Helvetica")
      .fillColor("#334155")
      .text(
        "THIS IS TO CERTIFY THAT Sri Ramesh is the absolute owner of land in Bengaluru. " +
        "He is in possession of the said property. This private ownership certificate is issued on personal request.",
        45,
        y,
        { width: doc.page.width - 90, lineGap: 3 }
      );

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * Sample: Unattested Private Family Tree Sketch (to verify manual verification required)
   */
  generateUnattestedFamilyTreeSample(): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    this.drawOfficialHeader(
      doc,
      "PRIVATE APPLICANT STATEMENT",
      "VAMSHAVRUKSHA / GENEALOGICAL FAMILY TREE",
      "PRIVATE STATEMENT SUBMITTED BY APPLICANT"
    );

    let y = 120;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("GENEALOGICAL FAMILY TREE (VAMSHAVRUKSHA)", 45, y, { align: "center" });

    y += 24;
    doc
      .fontSize(8.5)
      .font("Helvetica")
      .fillColor("#334155")
      .text(
        "PROPOSITUS (ROOT ANCESTOR): Late Narayana Rao.\n" +
        "Lineage and Family Heirs:\n" +
        "1. Rajeshwar Rao (Son, Age 48) - Alive\n" +
        "2. Suresh Rao (Son, Age 45) - Alive\n" +
        "3. Sunitha Bai (Daughter, Age 42) - Alive\n\n" +
        "This family tree is prepared and submitted directly by the applicant for land record reference.\n" +
        "Applicant Signature: Rajeshwar Rao\nDate: 14-10-2026",
        45,
        y,
        { width: doc.page.width - 90, lineGap: 3 }
      );

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * Sample: Tamil Nadu Sale Deed (representing user Image 1 - strictly out-of-state for Karnataka)
   */
  generateTamilNaduSaleDeedSample(): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    this.drawOfficialHeader(
      doc,
      "GOVERNMENT OF TAMIL NADU — REGISTRATION DEPARTMENT",
      "TAMILNADU NON-JUDICIAL STAMP PAPER (RS. 100)",
      "CHENNAI DISTRICT • SRO PERIAMET / THIRUPORUR"
    );

    let y = 115;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("DEED OF SALE", 45, y, { align: "center" });

    y += 24;
    doc
      .fontSize(8.5)
      .font("Helvetica")
      .fillColor("#334155")
      .text(
        "THIS DEED OF SALE EXECUTED AT CHENNAI ON THIS THE 13th DAY OF DECEMBER 2013 BY:\n" +
        "M/s ABC (INDIA) INTERNATIONAL, having registered office at Harleys Road, Kilpauk, Chennai - 600010, " +
        "represented by its agent REAL VALUE PROMOTERS PRIVATE LIMITED, registered at SRO Thiruporur and SRO Periamet, " +
        "hereinafter referred to as the 'SELLER' (One Part);\n\n" +
        "AND Mr. SHANKAR GURUSWAMY, aged about 29 years, permanent address at Tamil Nadu Apartments, Sowdeswari, Chennai, " +
        "hereinafter referred to as the 'PURCHASER' (Other Part).\n\n" +
        "Schedule of Property situated at Chennai District, Tamil Nadu. Registered under Tamil Nadu Registration Rules.",
        45,
        y,
        { width: doc.page.width - 90, lineGap: 3 }
      );

    const footerY = doc.page.height - 45;
    doc
      .font("Helvetica")
      .fontSize(7)
      .fillColor("#64748B")
      .text(
        "Tamil Nadu Registration Department • Document Reference Format • Government of Tamil Nadu",
        45,
        footerY,
        { align: "center", width: doc.page.width - 90 }
      );
    doc.end();
    return doc;
  }

  /**
    * Sample: Kaveri Form 15 Encumbrance Certificate in Kannada (representing user Image 2)
    */
  generateKaveriForm15KannadaEcSample(params?: {
    surveyNumber?: string;
    village?: string;
    hobli?: string;
    ownerName?: string;
  }): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    const surveyNo = params?.surveyNumber || "154*11";
    const village = params?.village || "Buthanal";
    const hobli = params?.hobli || "Bijapur Hobli";
    const owner = params?.ownerName || "Rajeshwar Rao";

    this.drawOfficialHeader(
      doc,
      "GOVERNMENT OF KARNATAKA — DEPARTMENT OF STAMPS AND REGISTRATION",
      "KAVERI FORM 15 / ನಮೂನೆ 15 (148ನೇ ನಿಯಮ)",
      "STATEMENT OF RECORDED TRANSACTIONS • BOOK 1 SEARCH STATEMENT"
    );

    let y = 115;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(10)
      .text("ಆಸ್ತಿಯ ವಿವರಗಳು (Property Schedule Particulars):", 45, y);

    y += 18;
    doc
      .fontSize(8.5)
      .font("Helvetica")
      .fillColor("#334155")
      .text(`Village: ${village} | Taluk: Bijapur | District: Vijayapura | Hobli: ${hobli}`, 45, y)
      .text(`Sub-Registrar Office: Bijapur SRO (ವಿಜಯಪುರ) | Property Number: ${surveyNo}`, 45, y + 14)
      .text(`Survey Number: ${surveyNo} | Area Extent: 2 Acres 16 Guntas`, 45, y + 28)
      .text("Search Period (ಶೋಧನೆ ಅವಧಿ): 01-01-2003 to 13-03-2026 (Book 1 Search Statement)", 45, y + 42);

    y += 64;
    // Schedule of Transactions Table Header
    doc.rect(45, y, doc.page.width - 90, 20).fillAndStroke("#0F2942", "#0F2942");
    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("Sl", 50, y + 6)
      .text("Property Schedule / Details", 85, y + 6)
      .text("Schedule of Transactions / Deed Nature & Value (₹)", 210, y + 6)
      .text("Claimant & Executant Parties", 370, y + 6);

    y += 24;
    doc.rect(45, y, doc.page.width - 90, 48).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica")
      .fontSize(7.5)
      .text("1", 52, y + 8)
      .text(`Survey No: ${surveyNo}\nDate: 24-04-2025`, 85, y + 8)
      .text("Absolute Sale Deed (Gift Deed Out of family)\nConsideration: ₹ 25,00,000", 210, y + 8)
      .text(`Executant (ಬರೆದು ಕೊಟ್ಟವರು): Sri N. Rao\nClaimant (ಬರೆಯಿಸಿಕೊಂಡವರು): Sri ${owner}`, 370, y + 8);

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * Sample: Vamshavruksha Lineage Tree Chart (representing user Image 3)
   */
  generateVamshavrukshaChartSample(params?: { rootAncestor?: string; heirName?: string }): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    const root = params?.rootAncestor || "Sri Obalacharyaru";
    const heir = params?.heirName || "Sri Rajeshwar Rao";

    this.drawOfficialHeader(
      doc,
      "GENEALOGICAL FAMILY TREE STATEMENT",
      "VAMSHAVRUKSHA LINEAGE TREE CHART (ವಂಶವೃಕ್ಷ)",
      "BRANCHING PEDIGREE CHART OF LEGAL HEIRS & GENERATIONS"
    );

    let y = 115;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("Sri Appavara Vamsha Vruksha", 45, y, { align: "center" });

    y += 24;
    doc
      .fontSize(8.5)
      .font("Helvetica")
      .fillColor("#334155")
      .text(
        `PROPOSITUS (ROOT ANCESTOR): ${root}\n` +
        "Generation 1: Sri Krishnacharyaru (Sri Appavaru)\n" +
        `Generation 2: Sri Obalacharyaru\n` +
        "Generation 3 Branches: 1. Sri Guruvenkatacharya, 2. Sri Kattacharya, 3. Sri Srinivasacharya, 4. Sri Gopalacharya\n" +
        `Generation 4 & 5 Lineage: Sri Ramachandracharya -> ${heir} (Living Legal Heir), Sri Gururajacharya, Sri Venkaobacharya.\n\n` +
        "Statement: Family tree genealogical chart mapping surviving and deceased lineage for land title succession.",
        45,
        y,
        { width: doc.page.width - 90, lineGap: 3 }
      );

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * Sample: Bhoomi RTC / Pahani in Kannada (representing user Image 4)
   */
  generateBhoomiKannadaRtcSample(params?: {
    surveyNumber?: string;
    hissa?: string;
    village?: string;
    ownerName?: string;
  }): PDFKit.PDFDocument {
    const doc = new PDFDocument({ margin: 45, size: "A4" });
    const surveyNo = params?.surveyNumber || "55*3";
    const hissa = params?.hissa || "3";
    const village = params?.village || "Devanahalli";
    const owner = params?.ownerName || "Rajeshwar Rao";

    this.drawOfficialHeader(
      doc,
      "GOVERNMENT OF KARNATAKA — REVENUE DEPARTMENT (BHOOMI PROJECT) / ಕಂದಾಯ ಇಲಾಖೆ",
      "VILLAGE ACCOUNT FORM NO. 2 — RECORD OF RIGHTS, TENANCY & CROPS (RTC / PAHANI) / ಫಾರಂ ನಂ.೧೬",
      "Print Page No: 1/4 • Valid From 19/02/2001 To Till Date"
    );

    let y = 115;
    doc.rect(45, y, doc.page.width - 90, 60).fillAndStroke("#F8FAFC", "#94A3B8");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text(`1. Survey Number / ಸರ್ವೆ ನಂಬರ್: ${surveyNo}`, 55, y + 8)
      .text(`2. Hissa Number / ಹಿಸ್ಸಾ: ${hissa}`, 180, y + 8)
      .text(`Village / ಗ್ರಾಮ: ${village}`, 300, y + 8)
      .text("District: Bengaluru Urban, Taluk / ತಾಲೂಕು: Bengaluru North", 430, y + 8)
      .text("3. Total Extent / ವಿಸ್ತೀರ್ಣ: 2.16.00 (2 Acres 16 Guntas)", 55, y + 26)
      .text("4. Revenue Assessment / ಕಂದಾಯ: ₹ 42.50", 300, y + 26)
      .text("6. Patta / ಪಟ್ಟಾ: ಸರ್ಕಾರಿ / ಖಾಸಗಿ ಸ್ವಾಧೀನ", 430, y + 26);

    y += 68;
    // Columns 9, 10, 11, 12 Box
    doc.rect(45, y, doc.page.width - 90, 110).fillAndStroke("#FFFFFF", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("Column 9: Khatedar / Kabzedar / ಕಬ್ಜೆ ಅಥವಾ ಸ್ವಾಧೀನದಾರರ ಹೆಸರು:", 55, y + 8)
      .font("Helvetica")
      .text(`Sri ${owner}, S/o Late N. Rao (ಖಾತೇದಾರ / ಜಂಟಿ ಖಾತೆ)`, 55, y + 18)
      .font("Helvetica-Bold")
      .text("Column 10: Acquisition of Rights / ಕಬ್ಜೆ ಅಥವಾ ಸ್ವಾಧೀನತೆಯ ರೀತಿ:", 55, y + 34)
      .font("Helvetica")
      .text("RR 513 MR 18/96-97 (ಖರೀದಿ ಮೂಲಕ ಹಕ್ಕು ಸಂಪಾದನೆ)", 55, y + 44)
      .font("Helvetica-Bold")
      .text("Column 11: Other Rights, Liabilities & Bank Charges / ಇತರ ಹಕ್ಕುಗಳು ಮತ್ತು ಋಣಗಳು (Liabilities):", 55, y + 60)
      .font("Helvetica")
      .text("MR 18/96-97 • ಯಾವುದೇ ಬಾಕಿ ಸಾಲ ಅಥವಾ ನ್ಯಾಯಾಲಯದ ತಡೆ ಇಲ್ಲ (Nil Liability)", 55, y + 70)
      .font("Helvetica-Bold")
      .text("Column 12: Cultivation & Crop Particulars / ಸಾಗುವಳಿ ಮತ್ತು ಗೇಣಿಯ ವಿವರಗಳು:", 55, y + 86)
      .font("Helvetica")
      .text("2024-2025 ಮುಂಗಾರು ಬೆಳೆ: ರಾಗಿ / ಖುಷ್ಕಿ • ಸ್ವಾಧೀನ ಪದ್ಧತಿ: ಸ್ವಂತ ಸಾಗುವಳಿ", 55, y + 96);

    y += 120;
    // Digital Signature Notice
    doc.rect(45, y, doc.page.width - 90, 42).fillAndStroke("#F1F5F9", "#0F2942");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .text("RTC DIGITALLY SIGNED BY : KAVITHA M ON 7/13/2020", 55, y + 8)
      .text("ಭೂಮಿ ಲ್ಯಾಂಡ್‌ಐಡಿ: 8031-6200-0194", 55, y + 20)
      .text("RTC UniqueNumber: 11FB46F0E7D3C79", 300, y + 20)
      .font("Helvetica")
      .text("ಕರ್ನಾಟಕ ಭೂಕಂದಾಯ ನಿಯಮಾವಳಿ 1966 ರ ನಿಯಮ 40, 42, 58 ಮತ್ತು 70", 55, y + 30);

    this.drawOfficialFooter(doc);
    doc.end();
    return doc;
  }

  private drawOfficialHeader(doc: PDFKit.PDFDocument, line1: string, line2: string, line3: string) {
    doc.rect(45, 30, doc.page.width - 90, 68).fillAndStroke("#0F2942", "#C99732");

    doc
      .fillColor("#F7D070")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text(line1, 55, 40, { align: "center" });

    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(10)
      .text(line2, 55, 54, { align: "center" });

    doc
      .fillColor("#94A3B8")
      .font("Helvetica")
      .fontSize(7)
      .text(line3, 55, 72, { align: "center" });
  }

  private drawOfficialFooter(doc: PDFKit.PDFDocument) {
    const y = doc.page.height - 45;
    doc
      .font("Helvetica")
      .fontSize(7)
      .fillColor("#64748B")
      .text(
        "Karnataka Land Records & Registration System • Statutory Reference Format • Government of Karnataka",
        45,
        y,
        { align: "center", width: doc.page.width - 90 }
      );
  }
}

export const templateService = new TemplateService();
