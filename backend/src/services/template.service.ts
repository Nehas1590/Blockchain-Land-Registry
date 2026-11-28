import PDFDocument from "pdfkit";

/**
 * Service to generate authentic, publicly aligned Karnataka Land Document Reference Templates
 * NOTE: Clearly labeled as sample reference templates for academic evaluation, not statutory certificates.
 */
export class TemplateService {
  /**
   * 1. Absolute Sale Deed / Land Deed (Khareedi Patra)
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

    // Sample Reference Banner
    this.drawSampleHeader(
      doc,
      "SAMPLE REFERENCE TEMPLATE — FOR FORMAT COMPARISON ONLY",
      "GOVERNMENT OF KARNATAKA — DEPARTMENT OF STAMPS & REGISTRATION",
      "ABSOLUTE SALE DEED (KHAREEDI PATRA) — FORMAT 1"
    );

    let y = 110;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(13)
      .text("DEED OF ABSOLUTE SALE AND TITLE CONVEYANCE", 45, y, { align: "center" });

    y += 24;
    doc
      .fontSize(9)
      .font("Helvetica")
      .fillColor("#334155")
      .text(
        `THIS ABSOLUTE SALE DEED is executed on this 14th day of October 2026, by and between:`,
        45,
        y,
        { width: doc.page.width - 90, lineGap: 3 }
      );

    y += 20;
    // Parties Box
    doc.rect(45, y, doc.page.width - 90, 80).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(9)
      .text("1. VENDOR / EXECUTANT (SELLER):", 55, y + 8)
      .font("Helvetica")
      .fillColor("#334155")
      .text(`Sri ${owner}, S/o Late N. Rao, Age: 52 Years, Residing at #42, Main Road, ${village}, ${district}.`, 55, y + 20)
      .font("Helvetica-Bold")
      .fillColor("#0F2942")
      .text("2. VENDEE / CLAIMANT (PURCHASER / BUYER):", 55, y + 42)
      .font("Helvetica")
      .fillColor("#334155")
      .text(`Sri Arjun Venkatesh, S/o V. Venkatesh, Age: 38 Years, Residing at Bengaluru, Karnataka.`, 55, y + 54);

    y += 92;
    // Recitals / Title Flow
    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor("#0F2942")
      .text("WHEREAS AND TITLE FLOW RECITALS:", 45, y)
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor("#475569")
      .text(
        `WHEREAS the Vendor is the absolute and rightful owner of the immovable agricultural land parcel described in the Schedule hereunder, ` +
        `acquired through Registered Partition Deed registered in the Sub-Registrar Office of ${taluk}. ` +
        `The Vendor has marketable title, free from all encumbrances, court attachments, government acquisition notices, or private claims. ` +
        `The Vendor has agreed to sell and convey absolute title, possession, and all easementary rights to the Vendee for a total agreed consideration.`,
        45,
        y + 14,
        { width: doc.page.width - 90, align: "justify", lineGap: 2.5 }
      );

    y += 70;
    // Consideration
    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor("#0F2942")
      .text("CONSIDERATION AND RECEIPT ACKNOWLEDGMENT:", 45, y)
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor("#475569")
      .text(
        `The total consideration amount of ₹25,00,000/- (Rupees Twenty Five Lakhs Only) has been fully settled and received by the Vendor ` +
        `via verified cryptographic escrow / bank transfer. The Vendor acknowledges receipt in full satisfaction and delivers vacant physical possession.`,
        45,
        y + 14,
        { width: doc.page.width - 90, align: "justify", lineGap: 2.5 }
      );

    y += 55;
    // Schedule of Property
    doc.rect(45, y, doc.page.width - 90, 140).fillAndStroke("#F1F5F9", "#94A3B8");
    doc.rect(45, y, doc.page.width - 90, 20).fill("#1E293B");
    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(9)
      .text("SCHEDULE OF REGISTERED IMMOVABLE PROPERTY", 55, y + 6);

    const schedY = y + 26;
    doc
      .fillColor("#1E293B")
      .fontSize(8.5)
      .font("Helvetica-Bold")
      .text("State / Jurisdiction:", 55, schedY)
      .font("Helvetica")
      .text("Karnataka", 170, schedY)
      .font("Helvetica-Bold")
      .text("District & Taluk:", 320, schedY)
      .font("Helvetica")
      .text(`${district}, ${taluk}`, 420, schedY);

    doc
      .font("Helvetica-Bold")
      .text("Village / Hobli:", 55, schedY + 16)
      .font("Helvetica")
      .text(village, 170, schedY + 16)
      .font("Helvetica-Bold")
      .text("Survey / Subdivision No:", 320, schedY + 16)
      .font("Helvetica")
      .text(surveyNo, 420, schedY + 16);

    doc
      .font("Helvetica-Bold")
      .text("Extent / Land Area:", 55, schedY + 32)
      .font("Helvetica")
      .text("2 Acres 16 Guntas (Agricultural)", 170, schedY + 32)
      .font("Helvetica-Bold")
      .text("Assessment / Revenue:", 320, schedY + 32)
      .font("Helvetica")
      .text("₹42.50 per annum", 420, schedY + 32);

    // Schedule Boundaries
    doc
      .font("Helvetica-Bold")
      .text("SCHEDULE BOUNDARIES:", 55, schedY + 52)
      .font("Helvetica")
      .text("North: Public Road / Canal", 55, schedY + 66)
      .text("South: Survey No. 43 Land", 260, schedY + 66)
      .text("East: Private Agricultural Land", 55, schedY + 80)
      .text("West: Gramathana Road & Survey No. 41 Boundary", 260, schedY + 80);

    // Execution & Witness
    y = schedY + 120;
    doc
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .fillColor("#0F2942")
      .text("IN WITNESS WHEREOF the Vendor and Vendee have set their hands in the presence of witnesses.", 45, y);

    y += 20;
    doc
      .fontSize(8)
      .font("Helvetica")
      .text("Vendor Signature: __________________", 55, y)
      .text("Vendee Signature: __________________", 330, y)
      .text("Witness 1: Sri K. Sharma (Bengaluru)", 55, y + 16)
      .text("Witness 2: Smt. L. Gowda (Devanahalli)", 330, y + 16);

    this.drawSampleFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * 2. RTC / Pahani (Bhoomi Form 16 / Record of Rights, Tenancy & Crops)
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

    this.drawSampleHeader(
      doc,
      "SAMPLE REFERENCE TEMPLATE — FOR FORMAT COMPARISON ONLY",
      "GOVERNMENT OF KARNATAKA — REVENUE DEPARTMENT (BHOOMI LEDGER)",
      "RECORD OF RIGHTS, TENANCY AND CROPS (RTC / PAHANI) — FORM NO. 16"
    );

    let y = 110;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("BHOOMI ONLINE RECORD OF RIGHTS & CROP PARTICULARS", 45, y, { align: "center" });

    y += 20;
    // Cadastral Identification Header Box
    doc.rect(45, y, doc.page.width - 90, 52).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("District:", 55, y + 8)
      .font("Helvetica")
      .text(district, 110, y + 8)
      .font("Helvetica-Bold")
      .text("Taluk:", 230, y + 8)
      .font("Helvetica")
      .text(taluk, 275, y + 8)
      .font("Helvetica-Bold")
      .text("Hobli:", 390, y + 8)
      .font("Helvetica")
      .text("Kasaba", 435, y + 8);

    doc
      .font("Helvetica-Bold")
      .text("Village:", 55, y + 24)
      .font("Helvetica")
      .text(village, 110, y + 24)
      .font("Helvetica-Bold")
      .text("Survey No:", 230, y + 24)
      .font("Helvetica")
      .text(surveyNo, 290, y + 24)
      .font("Helvetica-Bold")
      .text("Hissa / Subdiv:", 390, y + 24)
      .font("Helvetica")
      .text("01", 465, y + 24);

    doc
      .font("Helvetica-Bold")
      .text("Total Extent:", 55, y + 38)
      .font("Helvetica")
      .text("2 Acres 16 Guntas (Kharab: 0.02)", 125, y + 38)
      .font("Helvetica-Bold")
      .text("MR Mutation Ref:", 320, y + 38)
      .font("Helvetica")
      .text(`MR-${Date.now().toString().slice(-5)}/2026`, 415, y + 38);

    y += 62;
    // RTC Columns 9 to 12 Table
    doc.rect(45, y, doc.page.width - 90, 160).fillAndStroke("#FFFFFF", "#64748B");
    doc.rect(45, y, doc.page.width - 90, 22).fill("#1E293B");

    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("COLUMN 9 & 10: OWNERSHIP (KABZEDAR)", 55, y + 6)
      .text("COLUMN 11: LIABILITIES", 240, y + 6)
      .text("COLUMN 12: CROP & CULTIVATOR", 380, y + 6);

    const rowY = y + 28;
    doc
      .fillColor("#1E293B")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("Khatedar / Title Holder:", 55, rowY)
      .font("Helvetica")
      .text(owner, 55, rowY + 14)
      .text("S/o Late N. Rao", 55, rowY + 26)
      .text("Khata Number: 148", 55, rowY + 38)
      .text("Acquisition: Partition / Purchase", 55, rowY + 50)
      .text("Land Class: Dry (Kushki)", 55, rowY + 62)
      .text("Extent: 2A - 14G", 55, rowY + 74);

    // Column 11 Liabilities
    doc
      .font("Helvetica-Bold")
      .text("Liabilities / Loans:", 240, rowY)
      .font("Helvetica")
      .text("NO ENCUMBRANCES", 240, rowY + 14)
      .text("Status: Clear Title", 240, rowY + 26)
      .text("No Bank Hypothecation", 240, rowY + 38)
      .text("Court Stay: None", 240, rowY + 50);

    // Column 12 Cultivator & Crops
    doc
      .font("Helvetica-Bold")
      .text("Cultivator Name:", 380, rowY)
      .font("Helvetica")
      .text("Self (Owner Cultivated)", 380, rowY + 14)
      .text("Crop: Ragi / Maize", 380, rowY + 26)
      .text("Season: Kharif 2026", 380, rowY + 38)
      .text("Cultivated Extent: 2A - 00G", 380, rowY + 50)
      .text("Water Source: Rainfed", 380, rowY + 62);

    y += 175;
    // Revenue Inspector Endorsement
    doc.rect(45, y, doc.page.width - 90, 60).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("BHOOMI REVENUE INSPECTOR ENDORSEMENT & DIGITAL RECORD SEAL", 55, y + 8)
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#475569")
      .text(
        `This RTC transcript is digitally extracted from the Karnataka Bhoomi Land Record Database. ` +
        `The entries in Column 9 through 12 have been cross-checked with the Jamabandi survey records.`,
        55,
        y + 22,
        { width: doc.page.width - 110, lineGap: 2 }
      );

    this.drawSampleFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * 3. Vamshavruksha (Family Tree / Genealogy Certificate)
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

    this.drawSampleHeader(
      doc,
      "SAMPLE REFERENCE TEMPLATE — FOR FORMAT COMPARISON ONLY",
      "GOVERNMENT OF KARNATAKA — REVENUE DEPARTMENT (ATALJI JANASNEHI KENDRA)",
      "VAMSHAVRUKSHA / GENEALOGICAL FAMILY TREE CERTIFICATE — FORM NO. 3"
    );

    let y = 110;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("VAMSHAVRUKSHA (FAMILY TREE) CERTIFICATE", 45, y, { align: "center" });

    y += 22;
    // Certificate Statement
    doc
      .fontSize(8.5)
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

    y += 44;
    // Ancestor (Propositus) Box
    doc.rect(45, y, doc.page.width - 90, 36).fillAndStroke("#F1F5F9", "#94A3B8");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(9)
      .text("ORIGINAL KHATEDAR / DECEASED PROPOSITUS (ANCESTOR):", 55, y + 8)
      .font("Helvetica")
      .fillColor("#334155")
      .text("Late Narayana Rao (Expired on 12-08-2014) • Resident of Devanahalli", 55, y + 20);

    y += 46;
    // Genealogy Hierarchy Diagram / Table
    doc.rect(45, y, doc.page.width - 90, 150).fillAndStroke("#FFFFFF", "#64748B");
    doc.rect(45, y, doc.page.width - 90, 20).fill("#1E293B");
    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("VERIFIED LEGAL HEIRS AND FAMILY TREE SCHEDULE", 55, y + 6);

    const treeY = y + 26;
    const heirs = [
      { sl: "1", name: "Late Smt. Kamalamma", rel: "Wife of Ancestor", age: "Deceased", status: "Expired" },
      { sl: "2", name: applicant, rel: "Elder Son (Title Applicant)", age: "52 Years", status: "Living" },
      { sl: "3", name: "Suresh Rao", rel: "Younger Son", age: "47 Years", status: "Living" },
      { sl: "4", name: "Smt. Shailaja Bai", rel: "Daughter", age: "44 Years", status: "Living (Married)" },
    ];

    // Table Header
    doc
      .fillColor("#475569")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("Sl No", 55, treeY)
      .text("Full Name of Family Member", 100, treeY)
      .text("Relationship with Ancestor", 270, treeY)
      .text("Age", 430, treeY)
      .text("Status", 480, treeY);

    let rowY = treeY + 16;
    heirs.forEach((h) => {
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor("#1E293B")
        .text(h.sl, 55, rowY)
        .text(h.name, 100, rowY)
        .text(h.rel, 270, rowY)
        .text(h.age, 430, rowY)
        .text(h.status, 480, rowY);
      rowY += 20;
    });

    y += 165;
    // Official Certification Box
    doc.rect(45, y, doc.page.width - 90, 65).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("DECLARATION & REVENUE AUTHORIZATION:", 55, y + 8)
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#475569")
      .text(
        `It is certified that there are no other legal heirs to the deceased propositus except those mentioned above. ` +
        `This genealogical tree is verified for title succession and revenue registration under Section 128 of the Karnataka Land Revenue Act.`,
        55,
        y + 22,
        { width: doc.page.width - 110, lineGap: 2.5 }
      );

    this.drawSampleFooter(doc);
    doc.end();
    return doc;
  }

  /**
   * 4. Encumbrance Certificate (EC / Form 15 / Form 16)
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

    this.drawSampleHeader(
      doc,
      "SAMPLE REFERENCE TEMPLATE — FOR FORMAT COMPARISON ONLY",
      "GOVERNMENT OF KARNATAKA — DEPARTMENT OF STAMPS & REGISTRATION (KAVERI)",
      "CERTIFICATE OF ENCUMBRANCE ON PROPERTY (EC) — FORM NO. 15 / 16"
    );

    let y = 110;
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("KAVERI ONLINE ENCUMBRANCE SEARCH CERTIFICATE", 45, y, { align: "center" });

    y += 20;
    // Search Scope Header Box
    doc.rect(45, y, doc.page.width - 90, 60).fillAndStroke("#F8FAFC", "#CBD5E1");
    doc
      .fillColor("#0F2942")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("Sub-Registrar Office (SRO):", 55, y + 8)
      .font("Helvetica")
      .text(`${taluk} SRO`, 190, y + 8)
      .font("Helvetica-Bold")
      .text("Search Period:", 320, y + 8)
      .font("Helvetica")
      .text("01-04-2004 to 14-10-2026 (22 Years)", 400, y + 8);

    doc
      .font("Helvetica-Bold")
      .text("Revenue Village / Hobli:", 55, y + 24)
      .font("Helvetica")
      .text(`${village}, Kasaba Hobli`, 190, y + 24)
      .font("Helvetica-Bold")
      .text("Survey / Subdivision:", 320, y + 24)
      .font("Helvetica")
      .text(surveyNo, 430, y + 24);

    doc
      .font("Helvetica-Bold")
      .text("Application Reference No:", 55, y + 40)
      .font("Helvetica")
      .text(`EC-KA-${Date.now().toString().slice(-6)}`, 190, y + 40)
      .font("Helvetica-Bold")
      .text("Recorded Owner:", 320, y + 40)
      .font("Helvetica")
      .text(owner, 410, y + 40);

    y += 70;
    // Encumbrance Entries Table (Form 15 format)
    doc.rect(45, y, doc.page.width - 90, 150).fillAndStroke("#FFFFFF", "#64748B");
    doc.rect(45, y, doc.page.width - 90, 20).fill("#1E293B");

    doc
      .fillColor("#FFFFFF")
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("REGISTERED TRANSACTIONS / ACTS RECORDED DURING SEARCH PERIOD", 55, y + 6);

    const tableY = y + 26;
    doc
      .fillColor("#475569")
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .text("Reg Date", 55, tableY)
      .text("Nature of Deed", 115, tableY)
      .text("Executant (Vendor)", 200, tableY)
      .text("Claimant (Purchaser)", 310, tableY)
      .text("Amount (₹)", 420, tableY)
      .text("Doc Number", 480, tableY);

    // Row 1
    const r1 = tableY + 16;
    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor("#1E293B")
      .text("18-06-2008", 55, r1)
      .text("Partition Deed", 115, r1)
      .text("Late N. Rao & Family", 200, r1)
      .text(owner, 310, r1)
      .text("Partition", 420, r1)
      .text("D-4412/08", 480, r1);

    // Row 2 (Nil after that)
    const r2 = r1 + 20;
    doc
      .font("Helvetica-Bold")
      .fillColor("#059669")
      .text("NIL SUBSEQUENT ENCUMBRANCE:", 55, r2)
      .font("Helvetica")
      .fillColor("#475569")
      .text(
        "No further mortgages, sales, court attachments or adverse liens recorded on the specified property from 19-06-2008 to current date.",
        55,
        r2 + 12,
        { width: doc.page.width - 110, lineGap: 2 }
      );

    y += 165;
    // Sub-Registrar Nil Certificate
    doc.rect(45, y, doc.page.width - 90, 55).fillAndStroke("#F0FDF4", "#86EFAC");
    doc
      .fillColor("#065F46")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("NIL ENCUMBRANCE STATEMENT & CERTIFICATION (FORM NO. 16):", 55, y + 8)
      .font("Helvetica")
      .fontSize(8)
      .text(
        `I hereby certify that search has been made in the indexed records of Book 1 and registers maintained ` +
        `at this Sub-Registrar Office for the period mentioned, and the property described in the schedule is free from encumbrance ` +
        `as on the date of this certification.`,
        55,
        y + 22,
        { width: doc.page.width - 110, lineGap: 2 }
      );

    this.drawSampleFooter(doc);
    doc.end();
    return doc;
  }

  // Common Header Helper
  private drawSampleHeader(doc: PDFKit.PDFDocument, watermarkText: string, govTitle: string, docTitle: string) {
    // Watermark ribbon
    doc.rect(0, 0, doc.page.width, 18).fill("#FEF3C7");
    doc
      .fillColor("#92400E")
      .fontSize(7.5)
      .font("Helvetica-Bold")
      .text(watermarkText, 0, 5, { align: "center", width: doc.page.width });

    // Official Navy Banner
    doc.rect(0, 18, doc.page.width, 75).fill("#0F2942");

    doc
      .fillColor("#FFFFFF")
      .fontSize(13)
      .font("Helvetica-Bold")
      .text(govTitle, 45, 34, { align: "center" })
      .fontSize(9)
      .font("Helvetica")
      .fillColor("#94A3B8")
      .text("REVENUE ADMINISTRATION & CADASTRAL RECORDS DIVISION", 45, 52, { align: "center" })
      .fontSize(9)
      .font("Helvetica-Bold")
      .fillColor("#F59E0B")
      .text(docTitle, 45, 68, { align: "center" });
  }

  // Common Footer Helper
  private drawSampleFooter(doc: PDFKit.PDFDocument) {
    doc
      .fontSize(7.5)
      .font("Helvetica-Bold")
      .fillColor("#94A3B8")
      .text(
        "ACADEMIC DEMONSTRATION REFERENCE TEMPLATE • NOT A STATUTORY REVENUE CERTIFICATE",
        45,
        doc.page.height - 30,
        { align: "center", width: doc.page.width - 90 }
      );
  }
}

export const templateService = new TemplateService();
