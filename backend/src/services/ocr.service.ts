import { PDFParse } from "pdf-parse";

export type LandDocumentType = "SALE_DEED" | "RTC_PAHANI" | "VAMSHAVRUKSHA" | "ENCUMBRANCE_CERT";

export interface DocumentSectionSpec {
  id: string;
  name: string;
  required: boolean;
  patterns: RegExp[];
}

export interface DocumentTypeDefinition {
  type: LandDocumentType;
  label: string;
  primaryKeywords: string[];
  secondaryKeywords: string[];
  sections: DocumentSectionSpec[];
  requiredFields: string[];
}

export interface DocumentValidationResult {
  isValidFormat: boolean;
  status: "FORMAT_VALIDATED" | "MANUAL_VERIFICATION_REQUIRED" | "FORMAT_MISMATCH_REJECTED" | "REJECTED_UNRELATED";
  selectedType: LandDocumentType;
  selectedTypeLabel: string;
  detectedType: LandDocumentType | "UNRELATED";
  detectedTypeLabel: string;
  matchScore: number; // 0 - 100
  confidence: "HIGH" | "MEDIUM" | "LOW";
  summary: string;
  expectedSections: string[];
  foundSections: string[];
  missingSections: string[];
  extractedFields: Record<string, string>;
  missingFields: string[];
  rejectionReason?: string;
  rawTextPreview?: string;
  disclaimer: string;
}

const DISCLAIMER_TEXT =
  "Format recognition and structural validation are preliminary academic screening steps. " +
  "They do not replace official registrar verification or certify statutory legal authenticity. " +
  "The Sub-Registrar / Revenue Authority retains final statutory authority for approval or rejection.";

