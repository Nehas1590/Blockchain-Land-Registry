import { templateService } from "../src/services/template.service";
import { ocrService } from "../src/services/ocr.service";

async function pdfToBuffer(doc: PDFKit.PDFDocument): Promise<Buffer> {
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  return new Promise((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));
}

async function runTests() {
  console.log("=================================================================");
  console.log("  TEST SUITE: KARNATAKA LAND DOCUMENT RECOGNITION & OCR AUDIT   ");
  console.log("=================================================================\n");

  let passed = 0;
  let total = 0;

  // TEST 1: Absolute Sale Deed Template Validation
  total++;
  console.log("1. Validating Official Karnataka Absolute Sale Deed...");
  const deedDoc = templateService.generateSaleDeedTemplate({
    surveyNumber: "42/1A",
    ownerName: "Rajeshwar Rao",
    village: "Devanahalli",
    taluk: "Bengaluru North",
    district: "Bengaluru Urban",
  });
  const deedBuf = await pdfToBuffer(deedDoc);
  const deedResult = await ocrService.validateDocument(deedBuf, "application/pdf", "deed.pdf", "SALE_DEED");

  if (deedResult.status === "FORMAT_VALIDATED" && deedResult.matchScore >= 80) {
    console.log(`   [PASS] Status: ${deedResult.status} | Match Score: ${deedResult.matchScore}%`);
    console.log(`   Extracted Parameters:`, deedResult.extractedFields);
    passed++;
  } else {
    console.error(`   [FAIL] Expected FORMAT_VALIDATED, got ${deedResult.status} (Score: ${deedResult.matchScore}%)`);
  }

  // TEST 2: RTC / Pahani (Bhoomi Form 16) Validation
  total++;
  console.log("\n2. Validating Bhoomi RTC / Pahani (Form 16)...");
  const rtcDoc = templateService.generateRtcPahaniTemplate({
    surveyNumber: "42/1A",
    ownerName: "Rajeshwar Rao",
    village: "Devanahalli",
  });
  const rtcBuf = await pdfToBuffer(rtcDoc);
  const rtcResult = await ocrService.validateDocument(rtcBuf, "application/pdf", "rtc.pdf", "RTC_PAHANI");

  if (rtcResult.status === "FORMAT_VALIDATED" && rtcResult.matchScore >= 80) {
    console.log(`   [PASS] Status: ${rtcResult.status} | Match Score: ${rtcResult.matchScore}%`);
    console.log(`   Extracted Parameters:`, rtcResult.extractedFields);
    passed++;
  } else {
    console.error(`   [FAIL] Expected FORMAT_VALIDATED, got ${rtcResult.status} (Score: ${rtcResult.matchScore}%)`);
  }

  // TEST 3: Vamshavruksha (Form 3 Family Tree) Validation
  total++;
  console.log("\n3. Validating Vamshavruksha / Genealogical Family Tree (Form 3)...");
  const vamDoc = templateService.generateVamshavrukshaTemplate({
    applicantName: "Rajeshwar Rao",
    village: "Devanahalli",
    taluk: "Bengaluru North",
    district: "Bengaluru Urban",
  });
  const vamBuf = await pdfToBuffer(vamDoc);
  const vamResult = await ocrService.validateDocument(vamBuf, "application/pdf", "vam.pdf", "VAMSHAVRUKSHA");

  if (vamResult.status === "FORMAT_VALIDATED" && vamResult.matchScore >= 80) {
    console.log(`   [PASS] Status: ${vamResult.status} | Match Score: ${vamResult.matchScore}%`);
    console.log(`   Extracted Parameters:`, vamResult.extractedFields);
    passed++;
  } else {
    console.error(`   [FAIL] Expected FORMAT_VALIDATED, got ${vamResult.status} (Score: ${vamResult.matchScore}%)`);
  }

  // TEST 4: Encumbrance Certificate (EC Form 15/16) Validation
  total++;
  console.log("\n4. Validating Encumbrance Certificate (Form 15/16)...");
  const ecDoc = templateService.generateEncumbranceCertificateTemplate({
    surveyNumber: "42/1A",
    ownerName: "Rajeshwar Rao",
    village: "Devanahalli",
  });
  const ecBuf = await pdfToBuffer(ecDoc);
  const ecResult = await ocrService.validateDocument(ecBuf, "application/pdf", "ec.pdf", "ENCUMBRANCE_CERT");

  if (ecResult.isValidFormat && ecResult.matchScore >= 75) {
    console.log(`   [PASS] Status: ${ecResult.status} | Match Score: ${ecResult.matchScore}%`);
    console.log(`   Extracted Parameters:`, ecResult.extractedFields);
    passed++;
  } else {
    console.error(`   [FAIL] Expected Valid EC format, got ${ecResult.status} (Score: ${ecResult.matchScore}%)`);
  }

  // TEST 5: Document Type Mismatch Detection & Rejection
  total++;
  console.log("\n5. Testing Document Type Mismatch (Uploading RTC while claiming Sale Deed)...");
  const mismatchResult = await ocrService.validateDocument(rtcBuf, "application/pdf", "rtc.pdf", "SALE_DEED");

  if (mismatchResult.status === "FORMAT_MISMATCH_REJECTED") {
    console.log(`   [PASS] Successfully rejected type mismatch!`);
    console.log(`   Rejection Reason: ${mismatchResult.rejectionReason}`);
    passed++;
  } else {
    console.error(`   [FAIL] Expected FORMAT_MISMATCH_REJECTED, got ${mismatchResult.status}`);
  }

  // TEST 6: Unrelated Document Rejection (Resume / CV)
  total++;
  console.log("\n6. Testing Unrelated Non-Land Document Rejection (Software Engineer Resume)...");
  const resumeText = "Curriculum Vitae John Doe Education B.Tech in CS Work Experience Software Engineer React Node.js Python GitHub Technical Skills";
  const resumeBuf = Buffer.from(resumeText, "utf8");
  const resumeResult = await ocrService.validateDocument(resumeBuf, "text/plain", "resume.txt", "SALE_DEED");

  if (resumeResult.status === "REJECTED_UNRELATED") {
    console.log(`   [PASS] Successfully rejected unrelated document!`);
    console.log(`   Rejection Reason: ${resumeResult.rejectionReason}`);
    passed++;
  } else {
    console.error(`   [FAIL] Expected REJECTED_UNRELATED, got ${resumeResult.status}`);
  }

  // TEST 7: Incomplete Document Detection (Flags Manual Verification Required)
  total++;
  console.log("\n7. Testing Incomplete Document (Deed with missing boundaries & price)...");
  const incompleteText = "ABSOLUTE SALE DEED executed on 14th Oct 2026. VENDOR: Sri Rajeshwar Rao. VENDEE: Sri Arjun Venkatesh. WHEREAS the Vendor conveys property. SCHEDULE: Karnataka, Bengaluru Urban, Survey No. 42/1A.";
  const incompleteBuf = Buffer.from(incompleteText, "utf8");
  const incompleteResult = await ocrService.validateDocument(incompleteBuf, "text/plain", "incomplete-deed.txt", "SALE_DEED");

  if (incompleteResult.status === "MANUAL_VERIFICATION_REQUIRED" && incompleteResult.missingFields.length > 0) {
    console.log(`   [PASS] Successfully flagged Manual Verification Required!`);
    console.log(`   Missing Fields Flagged:`, incompleteResult.missingFields);
    passed++;
  } else {
    console.error(`   [FAIL] Expected MANUAL_VERIFICATION_REQUIRED, got ${incompleteResult.status}`);
  }

  console.log("\n=================================================================");
  console.log(`  RESULT: ${passed}/${total} TESTS PASSED`);
  console.log("=================================================================");

  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
