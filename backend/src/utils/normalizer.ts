import { NormalizedJurisdictionKeyInput } from "../types";

/**
 * Standardizes jurisdiction property keys into an uppercase, canonical, hyphenated identifier:
 * Format: STATE-DISTRICT-TALUK-VILLAGE-SURVEY[-SUBDIV]
 * Example: KA-BLRU-BLRN-VLG01-SY104-01
 */
export function normalizeJurisdictionKey(input: NormalizedJurisdictionKeyInput): string {
  const clean = (val: string | null | undefined, fallback: string = "NA"): string => {
    if (!val) return fallback;
    return val
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
  };

  const stateCode = clean(input.state).slice(0, 4) || "KA";
  const distCode = clean(input.district).slice(0, 6) || "DIST";
  const talukCode = clean(input.taluk).slice(0, 6) || "TLK";
  const villageCode = clean(input.village).slice(0, 8) || "VLG";
  const surveyCode = "SY" + clean(input.surveyNumber);
  const subDivCode = input.subdivisionNumber && clean(input.subdivisionNumber).length > 0
    ? clean(input.subdivisionNumber)
    : "00";

  return `${stateCode}-${distCode}-${talukCode}-${villageCode}-${surveyCode}-${subDivCode}`;
}

/**
 * Generates human-readable unique application and property IDs.
 */
export function generateApplicationId(state: string = "KA"): string {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `APP-${year}-${state.slice(0, 2).toUpperCase()}-${randomNum}`;
}

export function generatePropertyId(state: string = "KA", district: string = "BLR"): string {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `PROP-${state.slice(0, 2).toUpperCase()}-${district.slice(0, 3).toUpperCase()}-${year}-${randomNum}`;
}

export function generateTransferRequestId(): string {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `TRQ-${year}-${randomNum}`;
}

export function generateAlertId(): string {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `ALT-${year}-${randomNum}`;
}