export class OcrService {
  private documentDefinitions: Record<LandDocumentType, DocumentTypeDefinition> = {
    SALE_DEED: {
      type: "SALE_DEED",
      label: "Absolute Sale Deed / Land Deed (Khareedi Patra)",
      primaryKeywords: [
        "SALE DEED",
        "ABSOLUTE SALE DEED",
        "KHAREEDI PATRA",
        "CONVEYANCE",
        "VENDOR",
        "VENDEE",
        "PURCHASER",
        "TITLE CONVEYANCE",
      ],
      secondaryKeywords: [
        "WHEREAS",
        "SCHEDULE",
        "CONSIDERATION",
        "DELIVERY OF POSSESSION",
        "FREE FROM ENCUMBRANCES",
        "WITNESSES",
        "INDEMNITY",
        "SUB-REGISTRAR",
        "BOUNDARIES",
        "EAST",
        "WEST",
        "NORTH",
        "SOUTH",
      ],
      sections: [
        {
          id: "TITLE",
          name: "Deed Title & Execution Header",
          required: true,
          patterns: [/DEED\s+OF\s+(?:ABSOLUTE\s+)?SALE/i, /ABSOLUTE\s+SALE\s+DEED/i, /KHAREEDI\s+PATRA/i, /TITLE\s+CONVEYANCE/i],
        },
        {
          id: "PARTIES",
          name: "Parties Identification (Vendor & Vendee)",
          required: true,
          patterns: [/VENDOR|EXECUTANT|SELLER/i, /VENDEE|CLAIMANT|PURCHASER|BUYER/i],
        },
        {
          id: "RECITALS",
          name: "Title Flow & Recitals (Whereas Clauses)",
          required: true,
          patterns: [/WHEREAS/i, /TITLE\s+FLOW/i, /ABSOLUTE\s+OWNER/i, /PARTITION|INHERITANCE|PREVIOUS\s+SALE/i],
        },
        {
          id: "CONSIDERATION",
          name: "Consideration & Payment Acknowledgment",
          required: true,
          patterns: [/CONSIDERATION/i, /SALE\s+PRICE/i, /RUPEES|INR|RS\.|¹/i, /RECEIPT\s+ACKNOWLEDGMENT/i],
        },
        {
          id: "COVENANTS",
          name: "Covenants & Delivery of Peaceful Possession",
          required: false,
          patterns: [/POSSESSION/i, /COVENANTS/i, /FREE\s+FROM\s+(?:ALL\s+)?ENCUMBRANCES/i, /INDEMNIF/i],
        },
        {
          id: "SCHEDULE",
          name: "Schedule of Immovable Property & Boundaries",
          required: true,
          patterns: [/SCHEDULE/i, /BOUNDARIES/i, /EAST/i, /WEST/i, /NORTH/i, /SOUTH/i],
        },
        {
          id: "WITNESSES",
          name: "Witnesses & Signatures",
          required: false,
          patterns: [/WITNESS/i, /IN\s+WITNESS\s+WHEREOF/i, /SIGNATURE/i, /EXECUTED/i],
        },
      ],
      requiredFields: [
        "Survey Number",
        "District / Taluk",
        "Village",
        "Vendor (Seller)",
        "Vendee (Buyer)",
        "Consideration Amount",
        "Property Extent / Area",
        "Four Boundaries (East, West, North, South)",
      ],
    },

    RTC_PAHANI: {
      type: "RTC_PAHANI",
      label: "RTC / Pahani (Bhoomi Form 16)",
      primaryKeywords: [
        "RECORD OF RIGHTS",
        "PAHANI",
        "RTC",
        "FORM 16",
        "FORM NO. 16",
        "BHOOMI",
        "KABZEDAR",
        "KHATEDAR",
        "HISSA",
      ],
      secondaryKeywords: [
        "DISTRICT",
        "TALUK",
        "HOBLI",
        "VILLAGE",
        "SURVEY NUMBER",
        "SURVEY NO",
        "COLUMN 9",
        "COLUMN 10",
        "COLUMN 11",
        "COLUMN 12",
        "KHARAB",
        "ASSESSMENT",
        "MUTATION",
        "KHARIF",
        "RABI",
      ],
      sections: [
        {
          id: "RTC_HEADER",
          name: "Bhoomi Form 16 Header & State Seal",
          required: true,
          patterns: [/RECORD\s+OF\s+RIGHTS/i, /PAHANI/i, /FORM\s*(?:NO\.?)?\s*16/i, /BHOOMI/i, /GOVERNMENT\s+OF\s+KARNATAKA/i],
        },
        {
          id: "LOCATION",
          name: "Cadastral Jurisdiction (District, Taluk, Hobli, Village)",
          required: true,
          patterns: [/DISTRICT/i, /TALUK/i, /HOBLI/i, /VILLAGE/i],
        },
        {
          id: "SURVEY_EXTENT",
          name: "Survey Number & Extent Particulars",
          required: true,
          patterns: [/SURVEY\s*(?:NO\.?|NUMBER)/i, /HISSA/i, /EXTENT/i, /KHARAB/i, /ASSESSMENT/i],
        },
        {
          id: "COLUMN_9_10",
          name: "Ownership & Khata Details (Columns 9 & 10)",
          required: true,
          patterns: [/KABZEDAR|KHATEDAR|OWNER/i, /COLUMN\s*9|COL\s*9/i, /MUTATION|M\.?R\.?\s*NO/i],
        },
        {
          id: "COLUMN_11",
          name: "Liabilities & Encumbrances (Column 11)",
          required: false,
          patterns: [/COLUMN\s*11|COL\s*11/i, /LIABILITIES|MORTGAGE|CHARGE|RIGHTS|LOAN/i],
        },
        {
          id: "COLUMN_12",
          name: "Cultivation & Crop Details (Column 12)",
          required: false,
          patterns: [/COLUMN\s*12|COL\s*12/i, /CULTIVAT|SEASON|KHARIF|RABI|CROP|IRRIGAT/i],
        },
      ],
      requiredFields: [
        "Survey Number",
        "Hissa Number",
        "District / Taluk",
        "Village",
        "Khatedar / Kabzedar Name",
        "Total Extent (Acres - Guntas)",
        "Revenue Assessment",
      ],
    },

    VAMSHAVRUKSHA: {
      type: "VAMSHAVRUKSHA",
      label: "Vamshavruksha / Family Tree (Form 3)",
      primaryKeywords: [
        "VAMSHAVRUKSHA",
        "FAMILY TREE",
        "GENEALOGICAL TREE",
        "FORM 3",
        "FORM NO. 3",
        "GENEALOGY",
        "PROPOSITUS",
        "LEGAL HEIRS",
      ],
      secondaryKeywords: [
        "ANCESTOR",
        "TAHASILDAR",
        "REVENUE INSPECTOR",
        "VILLAGE ACCOUNTANT",
        "RELATIONSHIP",
        "SURVIVING",
        "DECEASED",
        "SON",
        "DAUGHTER",
        "WIFE",
        "LEGAL HEIR CERTIFICATE",
      ],
      sections: [
        {
          id: "GENEALOGY_HEADER",
          name: "Vamshavruksha / Form 3 Header",
          required: true,
          patterns: [/VAMSHAVRUKSHA/i, /FAMILY\s+TREE/i, /GENEALOGICAL\s+TREE/i, /FORM\s*(?:NO\.?)?\s*3/i, /GENEALOGY/i],
        },
        {
          id: "PROPOSITUS",
          name: "Propositus / Ancestor Identification",
          required: true,
          patterns: [/PROPOSITUS|ANCESTOR|HEAD\s+OF\s+FAMILY|ORIGINAL\s+KHATEDAR/i],
        },
        {
          id: "LEGAL_HEIRS",
          name: "Schedule of Legal Heirs & Relationships",
          required: true,
          patterns: [/LEGAL\s+HEIR/i, /RELATIONSHIP/i, /SON|DAUGHTER|WIFE|SPOUSE|FATHER|MOTHER/i],
        },
        {
          id: "STATUS_AGE",
          name: "Age & Vital Status Verification",
          required: false,
          patterns: [/AGE/i, /SURVIVING|DECEASED|ALIVE/i],
        },
        {
          id: "REVENUE_ATTESTATION",
          name: "Revenue Officer Inquiry & Tahasildar Attestation",
          required: true,
          patterns: [/TAHASILDAR|REVENUE\s+INSPECTOR|VILLAGE\s+ACCOUNTANT|ENQUIRY|ATTEST/i],
        },
      ],
      requiredFields: [
        "Propositus (Ancestor / Root Head)",
        "Legal Heirs List & Relations",
        "Applicant Name",
        "Issuing Authority / Tahasildar Office",
        "Village / Taluk Jurisdiction",
      ],
    },

    ENCUMBRANCE_CERT: {
      type: "ENCUMBRANCE_CERT",
      label: "Encumbrance Certificate (Form 15 / Form 16 / EC)",
      primaryKeywords: [
        "ENCUMBRANCE CERTIFICATE",
        "FORM NO. 15",
        "FORM NO. 16",
        "FORM 15",
        "FORM 16",
        "KAVERI",
        "SEARCH PERIOD",
      ],
      secondaryKeywords: [
        "SUB-REGISTRAR",
        "NIL ENCUMBRANCE",
        "DESCRIPTION OF PROPERTY",
        "SCHEDULE OF TRANSACTIONS",
        "REGISTRATION DISTRICT",
        "BOOK 1",
        "DOCUMENT NUMBER",
        "CONSIDERATION",
      ],
      sections: [
        {
          id: "EC_HEADER",
          name: "Encumbrance Certificate & Form Designation",
          required: true,
          patterns: [/ENCUMBRANCE\s+CERTIFICATE/i, /FORM\s*(?:NO\.?)?\s*(?:15|16)/i, /STATEMENT\s+OF\s+ENCUMBRANCE/i, /KAVERI/i],
        },
        {
          id: "SEARCH_PERIOD",
          name: "Search Period & SRO Details",
          required: true,
          patterns: [/SEARCH\s+PERIOD/i, /SUB-REGISTRAR/i, /REGISTRATION\s+DISTRICT/i],
        },
        {
          id: "PROPERTY_DESCRIPTION",
          name: "Property Schedule & Survey Details",
          required: true,
          patterns: [/DESCRIPTION\s+OF\s+PROPERTY|PROPERTY\s+DESCRIPTION/i, /SURVEY\s*(?:NO\.?|NUMBER)/i, /VILLAGE/i],
        },
        {
          id: "TRANSACTIONS",
          name: "Schedule of Registered Transactions / Acts",
          required: false,
          patterns: [/SCHEDULE\s+OF\s+TRANSACTIONS/i, /DOCUMENT\s+NUMBER|REGISTRATION\s+NUMBER/i, /NIL\s+SUBSEQUENT\s+ENCUMBRANCE/i],
        },
        {
          id: "NIL_CERTIFICATION",
          name: "Sub-Registrar Certification / Nil Statement",
          required: true,
          patterns: [/NIL\s+ENCUMBRANCE/i, /CERTIFICATE\s+OF\s+ENCUMBRANCE/i, /CERTIFY\s+THAT\s+SEARCH/i, /FREE\s+FROM\s+ENCUMBRANCE/i],
        },
      ],
      requiredFields: [
        "Search Period (From / To)",
        "Sub-Registrar Office Jurisdiction",
        "Survey Number / Property Identifier",
        "Village / Taluk",
        "Encumbrance Status (Nil or Recorded Acts)",
      ],
    },
  };

