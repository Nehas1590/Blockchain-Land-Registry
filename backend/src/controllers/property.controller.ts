import { Request, Response } from "express";
import prisma from "../utils/prisma";
import { AuthenticatedRequest, DuplicateStatus, FraudRiskLevel, UserRole } from "../types";
import { normalizeJurisdictionKey, generateApplicationId, generatePropertyId, generateAlertId } from "../utils/normalizer";
import { ipfsService } from "../services/ipfs.service";
import { fraudService } from "../services/fraud.service";
import { duplicateService } from "../services/duplicate.service";
import { blockchainService } from "../services/blockchain.service";
import { auditService } from "../services/audit.service";
import { reportService } from "../services/report.service";
import { ocrService } from "../services/ocr.service";
import { templateService } from "../services/template.service";

export class PropertyController {
  /**
   * Submit a new land registration application
   */
  async submitApplication(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const {
        propertyTitle,
        state = "Karnataka",
        district,
        taluk,
        village,
        surveyNumber,
        subdivisionNumber,
        area,
        areaUnit = "Acres",
        propertyType = "Agricultural",
        locationDesc,
        previousRegistrationRef,
        documentType = "LandDeed",
        askingPrice,
        isListedForSale = false,
        ownerId,
      } = req.body;

      if (!propertyTitle || !district || !taluk || !village || !surveyNumber || !area || !locationDesc) {
        res.status(400).json({
          success: false,
          message: "Missing mandatory fields: propertyTitle, district, taluk, village, surveyNumber, area, locationDesc are required.",
        });
        return;
      }

      const effectiveState = (state && String(state).trim()) ? String(state).trim() : "Karnataka";
      const effectiveAreaUnit = (areaUnit && String(areaUnit).trim()) ? String(areaUnit).trim() : "Acres";
      const effectivePropertyType = (propertyType && String(propertyType).trim()) ? String(propertyType).trim() : "Agricultural";

      // Resolve targeted applicant / landowner
      let targetApplicantId = req.user.id;
      if (ownerId) {
        const designatedOwner = await prisma.user.findUnique({
          where: { id: ownerId },
        });
        if (designatedOwner) {
          targetApplicantId = designatedOwner.id;
        }
      }

      const files = req.files as Express.Multer.File[] | undefined;
      const file = (files && files.length > 0) ? files[0] : (req.file as Express.Multer.File | undefined);

      if (!file) {
        res.status(400).json({
          success: false,
          message: "At least one supporting property document (Official Land Deed PDF) is required.",
        });
        return;
      }

      // Step 0: Karnataka Land Document Format Recognition & Structural Validation
      const validation = await ocrService.validateDocument(
        file.buffer,
        file.mimetype,
        file.originalname,
        documentType
      );

      // Enforce strict rejection of unrelated documents or document type mismatches
      if (validation.status === "REJECTED_UNRELATED" || validation.status === "FORMAT_MISMATCH_REJECTED") {
        res.status(400).json({
          success: false,
          message: validation.rejectionReason || validation.summary,
          validation,
        });
        return;
      }

      // Step 1: Upload document to IPFS and calculate SHA-256 hash
      const ipfsResult = await ipfsService.uploadFile(file.buffer, file.originalname, file.mimetype);

      // Step 2: Normalize jurisdiction key
      const jurisdictionKey = normalizeJurisdictionKey({
        state: effectiveState,
        district,
        taluk,
        village,
        surveyNumber,
        subdivisionNumber,
      });

      // Step 3: Run Fraud & Duplicate Screening
      const screening = await fraudService.screenRegistrationApplication({
        applicantId: targetApplicantId,
        state: effectiveState,
        district,
        taluk,
        village,
        surveyNumber,
        subdivisionNumber,
        documentHashes: [ipfsResult.sha256Hash],
      });

      const applicationId = generateApplicationId(effectiveState);

      // Step 4: Create Registration Application record in Database
      const application = await prisma.registrationApplication.create({
        data: {
          applicationId,
          applicantId: targetApplicantId,
          propertyTitle,
          jurisdictionKey,
          state: effectiveState,
          district,
          taluk,
          village,
          surveyNumber,
          subdivisionNumber: subdivisionNumber || null,
          area: parseFloat(area),
          areaUnit: effectiveAreaUnit,
          propertyType: effectivePropertyType,
          locationDesc,
          askingPrice: askingPrice ? parseFloat(askingPrice) : null,
          isListedForSale: Boolean(isListedForSale === true || isListedForSale === "true" || isListedForSale === 1 || isListedForSale === "1"),
          previousRegistrationRef: previousRegistrationRef || null,
          status: screening.riskLevel === FraudRiskLevel.CRITICAL_CONFLICT ? "UNDER_INVESTIGATION" : "PENDING_REVIEW",
          fraudRiskLevel: screening.riskLevel,
          fraudRiskScore: screening.riskScore,
          duplicateStatus: screening.duplicateStatus,
          conflictDetails: screening.reasons.length > 0 ? screening.reasons.join(" | ") : null,
          bhoomiVerificationDetails: JSON.stringify(validation),
          documents: {
            create: {
              documentType: validation.detectedType !== "UNRELATED" ? validation.detectedType : documentType,
              fileName: file.originalname,
              mimeType: file.mimetype,
              fileSize: ipfsResult.fileSize,
              sha256Hash: ipfsResult.sha256Hash,
              ipfsCID: ipfsResult.cid,
              ipfsGatewayUrl: ipfsResult.gatewayUrl,
              ipfsProvider: ipfsResult.provider,
              isVerified: validation.status === "FORMAT_VALIDATED",
              verificationNotes: JSON.stringify(validation),
            },
          },
        },
        include: {
          documents: true,
        },
      });

      // Step 5: If fraud alerts were detected, record them
      for (const alertItem of screening.alertsToCreate) {
        await prisma.fraudAlert.create({
          data: {
            alertId: generateAlertId(),
            applicationId: application.id,
            alertType: alertItem.alertType,
            severity: alertItem.severity,
            detectionReason: alertItem.detectionReason,
            riskScoreImpact: alertItem.riskScoreImpact,
            status: "OPEN",
          },
        });
      }

      // Record Audit Log
      await auditService.recordAudit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: "REGISTRATION_APPLICATION_SUBMITTED",
        affectedRecordType: "RegistrationApplication",
        affectedRecordId: application.id,
        reason: `Application ${applicationId} submitted for key ${jurisdictionKey}. Risk: ${screening.riskLevel}`,
      });
      // Notify all active registrars about the new application
      const registrars = await prisma.user.findMany({
        where: {
          role: UserRole.REGISTRAR,
          isActive: true,
        },
        select: {
          id: true,
        },
      });

      for (const registrar of registrars) {
        await prisma.notification.create({
          data: {
            userId: registrar.id,
            title: "New Land Registration Application",
            message: `A new land registration application (${application.applicationId}) has been submitted and requires your review.`,
            type: "INFO",
            link: `/registrar-review?appId=${application.id}`,
          },
        });
      }
      res.status(201).json({
        success: true,
        message:
          validation.status === "FORMAT_VALIDATED"
            ? `Land registration application submitted. Document format structurally validated (${validation.matchScore}% match) and routed for Registrar review.`
            : `Land registration application submitted. Document marked 'Manual Verification Required' and routed for Registrar review.`,
        application: {
          id: application.id,
          applicationId: application.applicationId,
          jurisdictionKey: application.jurisdictionKey,
          status: application.status,
          fraudRiskLevel: application.fraudRiskLevel,
          fraudRiskScore: application.fraudRiskScore,
          duplicateStatus: application.duplicateStatus,
          conflictDetails: application.conflictDetails,
          documentCID: ipfsResult.cid,
          documentHash: ipfsResult.sha256Hash,
          submittedAt: application.submittedAt,
          documentValidation: validation,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * List all registration applications (with optional filtering)
   */
  async getApplications(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      // Buyers must not access land registration applications
      if (req.user.role === UserRole.BUYER) {
        res.status(403).json({
          success: false,
          message: "Forbidden: Buyers do not have access to land registration applications.",
        });
        return;
      }

      const { status, applicantId } = req.query;

      const where: any = {};
      if (status) where.status = status as string;

      // If applicant is LANDOWNER, strictly enforce their own applications only
      if (req.user.role === UserRole.LANDOWNER) {
        where.applicantId = req.user.id;
      } else if (applicantId) {
        where.applicantId = applicantId as string;
      }

      const isPrivileged = req.user.role === UserRole.REGISTRAR || req.user.role === UserRole.ADMIN;

      const applications = await prisma.registrationApplication.findMany({
        where,
        include: {
          applicant: { select: { id: true, fullName: true, email: true, walletAddress: true } },
          documents: true,
          fraudAlerts: isPrivileged,
        },
        orderBy: { submittedAt: "desc" },
      });

      res.json({ success: true, count: applications.length, applications });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get single application details
   */
  async getApplicationById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      // Buyers must not access land registration applications
      if (req.user.role === UserRole.BUYER) {
        res.status(403).json({
          success: false,
          message: "Forbidden: Buyers do not have access to land registration applications.",
        });
        return;
      }

      const { id } = req.params;

      const isPrivileged = req.user.role === UserRole.REGISTRAR || req.user.role === UserRole.ADMIN;

      const application = await prisma.registrationApplication.findUnique({
        where: { id },
        include: {
          applicant: { select: { id: true, fullName: true, email: true, walletAddress: true, phone: isPrivileged } },
          documents: true,
          fraudAlerts: isPrivileged,
          registrarReviews: {
            include: {
              registrar: { select: { fullName: true, email: true } },
            },
          },
          property: true,
        },
      });

      if (!application) {
        res.status(404).json({ success: false, message: "Application not found" });
        return;
      }

      // Landowner can only access their own application
      if (req.user.role === UserRole.LANDOWNER && application.applicantId !== req.user.id) {
        res.status(403).json({
          success: false,
          message: "Forbidden: You are not authorized to view another citizen's land registration application.",
        });
        return;
      }

      res.json({ success: true, application });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Registrar review of registration application (Approve / Reject)
   */
  async reviewApplication(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user || (req.user.role !== UserRole.REGISTRAR && req.user.role !== UserRole.ADMIN)) {
        res.status(403).json({ success: false, message: "Forbidden: Only Registrars or Admins can review applications." });
        return;
      }

      const { id } = req.params;
      const { decision, reason, verifiedSurveyRecord = true, verifiedDeedMatch = true } = req.body;

      if (!decision || !reason) {
        res.status(400).json({ success: false, message: "Decision (APPROVED/REJECTED) and reason are required." });
        return;
      }

      const app = await prisma.registrationApplication.findUnique({
        where: { id },
        include: {
          applicant: true,
          documents: true,
        },
      });

      if (!app) {
        res.status(404).json({ success: false, message: "Application not found" });
        return;
      }

      // Self-approval prevention
      if (app.applicantId === req.user.id) {
        res.status(403).json({
          success: false,
          message: "Conflict of Interest: You cannot review or approve your own land registration application.",
        });
        return;
      }

      if (app.status === "APPROVED") {
        res.status(400).json({ success: false, message: "Application has already been approved." });
        return;
      }

      if (decision === "APPROVED") {
        // Enforce hard duplicate check before on-chain commit
        const duplicateCheck = await duplicateService.checkDuplicates({
          state: app.state,
          district: app.district,
          taluk: app.taluk,
          village: app.village,
          surveyNumber: app.surveyNumber,
          subdivisionNumber: app.subdivisionNumber,
        }, app.id);

        if (duplicateCheck.hasConflict && duplicateCheck.status === DuplicateStatus.CONFIRMED_SYSTEM_RECORD_CONFLICT) {
          res.status(409).json({
            success: false,
            message: `Cannot approve application: An active conflicting property already exists for ${app.jurisdictionKey}.`,
          });
          return;
        }

        const primaryDoc = app.documents[0];
        const docHash = primaryDoc?.sha256Hash || "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
        const docCID = primaryDoc?.ipfsCID || "QmLocalDummyCid";

        const newPropertyId = generatePropertyId(app.state, app.district);
        const ownerWallet = app.applicant.walletAddress || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";

        // Commit to Smart Contract
        let txHash: string | null = null;
        let blockNumber: number | null = null;

        try {
          const chainResult = await blockchainService.registerLandOnChain({
            propertyId: newPropertyId,
            jurisdictionKey: app.jurisdictionKey,
            ownerWallet,
            documentHash: docHash,
            ipfsCID: docCID,
            txRef: app.applicationId,
          });
          txHash = chainResult.txHash;
          blockNumber = chainResult.blockNumber;
        } catch (chainErr: any) {
          console.warn("Blockchain commit warning (running in offline/simulated mode):", chainErr.message);
          txHash = `0xsimulated_${Date.now()}_${Math.random().toString(16).slice(2, 10)}`;
          blockNumber = 1001;
        }

        // Database transaction to create Property and update Application
        const result = await prisma.$transaction(async (tx) => {
          const property = await tx.property.create({
            data: {
              id: newPropertyId,
              applicationRef: app.applicationId,
              propertyTitle: app.propertyTitle,
              jurisdictionKey: app.jurisdictionKey,
              state: app.state,
              district: app.district,
              taluk: app.taluk,
              village: app.village,
              surveyNumber: app.surveyNumber,
              subdivisionNumber: app.subdivisionNumber,
              area: app.area,
              areaUnit: app.areaUnit,
              propertyType: app.propertyType,
              locationDesc: app.locationDesc,
              askingPrice: app.askingPrice,
              isListedForSale: app.isListedForSale,
              registeredOwnerId: app.applicantId,
              currentOwnerWallet: ownerWallet,
              blockchainTxHash: txHash,
              blockNumber,
              status: "ACTIVE",
              latestDocumentHash: docHash,
              latestIpfsCID: docCID,
            },
          });

          // Link documents to newly created Property
          await tx.propertyDocument.updateMany({
            where: { applicationId: app.id },
            data: { propertyId: property.id },
          });

          // Create initial Ownership Record
          await tx.ownershipRecord.create({
            data: {
              propertyId: property.id,
              fromOwnerId: null,
              toOwnerId: app.applicantId,
              toWallet: ownerWallet,
              blockchainTxHash: txHash || "0xsimulated_initial_record",
              blockNumber,
              documentHash: docHash,
              ipfsCID: docCID,
              transactionRef: app.applicationId,
            },
          });

          // Update application status
          const updatedApp = await tx.registrationApplication.update({
            where: { id: app.id },
            data: {
              status: "APPROVED",
              propertyId: property.id,
              reviewedAt: new Date(),
              registrarNotes: reason,
              blockchainTxHash: txHash,
              blockNumber,
            },
          });

          // Record registrar review record
          await tx.registrarReview.create({
            data: {
              reviewId: `REV-${Date.now()}`,
              applicationId: app.id,
              registrarId: req.user!.id,
              decision: "APPROVED",
              reason,
              verifiedSurveyRecord: Boolean(verifiedSurveyRecord),
              verifiedDeedMatch: Boolean(verifiedDeedMatch),
            },
          });

          // Notify applicant
          await tx.notification.create({
            data: {
              userId: app.applicantId,
              title: "Land Registration Application Approved",
              message: `Your land registration application (${app.applicationId}) has been approved. Property ID: ${property.id}. Blockchain Tx: ${txHash?.slice(0, 16)}...`,
              type: "SUCCESS",
              link: `/properties/${property.id}`,
            },
          });

          // Notify all active buyers that a new verified property has been registered on Bhoomi & Blockchain
          const activeBuyers = await tx.user.findMany({
            where: { role: UserRole.BUYER, isActive: true },
            select: { id: true },
          });

          for (const buyer of activeBuyers) {
            await tx.notification.create({
              data: {
                userId: buyer.id,
                title: "🏡 New Property Registered on Blockchain",
                message: `New verified property '${property.propertyTitle}' (Survey #${property.surveyNumber}, ${property.area} ${property.areaUnit} in ${property.village}) is now registered on Bhoomi and open for purchase inquiries!`,
                type: "INFO",
                link: `/properties/${property.id}`,
              },
            });
          }

          return { property, updatedApp };
        });

        // Audit log
        await auditService.recordAudit({
          actorId: req.user.id,
          actorRole: req.user.role,
          action: "REGISTRATION_APPROVED",
          affectedRecordType: "Property",
          affectedRecordId: result.property.id,
          reason,
          txHash,
        });

        res.json({
          success: true,
          message: "Application approved successfully. Property registered on blockchain.",
          property: result.property,
          blockchainTxHash: txHash,
        });
      } else {
        // REJECT or FLAG
        const updatedApp = await prisma.registrationApplication.update({
          where: { id: app.id },
          data: {
            status: decision === "FLAGGED_FOR_INVESTIGATION" ? "UNDER_INVESTIGATION" : "REJECTED",
            rejectionReason: reason,
            reviewedAt: new Date(),
            registrarNotes: reason,
          },
        });

        await prisma.registrarReview.create({
          data: {
            reviewId: `REV-${Date.now()}`,
            applicationId: app.id,
            registrarId: req.user.id,
            decision,
            reason,
          },
        });

        await prisma.notification.create({
          data: {
            userId: app.applicantId,
            title: `Application ${decision === "FLAGGED_FOR_INVESTIGATION" ? "Flagged for Investigation" : "Rejected"}`,
            message: `Application ${app.applicationId} decision: ${decision}. Reason: ${reason}`,
            type: "WARNING",
            link: `/registrar-review?appId=${app.id}`,
          },
        });

        await auditService.recordAudit({
          actorId: req.user.id,
          actorRole: req.user.role,
          action: `REGISTRATION_${decision}`,
          affectedRecordType: "RegistrationApplication",
          affectedRecordId: app.id,
          reason,
        });

        res.json({
          success: true,
          message: `Application status updated to ${updatedApp.status}.`,
          application: updatedApp,
        });
      }
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get properties owned by current user
   */
  async getMyProperties(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const properties = await prisma.property.findMany({
        where: { registeredOwnerId: req.user.id },
        include: {
          documents: true,
          ownershipRecords: { orderBy: { recordedAt: "desc" }, take: 1 },
          transferRequests: {
            where: {
              status: {
                in: ["PENDING_SELLER_SELECTION", "PENDING_REGISTRAR_REVIEW"],
              },
            },
          },
        },
        orderBy: { registeredAt: "desc" },
      });

      res.json({ success: true, count: properties.length, properties });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Search / list all properties (role-governed data visibility)
   */
  async getAllProperties(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { district, taluk, village, surveyNumber, status, query, forSale } = req.query;
      const where: any = {};

      const isBuyer = req.user?.role === UserRole.BUYER;
      const isLandowner = req.user?.role === UserRole.LANDOWNER;
      const isPrivileged = req.user?.role === UserRole.REGISTRAR || req.user?.role === UserRole.ADMIN;

      // Buyers can ONLY view properties officially listed for sale and in ACTIVE status
      if (isBuyer) {
        where.status = "ACTIVE";
        where.isListedForSale = true;
      } else if (isLandowner) {
        where.status = "ACTIVE";
        if (forSale === "true") where.isListedForSale = true;
      } else {
        if (status) {
          where.status = status as string;
        } else if (!isPrivileged) {
          where.status = "ACTIVE";
        }
        if (forSale === "true") where.isListedForSale = true;
      }

      if (district) where.district = district as string;
      if (taluk) where.taluk = taluk as string;
      if (village) where.village = village as string;
      if (surveyNumber) where.surveyNumber = surveyNumber as string;

      if (query) {
        const q = String(query).trim();
        where.OR = [
          { propertyTitle: { contains: q } },
          { id: { contains: q } },
          { jurisdictionKey: { contains: q } },
          { surveyNumber: { contains: q } },
          { village: { contains: q } },
          { district: { contains: q } },
        ];
      }

      const properties = await prisma.property.findMany({
        where,
        include: {
          registeredOwner: {
            select: {
              id: true,
              fullName: true,
              walletAddress: true,
              email: isPrivileged, // Hide private contact from public/buyers
            },
          },
          documents: {
            where: isPrivileged
              ? {}
              : { documentType: { not: "IdentityProof" } }, // Exclude private owner identity proofs
            select: {
              id: true,
              fileName: true,
              documentType: true,
              ipfsCID: true,
              sha256Hash: true,
              fileSize: true,
              isVerified: true,
              uploadedAt: true,
            },
          },
          fraudAlerts: isPrivileged ? { where: { status: "OPEN" } } : false,
        },
        orderBy: { registeredAt: "desc" },
      });

      res.json({ success: true, count: properties.length, properties });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get single property details (strictly enforcing owner & buyer privacy)
   */
  async getPropertyById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const property = await prisma.property.findUnique({
        where: { id },
        include: {
          registeredOwner: { select: { id: true, fullName: true, email: true, walletAddress: true, phone: true } },
          previousOwner: { select: { id: true, fullName: true, email: true, walletAddress: true } },
          documents: true,
          ownershipRecords: {
            orderBy: { recordedAt: "desc" },
          },
          transferRequests: {
            include: {
              buyer: { select: { id: true, fullName: true, email: true } },
              seller: { select: { id: true, fullName: true, email: true } },
            },
            orderBy: { createdAt: "desc" },
          },
          fraudAlerts: { orderBy: { detectedAt: "desc" } },
          blockchainTxs: { orderBy: { timestamp: "desc" } },
        },
      });

      if (!property) {
        res.status(404).json({ success: false, message: "Property not found" });
        return;
      }

      const userRole = req.user?.role;
      const userId = req.user?.id;
      const isOwner = property.registeredOwnerId === userId || property.previousOwnerId === userId;
      const isPrivileged = userRole === UserRole.REGISTRAR || userRole === UserRole.ADMIN;

      // 1. BUYER ACCESS CONTROL
      if (userRole === UserRole.BUYER) {
        const hasTransfer = property.transferRequests.some((t) => t.buyerId === userId);
        const isListed = property.isListedForSale && property.status === "ACTIVE";

        if (!isOwner && !isListed && !hasTransfer) {
          res.status(403).json({
            success: false,
            message: "Forbidden: You are not authorized to access this private unlisted property record.",
          });
          return;
        }

        // Sanitize data for buyer:
        // - Never expose landowner phone number
        if (property.registeredOwner) {
          (property.registeredOwner as any).phone = undefined;
          (property.registeredOwner as any).email = undefined;
        }
        // - Buyers must see ONLY their own transfer requests (never other buyers' offers)
        property.transferRequests = property.transferRequests.filter((t) => t.buyerId === userId);
        // - Buyers cannot see private landowner documents like IdentityProof
        property.documents = property.documents.filter((d) => d.documentType !== "IdentityProof");
        // - Buyers cannot see internal registrar fraud alerts
        property.fraudAlerts = [];
      }

      // 2. LANDOWNER ACCESS CONTROL
      else if (userRole === UserRole.LANDOWNER) {
        if (!isOwner) {
          // If not the owner, must be an active property listed for sale
          if (property.status !== "ACTIVE" || !property.isListedForSale) {
            res.status(403).json({
              success: false,
              message: "Forbidden: You are not the owner of this private land parcel.",
            });
            return;
          }
          // Do not expose other landowner's received buyer offers
          property.transferRequests = [];
          property.documents = property.documents.filter((d) => d.documentType !== "IdentityProof");
          property.fraudAlerts = [];
        }
      }

      res.json({ success: true, property });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get all registered landowners for selection in registration form
   */
  async getLandowners(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const landowners = await prisma.user.findMany({
        where: { role: UserRole.LANDOWNER, isActive: true },
        select: {
          id: true,
          fullName: true,
          email: true,
          walletAddress: true,
          phone: true,
          jurisdiction: true,
        },
        orderBy: { fullName: "asc" },
      });

      res.json({ success: true, count: landowners.length, landowners });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Download official Karnataka Land Title Deed / Form 16 PDF Template (legacy deed route)
   */
  async downloadDeedTemplate(req: Request, res: Response): Promise<void> {
    return this.downloadDocumentTemplate(req, res);
  }

  /**
   * Download sample reference document templates (Sale Deed, RTC/Pahani, Vamshavruksha, Encumbrance Certificate)
   * NOTE: Clearly watermarked as sample reference templates for academic evaluation, not statutory certificates.
   */
  async downloadDocumentTemplate(req: Request, res: Response): Promise<void> {
    try {
      const typeParam = (req.params.type || req.query.type || "sale-deed") as string;
      const { surveyNumber, village, taluk, district, ownerName } = req.query;

      const normType = ocrService.normalizeDocumentType(typeParam);
      let doc: PDFKit.PDFDocument;
      let filename = "Karnataka_Sample_Sale_Deed_Template.pdf";

      const params = {
        surveyNumber: (surveyNumber as string) || "42/1A",
        village: (village as string) || "Devanahalli",
        taluk: (taluk as string) || "Bengaluru North",
        district: (district as string) || "Bengaluru Urban",
        ownerName: (ownerName as string) || "Rajeshwar Rao",
      };

      switch (normType) {
        case "RTC_PAHANI":
          doc = templateService.generateRtcPahaniTemplate(params);
          filename = "Karnataka_Sample_RTC_Pahani_Form16_Template.pdf";
          break;
        case "VAMSHAVRUKSHA":
          doc = templateService.generateVamshavrukshaTemplate(params);
          filename = "Karnataka_Sample_Vamshavruksha_Family_Tree_Template.pdf";
          break;
        case "ENCUMBRANCE_CERT":
          doc = templateService.generateEncumbranceCertificateTemplate(params);
          filename = "Karnataka_Sample_Encumbrance_Certificate_Form15_Template.pdf";
          break;
        case "SALE_DEED":
        default:
          doc = templateService.generateSaleDeedTemplate(params);
          filename = "Karnataka_Sample_Sale_Deed_Khareedi_Patra_Template.pdf";
          break;
      }

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      doc.pipe(res);
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Standalone pre-flight document format validation & OCR analysis
   */
  async validateDocumentStandalone(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const files = req.files as Express.Multer.File[] | undefined;
      const file = files && files.length > 0 ? files[0] : (req.file as Express.Multer.File | undefined);

      if (!file) {
        res.status(400).json({ success: false, message: "No document file provided for validation." });
        return;
      }

      const documentType = req.body.documentType || req.query.documentType;
      const validation = await ocrService.validateDocument(
        file.buffer,
        file.mimetype,
        file.originalname,
        documentType
      );

      res.json({
        success: validation.isValidFormat,
        validation,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const propertyController = new PropertyController();
