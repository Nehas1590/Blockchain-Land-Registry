import prisma from "../utils/prisma";
import {
  FraudAlertSeverity,
  FraudAlertType,
  FraudRiskLevel,
  FraudScreeningResult,
} from "../types";
import { duplicateService } from "./duplicate.service";

export class FraudDetectionService {
  /**
   * Screens a land registration application against fraud detection rules.
   */
  async screenRegistrationApplication(params: {
    applicantId: string;
    state: string;
    district: string;
    taluk: string;
    village: string;
    surveyNumber: string;
    subdivisionNumber?: string | null;
    documentHashes: string[];
    excludeAppId?: string;
  }): Promise<FraudScreeningResult> {
    const reasons: string[] = [];
    const alertsToCreate: FraudScreeningResult["alertsToCreate"] = [];
    let riskScore = 0;

    // Rule 1: Duplicate jurisdiction key check
    const duplicateCheck = await duplicateService.checkDuplicates(
      {
        state: params.state,
        district: params.district,
        taluk: params.taluk,
        village: params.village,
        surveyNumber: params.surveyNumber,
        subdivisionNumber: params.subdivisionNumber,
      },
      params.excludeAppId
    );

    if (duplicateCheck.hasConflict) {
      if (duplicateCheck.status === "CONFIRMED_SYSTEM_RECORD_CONFLICT") {
        riskScore += 50;
        reasons.push(
          `Critical duplicate conflict: Active land record already exists for ${duplicateCheck.normalizedKey}.`
        );
        alertsToCreate.push({
          alertType: FraudAlertType.DUPLICATE_IDENTIFIER,
          severity: FraudAlertSeverity.CRITICAL,
          detectionReason: duplicateCheck.message,
          riskScoreImpact: 50,
        });
      } else if (duplicateCheck.status === "POSSIBLE_DUPLICATE") {
        riskScore += 30;
        reasons.push(
          `Conflicting active application: Another pending application exists for ${duplicateCheck.normalizedKey}.`
        );
        alertsToCreate.push({
          alertType: FraudAlertType.DUPLICATE_IDENTIFIER,
          severity: FraudAlertSeverity.HIGH,
          detectionReason: duplicateCheck.message,
          riskScoreImpact: 30,
        });
      }
    } else if (duplicateCheck.status === "MANUAL_REVIEW_REQUIRED") {
      riskScore += 15;
      reasons.push(duplicateCheck.message);
    }

    // Rule 2: Reused Document Hashes across different applicants or properties (Scenario 5)
    for (const docHash of params.documentHashes) {
      if (!docHash) continue;
      const matchingDocs = await prisma.propertyDocument.findMany({
        where: {
          sha256Hash: docHash,
        },
        include: {
          property: { select: { id: true, registeredOwnerId: true, jurisdictionKey: true } },
          application: { select: { id: true, applicantId: true, jurisdictionKey: true } },
        },
      });

      for (const match of matchingDocs) {
        // If matched document belongs to a different applicant
        const matchOwner = match.property?.registeredOwnerId || match.application?.applicantId;
        const matchKey = match.property?.jurisdictionKey || match.application?.jurisdictionKey;

        if (matchOwner && matchOwner !== params.applicantId) {
          riskScore += 35;
          const reason = `Suspicious document hash reuse detected: Uploaded document hash matches existing registered/applied deed belonging to another owner (${matchOwner}) on parcel ${matchKey}.`;
          reasons.push(reason);
          alertsToCreate.push({
            alertType: FraudAlertType.REUSED_DOCUMENT_HASH,
            severity: FraudAlertSeverity.HIGH,
            detectionReason: reason,
            riskScoreImpact: 35,
          });
          break;
        }
      }
    }

    // Determine final risk level
    let riskLevel = FraudRiskLevel.LOW_RISK;
    if (riskScore >= 50) {
      riskLevel = FraudRiskLevel.CRITICAL_CONFLICT;
    } else if (riskScore >= 30) {
      riskLevel = FraudRiskLevel.HIGH_RISK;
    } else if (riskScore >= 15) {
      riskLevel = FraudRiskLevel.MEDIUM_RISK;
    }

    return {
      riskLevel,
      riskScore: Math.min(riskScore, 100),
      duplicateStatus: duplicateCheck.status,
      reasons,
      alertsToCreate,
    };
  }