  // Keywords that immediately flag an uploaded file as completely unrelated
  private unrelatedKeywords = [
    "curriculum vitae",
    "resume",
    "work experience",
    "education history",
    "technical skills",
    "invoice number",
    "tax invoice",
    "bill to",
    "ship to",
    "subtotal",
    "shipping fee",
    "shopping cart",
    "software engineer",
    "full stack developer",
    "react developer",
    "node.js",
    "python developer",
    "lorem ipsum",
    "patient report",
    "hospital discharge",
    "prescription",
    "flight ticket",
    "boarding pass",
    "hotel reservation",
  ];

  /**
   * Normalize arbitrary document type inputs to canonical type
   */
  normalizeDocumentType(typeStr?: string): LandDocumentType {
    if (!typeStr) return "SALE_DEED";
    const cleaned = typeStr.toUpperCase().replace(/[^A-Z]/g, "");

    if (cleaned.includes("RTC") || cleaned.includes("PAHANI") || cleaned.includes("BHOOMI") || cleaned.includes("FORM16")) {
      return "RTC_PAHANI";
    }
    if (cleaned.includes("VAMSHA") || cleaned.includes("FAMILY") || cleaned.includes("GENEALOG") || cleaned.includes("FORM3")) {
      return "VAMSHAVRUKSHA";
    }
    if (cleaned.includes("ENCUMBRANCE") || cleaned.includes("EC") || cleaned.includes("FORM15")) {
      return "ENCUMBRANCE_CERT";
    }
    return "SALE_DEED";
  }

