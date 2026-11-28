import { Response } from "express";
import prisma from "../utils/prisma";
import { reportService } from "../services/report.service";
import { AuthenticatedRequest, UserRole } from "../types";

export class ReportController {
  /**
   * Download Land Registration Receipt PDF (authorized owners & officials only)
   */
  async getPropertyReceipt(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { id } = req.params;

      const property = await prisma.property.findUnique({
        where: { id },
        include: {
          registeredOwner: true,
          previousOwner: true,
        },
      });

      if (!property) {
        res.status(404).json({ success: false, message: "Property not found." });
        return;
      }

      const isPrivileged = req.user.role === UserRole.REGISTRAR || req.user.role === UserRole.ADMIN;
      const isOwner = property.registeredOwnerId === req.user.id || property.previousOwnerId === req.user.id;

      if (!isPrivileged && !isOwner) {
        res.status(403).json({
          success: false,
          message: "Forbidden: You are not authorized to download this private property certificate.",
        });
        return;
      }

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="Land_Registration_Receipt_${property.id}.pdf"`
      );

      const doc = reportService.generateReceiptPdf({
        title: "Official Land Registration Certificate (Academic Demo)",
        receiptId: `REG-RCPT-${property.id}`,
        propertyId: property.id,
        jurisdictionKey: property.jurisdictionKey,
        ownerName: property.registeredOwner.fullName,
        previousOwnerName: property.previousOwner?.fullName,
        surveyNumber: property.surveyNumber,
        subdivisionNumber: property.subdivisionNumber,
        area: property.area,
        areaUnit: property.areaUnit,
        locationDesc: `${property.locationDesc}, Village: ${property.village}, Taluk: ${property.taluk}, Dist: ${property.district}`,
        status: property.status,
        documentHash: property.latestDocumentHash || undefined,
        ipfsCID: property.latestIpfsCID || undefined,
        blockchainTxHash: property.blockchainTxHash || undefined,
        blockNumber: property.blockNumber || undefined,
        timestamp: property.registeredAt.toLocaleString(),
      });

      doc.pipe(res);
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Download Transfer Receipt PDF (parties to transfer & officials only)
   */
  async getTransferReceipt(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { id } = req.params;

      const transfer = await prisma.ownershipTransferRequest.findUnique({
        where: { id },
        include: {
          property: true,
          seller: true,
          buyer: true,
        },
      });

      if (!transfer) {
        res.status(404).json({ success: false, message: "Transfer request not found." });
        return;
      }

      const isPrivileged = req.user.role === UserRole.REGISTRAR || req.user.role === UserRole.ADMIN;
      const isParty = transfer.sellerId === req.user.id || transfer.buyerId === req.user.id;

      if (!isPrivileged && !isParty) {
        res.status(403).json({
          success: false,
          message: "Forbidden: You are not authorized to access another party's ownership transfer receipt.",
        });
        return;
      }

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="Ownership_Transfer_Receipt_${transfer.requestId}.pdf"`
      );

      const doc = reportService.generateReceiptPdf({
        title: "Ownership Transfer & Blockchain Settlement Receipt",
        receiptId: transfer.requestId,
        propertyId: transfer.propertyId,
        jurisdictionKey: transfer.property.jurisdictionKey,
        ownerName: transfer.buyer.fullName, // New Owner
        previousOwnerName: transfer.seller.fullName, // Previous Owner
        surveyNumber: transfer.property.surveyNumber,
        subdivisionNumber: transfer.property.subdivisionNumber,
        area: transfer.property.area,
        areaUnit: transfer.property.areaUnit,
        locationDesc: `${transfer.property.locationDesc}, ${transfer.property.village}`,
        status: transfer.status,
        documentHash: transfer.agreementDocHash || transfer.property.latestDocumentHash || undefined,
        ipfsCID: transfer.agreementCID || transfer.property.latestIpfsCID || undefined,
        blockchainTxHash: transfer.blockchainTxHash || undefined,
        blockNumber: transfer.blockNumber || undefined,
        timestamp: transfer.updatedAt.toLocaleString(),
      });

      doc.pipe(res);
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const reportController = new ReportController();