  /**
   * Screens an ownership transfer request against the 6 fraud scenarios.
   */
  async screenTransferRequest(params: {
    propertyId: string;
    sellerId: string;
    buyerId: string;
    buyerWallet: string;
    agreementDocHash?: string;
  }): Promise<{
    allowed: boolean;
    riskLevel: FraudRiskLevel;
    riskScore: number;
    reasons: string[];
    alertsToCreate: FraudScreeningResult["alertsToCreate"];
  }> {
    const reasons: string[] = [];
    const alertsToCreate: FraudScreeningResult["alertsToCreate"] = [];
    let riskScore = 0;
    let allowed = true;

    // Fetch target property
    const property = await prisma.property.findUnique({
      where: { id: params.propertyId },
      include: {
        registeredOwner: true,
        previousOwner: true,
      },
    });

    if (!property) {
      return {
        allowed: false,
        riskLevel: FraudRiskLevel.CRITICAL_CONFLICT,
        riskScore: 100,
        reasons: ["Target property does not exist in registry."],
        alertsToCreate: [],
      };
    }

    // Scenario 2: Seller attempts to sell land they do not own
    if (property.registeredOwnerId !== params.sellerId) {
      allowed = false;
      riskScore += 80;
      const reason = `Unauthorized seller: Account ${params.sellerId} is not the current registered owner (${property.registeredOwner.fullName}, ID: ${property.registeredOwnerId}) of property ${property.id}.`;
      reasons.push(reason);
      alertsToCreate.push({
        alertType: FraudAlertType.UNAUTHORIZED_SELLER,
        severity: FraudAlertSeverity.CRITICAL,
        detectionReason: reason,
        riskScoreImpact: 80,
      });
    }

    // Scenario 3: A previously transferred property is sold again by former owner
    if (property.previousOwnerId === params.sellerId && property.registeredOwnerId !== params.sellerId) {
      allowed = false;
      riskScore += 90;
      const reason = `Illegal re-sale by former owner: Seller previously transferred this property to ${property.registeredOwner.fullName} and no longer possesses lawful title.`;
      reasons.push(reason);
      alertsToCreate.push({
        alertType: FraudAlertType.UNAUTHORIZED_SELLER,
        severity: FraudAlertSeverity.CRITICAL,
        detectionReason: reason,
        riskScoreImpact: 90,
      });
    }

    // Property dispute or frozen status check
    if (property.status === "FLAGGED_DISPUTED" || property.isDisputed) {
      allowed = false;
      riskScore += 70;
      const reason = `Transfer rejected: Property is currently frozen under legal or survey dispute (${property.disputeReason || "Active dispute pending investigation"}).`;
      reasons.push(reason);
      alertsToCreate.push({
        alertType: FraudAlertType.DISPUTED_TRANSFER_ATTEMPT,
        severity: FraudAlertSeverity.CRITICAL,
        detectionReason: reason,
        riskScoreImpact: 70,
      });
    }

    // Scenario 1 & 4: Same land sold to Buyer A and Buyer B (Conflicting pending transfer requests)
    const activeTransfers = await prisma.ownershipTransferRequest.findMany({
      where: {
        propertyId: params.propertyId,
        status: { in: ["PENDING_BUYER_ACCEPTANCE", "PENDING_REGISTRAR_REVIEW", "UNDER_INVESTIGATION"] },
      },
      include: {
        buyer: { select: { fullName: true, email: true } },
      },
    });

    if (activeTransfers.length > 0) {
      riskScore += 60;
      const conflictingBuyers = activeTransfers.map((t) => t.buyer.fullName).join(", ");
      const reason = `Multiple sale conflict: Property already has active pending transfer request(s) for buyer(s): ${conflictingBuyers}. Cannot register simultaneous competing sales.`;
      reasons.push(reason);
      alertsToCreate.push({
        alertType: FraudAlertType.MULTIPLE_SALE_ATTEMPT,
        severity: FraudAlertSeverity.CRITICAL,
        detectionReason: reason,
        riskScoreImpact: 60,
      });
      // Flag for manual review / block simultaneous execution
      allowed = false;
    }

    // Scenario 5: Document reuse check
    if (params.agreementDocHash) {
      const existingDoc = await prisma.propertyDocument.findFirst({
        where: {
          sha256Hash: params.agreementDocHash,
          propertyId: { not: params.propertyId },
        },
      });

      if (existingDoc) {
        riskScore += 25;
        const reason = `Document hash duplicate: Uploaded sale agreement hash matches document on another property record (${existingDoc.propertyId}).`;
        reasons.push(reason);
        alertsToCreate.push({
          alertType: FraudAlertType.REUSED_DOCUMENT_HASH,
          severity: FraudAlertSeverity.HIGH,
          detectionReason: reason,
          riskScoreImpact: 25,
        });
      }
    }

    // Calculate final risk level
    let riskLevel = FraudRiskLevel.LOW_RISK;
    if (riskScore >= 50) {
      riskLevel = FraudRiskLevel.CRITICAL_CONFLICT;
    } else if (riskScore >= 30) {
      riskLevel = FraudRiskLevel.HIGH_RISK;
    } else if (riskScore >= 15) {
      riskLevel = FraudRiskLevel.MEDIUM_RISK;
    }

    return {
      allowed,
      riskLevel,
      riskScore: Math.min(riskScore, 100),
      reasons,
      alertsToCreate,
    };
  }
}

export const fraudService = new FraudDetectionService();