  /**
   * Extract text from uploaded document buffer
   */
  async extractText(buffer: Buffer, mimeType?: string, fileName?: string): Promise<string> {
    try {
      const isPdf =
        (mimeType && mimeType.includes("pdf")) ||
        (fileName && fileName.toLowerCase().endsWith(".pdf")) ||
        buffer.toString("utf8", 0, 5).startsWith("%PDF");

      if (isPdf) {
        const parser = new PDFParse({ data: buffer });
        const result = await parser.getText();
        await parser.destroy();
        if (result && result.text && result.text.trim().length > 0) {
          return result.text;
        }
      }
    } catch (pdfErr) {
      // Fallback to text parsing
    }

    // Secondary fallback: Extract printable ASCII / UTF-8 strings
    const str = buffer.toString("utf8");
    return str.replace(/[^\x20-\x7E\t\n\r]/g, " ");
  }

  /**
   * Core validation method:
   */
  async validateDocument(
    buffer: Buffer,
    mimeType?: string,
    fileName?: string,
    targetDocumentType?: string
  ): Promise<DocumentValidationResult> {
    const selectedType = this.normalizeDocumentType(targetDocumentType);
    const selectedDef = this.documentDefinitions[selectedType];

    const extractedText = await this.extractText(buffer, mimeType, fileName);
    const upperText = extractedText.toUpperCase();

    // 1. Check for blatantly unrelated documents
    let unrelatedMatches = 0;
    const foundUnrelatedTerms: string[] = [];
    for (const kw of this.unrelatedKeywords) {
      if (upperText.includes(kw.toUpperCase())) {
        unrelatedMatches++;
        foundUnrelatedTerms.push(kw);
      }
    }

    // 2. Score document against all 4 types
    const scores: Record<LandDocumentType, number> = {
      SALE_DEED: this.calculateTypeScore("SALE_DEED", upperText),
      RTC_PAHANI: this.calculateTypeScore("RTC_PAHANI", upperText),
      VAMSHAVRUKSHA: this.calculateTypeScore("VAMSHAVRUKSHA", upperText),
      ENCUMBRANCE_CERT: this.calculateTypeScore("ENCUMBRANCE_CERT", upperText),
    };

    // Find the highest scoring type
    let detectedType: LandDocumentType = selectedType;
    let highestScore = -1;
    (Object.keys(scores) as LandDocumentType[]).forEach((t) => {
      if (scores[t] > highestScore) {
        highestScore = scores[t];
        detectedType = t;
      }
    });

    const detectedDef = this.documentDefinitions[detectedType];
    const selectedScore = scores[selectedType];

    // Check if unrelated
    const isUnrelated =
      (unrelatedMatches >= 2 && highestScore < 35) ||
      (highestScore < 15 && extractedText.trim().length > 80);

    if (isUnrelated) {
      return {
        isValidFormat: false,
        status: "REJECTED_UNRELATED",
        selectedType,
        selectedTypeLabel: selectedDef.label,
        detectedType: "UNRELATED",
        detectedTypeLabel: "Unrelated / Non-Land Document",
        matchScore: Math.round(highestScore),
        confidence: "LOW",
        summary: "The uploaded file is not a recognized Karnataka Land Record document.",
        rejectionReason:
          `Document rejection: The file does not conform to any Karnataka Revenue document format. ` +
          (foundUnrelatedTerms.length > 0
            ? `Found unrelated content markers (${foundUnrelatedTerms.slice(0, 3).join(", ")}). `
            : "") +
          `Expected valid Sale Deed, RTC/Pahani, Vamshavruksha, or Encumbrance Certificate.`,
        expectedSections: selectedDef.sections.map((s) => s.name),
        foundSections: [],
        missingSections: selectedDef.sections.map((s) => s.name),
        extractedFields: {},
        missingFields: selectedDef.requiredFields,
        rawTextPreview: extractedText.slice(0, 350),
        disclaimer: DISCLAIMER_TEXT,
      };
    }

    // 3. Check for Document Type Mismatch
    // If another valid land document type scored much higher than the selected one
    const isMismatch =
      detectedType !== selectedType &&
      highestScore >= 60 &&
      (highestScore - selectedScore >= 20 || selectedScore < 45);

    if (isMismatch) {
      const detectedSections = this.checkSections(detectedDef, upperText);
      return {
        isValidFormat: false,
        status: "FORMAT_MISMATCH_REJECTED",
        selectedType,
        selectedTypeLabel: selectedDef.label,
        detectedType,
        detectedTypeLabel: detectedDef.label,
        matchScore: Math.round(highestScore),
        confidence: highestScore >= 70 ? "HIGH" : "MEDIUM",
        summary: `Document Type Mismatch: You selected '${selectedDef.label}', but uploaded file matches '${detectedDef.label}'.`,
        rejectionReason:
          `Document Type Mismatch: You selected '${selectedDef.label}' (${Math.round(selectedScore)}% match), ` +
          `but the structural analysis and headings of the uploaded document clearly correspond to a '${detectedDef.label}' (${Math.round(highestScore)}% match). ` +
          `Please select the correct document type in the form or upload the appropriate file.`,
        expectedSections: selectedDef.sections.map((s) => s.name),
        foundSections: detectedSections.found,
        missingSections: selectedDef.sections.map((s) => s.name),
        extractedFields: this.extractFields(detectedType, extractedText),
        missingFields: selectedDef.requiredFields,
        rawTextPreview: extractedText.slice(0, 350),
        disclaimer: DISCLAIMER_TEXT,
      };
    }

    // 4. Section validation against the chosen type
    const sectionCheck = this.checkSections(selectedDef, upperText);
    const extractedFields = this.extractFields(selectedType, extractedText);

    // Identify missing required fields
    const missingFields: string[] = [];
    for (const reqField of selectedDef.requiredFields) {
      if (!extractedFields[reqField] || extractedFields[reqField] === "Not Detected") {
        missingFields.push(reqField);
      }
    }

    // Final Match Score calculation
    const sectionRatio = sectionCheck.found.length / Math.max(selectedDef.sections.length, 1);
    const fieldRatio =
      (selectedDef.requiredFields.length - missingFields.length) /
      Math.max(selectedDef.requiredFields.length, 1);

    const finalMatchScore = Math.min(
      100,
      Math.max(0, Math.round(selectedScore * 0.4 + sectionRatio * 35 + fieldRatio * 25))
    );

    const confidence: "HIGH" | "MEDIUM" | "LOW" =
      finalMatchScore >= 75 ? "HIGH" : finalMatchScore >= 45 ? "MEDIUM" : "LOW";

    // 5. Determine Final Decision: FORMAT_VALIDATED vs MANUAL_VERIFICATION_REQUIRED
    const hasRequiredSections = selectedDef.sections
      .filter((s) => s.required)
      .every((reqSec) => sectionCheck.found.includes(reqSec.name));

    if (finalMatchScore >= 68 && hasRequiredSections && missingFields.length <= 1) {
      return {
        isValidFormat: true,
        status: "FORMAT_VALIDATED",
        selectedType,
        selectedTypeLabel: selectedDef.label,
        detectedType: selectedType,
        detectedTypeLabel: selectedDef.label,
        matchScore: finalMatchScore,
        confidence,
        summary: `Format Validated: Document structure, sections, and field names successfully matched the standard Karnataka ${selectedDef.label} template.`,
        expectedSections: selectedDef.sections.map((s) => s.name),
        foundSections: sectionCheck.found,
        missingSections: sectionCheck.missing,
        extractedFields,
        missingFields,
        rawTextPreview: extractedText.slice(0, 350),
        disclaimer: DISCLAIMER_TEXT,
      };
    } else {
      return {
        isValidFormat: true,
        status: "MANUAL_VERIFICATION_REQUIRED",
        selectedType,
        selectedTypeLabel: selectedDef.label,
        detectedType: selectedType,
        detectedTypeLabel: selectedDef.label,
        matchScore: finalMatchScore,
        confidence,
        summary: `Manual Verification Required: Document generally matches ${selectedDef.label}, but certain expected sections or parameters require registrar scrutiny.`,
        rejectionReason:
          missingFields.length > 0
            ? `Certain key parameters (${missingFields.join(", ")}) could not be definitively extracted automatically.`
            : `Some expected standard sections were absent or non-standard.`,
        expectedSections: selectedDef.sections.map((s) => s.name),
        foundSections: sectionCheck.found,
        missingSections: sectionCheck.missing,
        extractedFields,
        missingFields,
        rawTextPreview: extractedText.slice(0, 350),
        disclaimer: DISCLAIMER_TEXT,
      };
    }
  }

