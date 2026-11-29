import { Response } from "express";
import prisma from "../utils/prisma";
import { AuthenticatedRequest, UserRole } from "../types";
import { ipfsService } from "../services/ipfs.service";
import { blockchainService } from "../services/blockchain.service";
import { auditService } from "../services/audit.service";
import { generateAlertId } from "../utils/normalizer";

export class DisputeController {
  /**
   * Submit a new property dispute (Citizen / Buyer / Landowner)
   */
  async submitDispute(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { propertyId, disputeType, title, description } = req.body;

      if (!propertyId || !disputeType || !description) {
        res.status(400).json({
          success: false,
          message: "propertyId, disputeType, and description are required.",
        });
        return;
      }

      const property = await prisma.property.findUnique({
        where: { id: propertyId },
        include: { registeredOwner: true },
      });

      if (!property) {
        res.status(404).json({ success: false, message: "Property not found." });
        return;
      }

      // Ensure disputes can only be raised against valid registered properties
      if (property.status === "DEACTIVATED") {
        res.status(400).json({
          success: false,
          message: "Disputes can only be raised against valid registered properties.",
        });
        return;
      }

      const effectiveTitle =
        title && title.trim()
          ? title.trim()
          : `${disputeType.replace(/_/g, " ")}: Survey #${property.surveyNumber} (${property.village})`;

      // Handle optional evidence file upload
      const file = req.file;
      let evidenceHash: string | undefined;
      let evidenceCID: string | undefined;
      let evidenceFileName: string | undefined;

      if (file) {
        const ipfsRes = await ipfsService.uploadFile(file.buffer, file.originalname, file.mimetype);
        evidenceHash = ipfsRes.sha256Hash;
        evidenceCID = ipfsRes.cid;
        evidenceFileName = file.originalname;
      }

      const disputeId = `DSP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      // Create Dispute Record
      const dispute = await prisma.propertyDispute.create({
        data: {
          disputeId,
          propertyId,
          complainantId: req.user.id,
          disputeType,
          title: effectiveTitle,
          description,
          evidenceFileName,
          evidenceHash,
          evidenceIpfsCID: evidenceCID,
          status: "PENDING",
        },
      });

      // Mark property as disputed and lock transfers
      await prisma.property.update({
        where: { id: propertyId },
        data: {
          isDisputed: true,
          disputeReason: `${disputeType}: ${effectiveTitle}`,
          status: "FLAGGED_DISPUTED",
        },
      });

      // Try flagging status on-chain (status 2 = FLAGGED_DISPUTED)
      try {
        await blockchainService.flagRecordOnChain(propertyId, 2, `Active Legal/Survey Dispute: ${effectiveTitle}`);
      } catch (chainErr) {
        console.warn("Could not immediately flag dispute on-chain (chain might be offline):", chainErr);
      }

      // Audit log
      await auditService.recordAudit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: "PROPERTY_DISPUTE_RAISED",
        affectedRecordType: "Property",
        affectedRecordId: propertyId,
        reason: `Dispute ${disputeId} raised by ${req.user.fullName}: ${effectiveTitle}`,
      });

      // Notify property current owner
      if (property.registeredOwnerId && property.registeredOwnerId !== req.user.id) {
        await prisma.notification.create({
          data: {
            userId: property.registeredOwnerId,
            title: "⚖️ Property Dispute Notice (Current Owner)",
            message: `A dispute (${disputeId}: ${effectiveTitle}) has been filed against your registered land parcel '${property.propertyTitle}' (Survey #${property.surveyNumber}, ${property.village}) by ${req.user.fullName}. Reason: ${description}. Property transfers are temporarily locked.`,
            type: "ALERT",
            link: `/disputes`,
          },
        });
      }

      // Notify previous landowner if one exists
      if (property.previousOwnerId && property.previousOwnerId !== req.user.id && property.previousOwnerId !== property.registeredOwnerId) {
        await prisma.notification.create({
          data: {
            userId: property.previousOwnerId,
            title: "⚖️ Property Dispute Notice (Previous Owner)",
            message: `A dispute or ownership claim has been filed against property '${property.propertyTitle}' (${disputeId}: ${effectiveTitle}) previously registered in your name. You may review and submit an explanation on the Disputes page.`,
            type: "ALERT",
            link: `/disputes`,
          },
        });
      }

      // Notify registrars
      const registrars = await prisma.user.findMany({
        where: { role: { in: [UserRole.REGISTRAR, UserRole.ADMIN] } },
      });

      for (const reg of registrars) {
        await prisma.notification.create({
          data: {
            userId: reg.id,
            title: "⚖️ New Property Dispute Filed",
            message: `Dispute ${disputeId} submitted on '${property.propertyTitle}' (Survey #${property.surveyNumber}) by ${req.user.fullName}. Type: ${disputeType}. Requires registrar investigation.`,
            type: "WARNING",
            link: `/disputes`,
          },
        });
      }

      res.status(201).json({
        success: true,
        message: "Dispute submitted successfully. Property transfers are now frozen pending registrar review.",
        dispute,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get disputes strictly scoped to the authenticated user's role
   */
  async getAllDisputes(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const isBuyer = req.user.role === UserRole.BUYER;
      const isLandowner = req.user.role === UserRole.LANDOWNER;

      const where: any = {};
      if (isBuyer) {
        // Buyers see only disputes submitted by themselves
        where.complainantId = req.user.id;
      } else if (isLandowner) {
        // Landowners see disputes related to their properties or raised by them
        where.OR = [
          { property: { registeredOwnerId: req.user.id } },
          { property: { previousOwnerId: req.user.id } },
          { complainantId: req.user.id },
        ];
      }

      const disputes = await prisma.propertyDispute.findMany({
        where,
        include: {
          property: {
            include: {
              registeredOwner: { select: { fullName: true, email: true } },
            },
          },
          complainant: {
            select: { id: true, fullName: true, email: true, role: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      res.json({ success: true, disputes });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get disputes submitted by the logged-in user
   */
  async getMyDisputes(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const disputes = await prisma.propertyDispute.findMany({
        where: { complainantId: req.user.id },
        include: {
          property: {
            include: {
              registeredOwner: { select: { fullName: true, email: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      res.json({ success: true, disputes });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Current or previous landowner responds to an active dispute
   */
  async respondToDispute(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { id } = req.params;
      const { explanation } = req.body;

      if (!explanation || !explanation.trim()) {
        res.status(400).json({ success: false, message: "An explanation / response statement is required." });
        return;
      }

      const dispute = await prisma.propertyDispute.findUnique({
        where: { id },
        include: { property: true, complainant: true },
      });

      if (!dispute) {
        res.status(404).json({ success: false, message: "Dispute not found." });
        return;
      }

      // Verify responder is either current owner, previous owner, or admin
      const isCurrentOwner = dispute.property.registeredOwnerId === req.user.id;
      const isPreviousOwner = dispute.property.previousOwnerId === req.user.id;
      const isAdmin = req.user.role === UserRole.ADMIN;

      if (!isCurrentOwner && !isPreviousOwner && !isAdmin) {
        res.status(403).json({
          success: false,
          message: "Only the current landowner, previous landowner, or an administrator can respond to this dispute.",
        });
        return;
      }

      const file = req.file;
      let docHash: string | undefined;
      let docCID: string | undefined;

      if (file) {
        const ipfsRes = await ipfsService.uploadFile(file.buffer, file.originalname, file.mimetype);
        docHash = ipfsRes.sha256Hash;
        docCID = ipfsRes.cid;
      }

      const updatedDispute = await prisma.propertyDispute.update({
        where: { id },
        data: {
          ownerResponse: explanation.trim(),
          ownerResponseDocCID: docCID || null,
          ownerResponseDocHash: docHash || null,
          ownerResponseAt: new Date(),
          responderId: req.user.id,
          status: dispute.status === "PENDING" ? "UNDER_REVIEW" : dispute.status,
        },
      });

      // Audit Log
      await auditService.recordAudit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: "PROPERTY_DISPUTE_RESPONSE_SUBMITTED",
        affectedRecordType: "PropertyDispute",
        affectedRecordId: dispute.id,
        reason: `Landowner ${req.user.fullName} submitted formal response statement for dispute ${dispute.disputeId}`,
      });

      // Notify Complainant
      await prisma.notification.create({
        data: {
          userId: dispute.complainantId,
          title: "⚖️ Landowner Responded to Dispute",
          message: `${req.user.fullName} submitted a formal response statement for dispute ${dispute.disputeId} on '${dispute.property.propertyTitle}'.`,
          type: "INFO",
          link: `/disputes`,
        },
      });

      // Notify Registrars
      const registrars = await prisma.user.findMany({
        where: { role: { in: [UserRole.REGISTRAR, UserRole.ADMIN] }, isActive: true },
      });
      for (const reg of registrars) {
        await prisma.notification.create({
          data: {
            userId: reg.id,
            title: "⚖️ Dispute Response Filed",
            message: `Response filed for dispute ${dispute.disputeId} by ${req.user.fullName}. Ready for registrar adjudication.`,
            type: "INFO",
            link: `/disputes`,
          },
        });
      }

      res.json({
        success: true,
        message: "Your explanation and supporting legal documents have been submitted to the dispute record.",
        dispute: updatedDispute,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Registrar / Admin updates dispute status (UNDER_REVIEW, RESOLVED, REJECTED, ESCALATED_LEGAL)
   */
  async updateDisputeStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      if (req.user.role !== UserRole.REGISTRAR && req.user.role !== UserRole.ADMIN) {
        res.status(403).json({ success: false, message: "Forbidden: Only registrars can resolve disputes." });
        return;
      }

      const { id } = req.params;
      const { status, registrarNotes } = req.body;

      if (!status || !["UNDER_REVIEW", "RESOLVED", "REJECTED", "ESCALATED_LEGAL"].includes(status)) {
        res.status(400).json({
          success: false,
          message: "Valid status required: UNDER_REVIEW, RESOLVED, REJECTED, or ESCALATED_LEGAL.",
        });
        return;
      }

      const dispute = await prisma.propertyDispute.findUnique({
        where: { id },
        include: { property: true, complainant: true },
      });

      if (!dispute) {
        res.status(404).json({ success: false, message: "Dispute not found." });
        return;
      }

      const isEscalation = status === "ESCALATED_LEGAL";

      const updatedDispute = await prisma.propertyDispute.update({
        where: { id },
        data: {
          status,
          registrarNotes,
          isEscalated: isEscalation ? true : dispute.isEscalated,
          escalationDetails: isEscalation ? (registrarNotes || "Escalated to Civil Court / Revenue Tribunal") : dispute.escalationDetails,
        },
      });

      // If resolved or rejected, check if other active disputes remain
      if (status === "RESOLVED" || status === "REJECTED") {
        const remainingDisputes = await prisma.propertyDispute.count({
          where: {
            propertyId: dispute.propertyId,
            id: { not: id },
            status: { in: ["PENDING", "UNDER_REVIEW", "ESCALATED_LEGAL"] },
          },
        });

        if (remainingDisputes === 0) {
          // Clear dispute flag and restore ACTIVE status
          await prisma.property.update({
            where: { id: dispute.propertyId },
            data: {
              isDisputed: false,
              disputeReason: null,
              status: "ACTIVE",
            },
          });

          // Unflag on-chain (status 0 = ACTIVE)
          try {
            await blockchainService.flagRecordOnChain(
              dispute.propertyId,
              0,
              `Dispute ${dispute.disputeId} officially ${status.toLowerCase()} by registrar.`
            );
          } catch (e) {
            console.warn("Could not unflag record on-chain:", e);
          }
        }
      } else if (isEscalation) {
        // Keep property locked under formal legal proceedings
        await prisma.property.update({
          where: { id: dispute.propertyId },
          data: {
            isDisputed: true,
            disputeReason: `Escalated to Judicial Court: ${dispute.disputeId}`,
            status: "FLAGGED_DISPUTED",
          },
        });
      }

      // Record Audit
      await auditService.recordAudit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: `PROPERTY_DISPUTE_${status}`,
        affectedRecordType: "PropertyDispute",
        affectedRecordId: dispute.id,
        reason: `Dispute ${dispute.disputeId} marked ${status} by Registrar ${req.user.fullName}. Notes: ${registrarNotes || "None"}`,
      });

      // Notify complainant
      await prisma.notification.create({
        data: {
          userId: dispute.complainantId,
          title: `⚖️ Dispute ${dispute.disputeId} Status: ${status.replace(/_/g, " ")}`,
          message: `Your dispute against property '${dispute.property.propertyTitle}' has been marked '${status.replace(/_/g, " ")}' by the registrar. Notes: ${registrarNotes || "None"}.`,
          type: status === "RESOLVED" ? "SUCCESS" : status === "ESCALATED_LEGAL" ? "WARNING" : "INFO",
          link: `/disputes`,
        },
      });

      // Notify registered owner
      if (dispute.property.registeredOwnerId && dispute.property.registeredOwnerId !== req.user.id) {
        await prisma.notification.create({
          data: {
            userId: dispute.property.registeredOwnerId,
            title: `⚖️ Dispute Update: ${dispute.disputeId}`,
            message: `Dispute on '${dispute.property.propertyTitle}' marked '${status.replace(/_/g, " ")}' by registrar.`,
            type: status === "RESOLVED" ? "SUCCESS" : "INFO",
            link: `/disputes`,
          },
        });
      }

      // Notify previous owner if exists
      if (dispute.property.previousOwnerId && dispute.property.previousOwnerId !== req.user.id) {
        await prisma.notification.create({
          data: {
            userId: dispute.property.previousOwnerId,
            title: `⚖️ Dispute Update: ${dispute.disputeId}`,
            message: `Dispute on '${dispute.property.propertyTitle}' (previously owned) marked '${status.replace(/_/g, " ")}'.`,
            type: "INFO",
            link: `/disputes`,
          },
        });
      }

      res.json({
        success: true,
        message: `Dispute status updated to ${status}.`,
        dispute: updatedDispute,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const disputeController = new DisputeController();

