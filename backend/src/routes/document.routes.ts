import { Router, Request, Response } from "express";
import { ipfsService } from "../services/ipfs.service";
import prisma from "../utils/prisma";
import { authenticate } from "../middleware/auth";
import { AuthenticatedRequest, UserRole } from "../types";

const router = Router();

/**
 * Retrieve document by IPFS CID (enforcing strict role-based document access control)
 */
router.get("/ipfs/:cid", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { cid } = req.params;

    if (!req.user) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    let documentRecord = await prisma.propertyDocument.findFirst({
      where: { ipfsCID: cid },
      include: {
        property: {
          include: {
            transferRequests: { select: { buyerId: true } },
          },
        },
        application: true,
      },
    });

    if (!documentRecord) {
      const prop = await prisma.property.findFirst({
        where: { latestIpfsCID: cid },
        include: {
          transferRequests: { select: { buyerId: true } },
        },
      });

      if (prop) {
        documentRecord = {
          id: prop.id,
          propertyId: prop.id,
          applicationId: null,
          documentType: "LandDeed",
          fileName: `${prop.propertyTitle}.pdf`,
          fileSize: 1024,
          mimeType: "application/pdf",
          sha256Hash: prop.latestDocumentHash || "hash",
          ipfsCID: prop.latestIpfsCID,
          uploadedAt: prop.registeredAt,
          property: prop,
          application: null,
        } as any;
      }
    }

    if (!documentRecord) {
      res.status(404).json({ success: false, message: "Document record not found for this CID." });
      return;
    }

    const { role, id: userId } = req.user;
    const isPrivileged = role === UserRole.REGISTRAR || role === UserRole.ADMIN;

    if (!isPrivileged) {
      if (role === UserRole.LANDOWNER) {
        const isOwner =
          documentRecord.property?.registeredOwnerId === userId ||
          documentRecord.property?.previousOwnerId === userId ||
          documentRecord.application?.applicantId === userId;

        if (!isOwner) {
          res.status(403).json({
            success: false,
            message: "Forbidden: You are not authorized to view another landowner's private documents.",
          });
          return;
        }
      } else if (role === UserRole.BUYER) {
        // Buyers must never access personal identity proofs
        if (documentRecord.documentType === "IdentityProof") {
          res.status(403).json({
            success: false,
            message: "Forbidden: Sensitive owner identity documents are private and not accessible to buyers.",
          });
          return;
        }

        const isOwner = documentRecord.property?.registeredOwnerId === userId;
        const isListed = documentRecord.property?.isListedForSale && documentRecord.property?.status === "ACTIVE";
        const hasTransfer = documentRecord.property?.transferRequests.some((t) => t.buyerId === userId);

        if (!isOwner && !isListed && !hasTransfer) {
          res.status(403).json({
            success: false,
            message: "Forbidden: You are not authorized to access private unlisted land documents.",
          });
          return;
        }
      }
    }

    const fileData = await ipfsService.retrieveFile(cid);
    const isDownload = req.query.download === "true" || req.query.download === "1";
    const disposition = isDownload ? "attachment" : "inline";
    const targetFilename = fileData.filename || documentRecord.fileName || `${cid}.pdf`;
    const targetMime =
      fileData.mimeType && fileData.mimeType !== "application/octet-stream"
        ? fileData.mimeType
        : documentRecord.mimeType || "application/pdf";

    res.setHeader("Content-Type", targetMime);
    res.setHeader("Content-Disposition", `${disposition}; filename="${targetFilename}"`);
    res.send(fileData.buffer);
  } catch (err: any) {
    res.status(404).json({ success: false, message: err.message });
  }
});

/**
 * Verify document hash and integrity by IPFS CID
 */
router.get("/verify-cid/:cid", async (req: Request, res: Response) => {
  try {
    const { cid } = req.params;
    const documentRecord = await prisma.propertyDocument.findFirst({
      where: { ipfsCID: cid },
      include: {
        property: {
          select: { id: true, propertyTitle: true, jurisdictionKey: true, status: true },
        },
      },
    });

    if (!documentRecord) {
      res.status(404).json({ success: false, message: "No document record found for this CID." });
      return;
    }

    const fileData = await ipfsService.retrieveFile(cid);
    const verification = await ipfsService.verifyIntegrity(fileData.buffer, documentRecord.sha256Hash);

    res.json({
      success: true,
      cid,
      fileName: documentRecord.fileName,
      documentType: documentRecord.documentType,
      fileSize: documentRecord.fileSize,
      recordedHash: documentRecord.sha256Hash,
      computedHash: verification.calculatedHash,
      isIntegrityValid: verification.isValid,
      property: documentRecord.property,
      uploadedAt: documentRecord.uploadedAt,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