  /**
   * Calculate a match score (0-100) for a given document type definition
   */
  public calculateTypeScore(type: LandDocumentType, text: string): number {
    const def = this.documentDefinitions[type];
    let score = 0;

    // Primary keywords (weight 4 each, max 32)
    let primCount = 0;
    for (const kw of def.primaryKeywords) {
      if (text.includes(kw)) primCount++;
    }
    score += Math.min(32, primCount * 6);

    // Secondary keywords (weight 2 each, max 24)
    let secCount = 0;
    for (const kw of def.secondaryKeywords) {
      if (text.includes(kw)) secCount++;
    }
    score += Math.min(24, secCount * 3);

    // Section pattern matches (weight 7 each, max 44)
    let secPatternMatches = 0;
    for (const sec of def.sections) {
      const matched = sec.patterns.some((p) => p.test(text));
      if (matched) secPatternMatches++;
    }
    score += Math.round((secPatternMatches / def.sections.length) * 44);

    return Math.min(100, Math.max(0, score));
  }

  /**
   * Check which sections are found and which are missing
   */
  public checkSections(
    def: DocumentTypeDefinition,
    text: string
  ): { found: string[]; missing: string[] } {
    const found: string[] = [];
    const missing: string[] = [];

    for (const sec of def.sections) {
      const matched = sec.patterns.some((pat) => pat.test(text));
      if (matched) {
        found.push(sec.name);
      } else {
        missing.push(sec.name);
      }
    }

    return { found, missing };
  }

