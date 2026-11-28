import prisma from "../utils/prisma";
import { DuplicateStatus, NormalizedJurisdictionKeyInput } from "../types";
import { normalizeJurisdictionKey } from "../utils/normalizer";

export interface DuplicateCheckResult {
  status: DuplicateStatus;
  normalizedKey: string;
  hasConflict: boolean;
  message: string;
  conflictDetails?: {
    conflictingPropertyId?: string;
    conflictingApplicationId?: string;
    existingOwner?: string;
    surveyNumber: string;
    subdivisionNumber?: string | null;
    currentRecordStatus?: string;
  };
}

export class DuplicateDetectionService {
  /**
   * Evaluates whether an application has duplicate conflicts in the system.
   */
  async checkDuplicates(input: NormalizedJurisdictionKeyInput, excludeAppId?: string): Promise<DuplicateCheckResult> {
    const normalizedKey = normalizeJurisdictionKey(input);

    // 1. Check existing active or disputed properties in DB
    const existingProperty = await prisma.property.findUnique({
      where: { jurisdictionKey: normalizedKey },
      include: {
        registeredOwner: {
          select: { fullName: true, email: true },
        },
      },
    });

    if (existingProperty) {
      if (existingProperty.status === "ACTIVE" || existingProperty.status === "FLAGGED_DISPUTED") {
        return {
          status: DuplicateStatus.CONFIRMED_SYSTEM_RECORD_CONFLICT,
          normalizedKey,
          hasConflict: true,
          message: `Active or flagged property already exists under key ${normalizedKey}. Existing Property ID: ${existingProperty.id}, Owner: ${existingProperty.registeredOwner?.fullName}`,
          conflictDetails: {
            conflictingPropertyId: existingProperty.id,
            existingOwner: existingProperty.registeredOwner?.fullName,
            surveyNumber: existingProperty.surveyNumber,
            subdivisionNumber: existingProperty.subdivisionNumber,
            currentRecordStatus: existingProperty.status,
          },
        };
      }
    }

    // 2. Check pending registration applications
    const pendingApp = await prisma.registrationApplication.findFirst({
      where: {
        jurisdictionKey: normalizedKey,
        status: { in: ["PENDING_REVIEW", "UNDER_INVESTIGATION"] },
        ...(excludeAppId ? { id: { not: excludeAppId } } : {}),
      },
      include: {
        applicant: {
          select: { fullName: true, email: true },
        },
      },
    });

    if (pendingApp) {
      return {
        status: DuplicateStatus.POSSIBLE_DUPLICATE,
        normalizedKey,
        hasConflict: true,
        message: `A pending registration application (${pendingApp.applicationId}) is currently undergoing review for the same jurisdiction key ${normalizedKey} by applicant ${pendingApp.applicant?.fullName}.`,
        conflictDetails: {
          conflictingApplicationId: pendingApp.applicationId,
          existingOwner: pendingApp.applicant?.fullName,
          surveyNumber: pendingApp.surveyNumber,
          subdivisionNumber: pendingApp.subdivisionNumber,
          currentRecordStatus: pendingApp.status,
        },
      };
    }

    // 3. Check for partial survey match (same village & survey number, different or missing subdivision)
    const partialMatch = await prisma.property.findFirst({
      where: {
        district: input.district,
        taluk: input.taluk,
        village: input.village,
        surveyNumber: input.surveyNumber,
        status: "ACTIVE",
      },
    });

    if (partialMatch && partialMatch.jurisdictionKey !== normalizedKey) {
      return {
        status: DuplicateStatus.MANUAL_REVIEW_REQUIRED,
        normalizedKey,
        hasConflict: false, // Not a hard blocker, requires registrar inspection
        message: `Survey Number ${input.surveyNumber} in village ${input.village} has related registered parcels. Subdivision verification required by registrar.`,
        conflictDetails: {
          conflictingPropertyId: partialMatch.id,
          surveyNumber: partialMatch.surveyNumber,
          subdivisionNumber: partialMatch.subdivisionNumber,
          currentRecordStatus: partialMatch.status,
        },
      };
    }

    return {
      status: DuplicateStatus.NO_CONFLICT_FOUND,
      normalizedKey,
      hasConflict: false,
      message: "No conflicting active registrations or duplicate applications found.",
    };
  }
}

export const duplicateService = new DuplicateDetectionService();