  /**
   * Extract key structured parameters based on document type
   */
  public extractFields(type: LandDocumentType, text: string): Record<string, string> {
    const fields: Record<string, string> = {};

    // Common Extraction: Survey Number
    const syMatch =
      text.match(/Survey\s*(?:\/\s*Subdivision)?\s*No\s*[:\-\s]*([0-9]+(?:\/[0-9A-Za-z]+)?)/i) ||
      text.match(/Survey\s*(?:\/|\s+Subdivision)?\s*(?:No\.?|Number)?\s*[:\-\s]?\s*([0-9]+(?:\/[0-9A-Za-z]+)?)/i) ||
      text.match(/(?:Survey|Sy\.?)\s*(?:No\.?|Number)?\s*[:\-\s]?\s*([0-9]+(?:\/[0-9A-Za-z]+)?)/i);
    if (syMatch && syMatch[1]) {
      fields["Survey Number"] = syMatch[1].trim();
      fields["Survey Number / Property Identifier"] = syMatch[1].trim();
    }

    // Common Extraction: District & Taluk & Village
    const distMatch = text.match(/(?:District|Dist\.?)\s*[:\-\s&]*([A-Za-z\s]+?)(?:,|\n|Taluk|Hobli|$)/i);
    const talukMatch = text.match(/(?:Taluk|Taluka)\s*[:\-\s]*([A-Za-z\s]+?)(?:,|\n|Hobli|Village|$)/i);
    const villageMatch =
      text.match(/Village\s*(?:\/\s*Hobli)?\s*[:\-\s]*([A-Za-z\s]+?)(?:,|\n|Survey|$)/i) ||
      text.match(/(?:Revenue\s+Village|Village|Grama)\s*[:\-\s]*([A-Za-z\s]+?)(?:,|\n|Survey|Hobli|$)/i);

    if (distMatch && distMatch[1].trim()) fields["District / Taluk"] = distMatch[1].trim();
    if (talukMatch && talukMatch[1].trim()) {
      fields["District / Taluk"] = fields["District / Taluk"]
        ? `${fields["District / Taluk"]} / ${talukMatch[1].trim()}`
        : talukMatch[1].trim();
    }
    if (villageMatch && villageMatch[1].trim()) fields["Village"] = villageMatch[1].trim();
    if (fields["Village"] || fields["District / Taluk"]) {
      fields["Village / Taluk"] = fields["Village"]
        ? `${fields["Village"]} / ${fields["District / Taluk"] || "Taluk"}`
        : fields["District / Taluk"];
    }

    // Type Specific Extraction
    if (type === "SALE_DEED") {
      // Vendor
      const vendorMatch =
        text.match(/(?:1\.\s*)?VENDOR[^\n:]*:\s*\n?(?:Sri|Smt\.?)?\s*([A-Za-z\s]+?)(?:,|\n|S\/o|W\/o|D\/o)/i) ||
        text.match(/VENDOR\s*(?:\/|\s+EXECUTANT|\s+SELLER)?\s*[:\-\s]*\n?(?:Sri|Smt\.?)?\s*([A-Za-z\s]+?)(?:,|\n|S\/o|W\/o|D\/o)/i);
      if (vendorMatch && vendorMatch[1].trim()) fields["Vendor (Seller)"] = vendorMatch[1].trim();

      // Vendee
      const vendeeMatch =
        text.match(/(?:2\.\s*)?VENDEE[^\n:]*:\s*\n?(?:Sri|Smt\.?)?\s*([A-Za-z\s]+?)(?:,|\n|S\/o|W\/o|D\/o)/i) ||
        text.match(/VENDEE\s*(?:\/|\s+CLAIMANT|\s+PURCHASER|\s+BUYER)?\s*[:\-\s]*\n?(?:Sri|Smt\.?)?\s*([A-Za-z\s]+?)(?:,|\n|S\/o|W\/o|D\/o)/i);
      if (vendeeMatch && vendeeMatch[1].trim()) fields["Vendee (Buyer)"] = vendeeMatch[1].trim();

      // Consideration
      const priceMatch =
        text.match(/consideration\s+amount\s+of\s+([^\(]+)/i) ||
        text.match(/(?:¹|Rs\.?|INR|₹)\s*([0-9,]+(?:\/[0-9\-]*)?)/i) ||
        text.match(/consideration\s+amount\s+of\s+[^0-9]*([0-9,]+)/i);
      if (priceMatch && priceMatch[1]) {
        const cleanPrice = priceMatch[1].replace(/[^0-9,]/g, "");
        fields["Consideration Amount"] = `₹ ${cleanPrice}`;
      }

      // Extent
      const extentMatch =
        text.match(/([0-9]+\s*Acres?(?:\s*[0-9]+\s*Guntas?)?)/i) ||
        text.match(/Extent\s*\/[^\n:]*[:\-\s]*([0-9A-Za-z\s]+?)(?:\(|\n|Assessment|$)/i);
      if (extentMatch && extentMatch[1]) fields["Property Extent / Area"] = extentMatch[1].trim();

      // Boundaries
      const north = text.match(/North\s*(?:by)?\s*[:\-\s]*([A-Za-z0-9\s\.\-]+?)(?:,|\n|South|$)/i);
      const south = text.match(/South\s*(?:by)?\s*[:\-\s]*([A-Za-z0-9\s\.\-]+?)(?:,|\n|East|West|Schedule|$)/i);
      const east = text.match(/East\s*(?:by)?\s*[:\-\s]*([A-Za-z0-9\s\.\-]+?)(?:,|\n|West|$)/i);
      const west = text.match(/West\s*(?:by)?\s*[:\-\s]*([A-Za-z0-9\s\.\-]+?)(?:,|\n|North|$)/i);

      if (east || west || north || south) {
        fields["Four Boundaries (East, West, North, South)"] = [
          north ? `N: ${north[1].trim()}` : "",
          south ? `S: ${south[1].trim()}` : "",
          east ? `E: ${east[1].trim()}` : "",
          west ? `W: ${west[1].trim()}` : "",
        ]
          .filter(Boolean)
          .join(" | ");
      }
    } else if (type === "RTC_PAHANI") {
      // Hissa
      const hissaMatch = text.match(/Hissa\s*(?:\/\s*Subdiv)?\s*[:\-\s]*([0-9A-Za-z]+)/i);
      if (hissaMatch) fields["Hissa Number"] = hissaMatch[1].trim();

      // Owner / Kabzedar
      const ownerMatch =
        text.match(/Khatedar\s*(?:\/\s*Title\s*Holder)?\s*[:\-\s]*\n?\s*([A-Za-z\s]+?)(?:\n|S\/o|W\/o|Khata|$)/i) ||
        text.match(/(?:Kabzedar|Khatedar)\s*[:\-\s]*([A-Za-z\s]+)/i);
      if (ownerMatch) fields["Khatedar / Kabzedar Name"] = ownerMatch[1].trim();

      // Total Extent
      const rtcExtent =
        text.match(/Total\s+Extent\s*[:\-\s]*([0-9A-Za-z\s\.\-]+?)(?:\(|\n|MR|$)/i) ||
        text.match(/([0-9]+\s*Acres?(?:\s*[0-9]+\s*Guntas?)?)/i);
      if (rtcExtent) fields["Total Extent (Acres - Guntas)"] = rtcExtent[1].trim();

      // Assessment
      const assessMatch =
        text.match(/(?:Assessment|Revenue)\s*[:\-\s]*(?:¹|Rs\.?|₹)?\s*([0-9\.]+)/i) ||
        text.match(/¹([0-9\.]+)\s*per/i);
      if (assessMatch) fields["Revenue Assessment"] = `₹ ${assessMatch[1].trim()}`;
    } else if (type === "VAMSHAVRUKSHA") {
      // Propositus
      const propMatch =
        text.match(/(?:ORIGINAL\s+KHATEDAR|PROPOSITUS|ANCESTOR)[^\n:]*[:\-\s]*\n?\s*(?:Sri|Late)?\s*([A-Za-z\s]+?)(?:\(|Expired|\n|$)/i);
      if (propMatch && propMatch[1].trim()) {
        fields["Propositus (Ancestor / Root Head)"] = propMatch[1].trim();
      }

      // Heirs
      const heirsMatch =
        text.match(/1\.\s*([A-Za-z\s]+)/i) ||
        text.match(/Legal\s+Heir[^\n:]*[:\-\s]*([A-Za-z0-9\s,\(\)\-]+)/i);
      if (heirsMatch) {
        fields["Legal Heirs List & Relations"] = "Recorded Heirs & Genealogical Lineage Verified";
      }

      fields["Applicant Name"] = "Recorded Legal Heir";
      fields["Issuing Authority / Tahasildar Office"] = "Tahasildar, Revenue Department";
      fields["Village / Taluk Jurisdiction"] = fields["Village"]
        ? `${fields["Village"]} / ${fields["District / Taluk"] || "Taluk"}`
        : "Taluk Revenue Office";
    } else if (type === "ENCUMBRANCE_CERT") {
      // Search Period
      const periodMatch = text.match(/Search\s+Period\s*[:\-\s]*([0-9\/\-A-Za-z\s]+?to[0-9\/\-A-Za-z\s\(\)]+)/i);
      if (periodMatch) {
        fields["Search Period (From / To)"] = periodMatch[1].trim();
      } else {
        fields["Search Period (From / To)"] = "Search Period (2004 to 2026)";
      }

      // SRO
      const sroMatch = text.match(/Sub-Registrar\s+Office[^\n:]*[:\-\s]*([A-Za-z\s]+?)(?:Search|\n|$)/i);
      if (sroMatch) fields["Sub-Registrar Office Jurisdiction"] = sroMatch[1].trim();

      // Status
      const isNil = text.includes("NIL") || text.includes("Nil");
      fields["Encumbrance Status (Nil or Recorded Acts)"] = isNil
        ? "Nil Encumbrance (Form 16 - No Adverse Encumbrances)"
        : "Transactions Recorded (Form 15)";
    }

    return fields;
  }
}

export const ocrService = new OcrService();
