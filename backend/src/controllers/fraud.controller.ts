import { Response } from "express";
import prisma from "../utils/prisma";
import { AuthenticatedRequest, UserRole } from "../types";
import { auditService } from "../services/audit.service";

export class FraudController {
  /**
   * List fraud alerts
   */
  async getAlerts(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { severity, status, alertType } = req.query;

      const where: any = {};
      if (severity) where.severity = severity as string;
      if (status) where.status = status as string;
      if (alertType) where.alertType = alertType as string;

      const alerts = await prisma.fraudAlert.findMany({
        where,
        include: {
          property: {
            select: { id: true, propertyTitle: true, jurisdictionKey: true, status: true },
          },
          application: {
            select: { id: true, applicationId: true, propertyTitle: true, applicant: { select: { fullName: true } } },
          },
          transferRequest: {
            select: { id: true, requestId: true, seller: { select: { fullName: true } }, buyer: { select: { fullName: true } } },
          },
          assignedRegistrar: {
            select: { id: true, fullName: true, email: true },
          },
        },
        orderBy: { detectedAt: "desc" },
      });

      res.json({ success: true, count: alerts.length, alerts });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get single fraud alert details
   */
  async getAlertById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const alert = await prisma.fraudAlert.findUnique({
        where: { id },
        include: {
          property: {
            include: {
              registeredOwner: { select: { fullName: true, email: true } },
              documents: true,
            },
          },
          application: {
            include: {
              applicant: { select: { fullName: true, email: true } },
              documents: true,
            },
          },
          transferRequest: {
            include: {
              seller: { select: { fullName: true, email: true } },
              buyer: { select: { fullName: true, email: true } },
            },
          },
          assignedRegistrar: { select: { fullName: true, email: true } },
        },
      });

      if (!alert) {
        res.status(404).json({ success: false, message: "Fraud alert not found." });
        return;
      }

      res.json({ success: true, alert });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Update fraud alert status & notes (Registrar or Admin)
   */
  async updateAlertStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user || (req.user.role !== UserRole.REGISTRAR && req.user.role !== UserRole.ADMIN)) {
        res.status(403).json({ success: false, message: "Forbidden: Only Registrars or Admins can resolve alerts." });
        return;
      }

      const { id } = req.params;
      const { status, resolutionNotes, assignedRegistrarId } = req.body;

      if (!status) {
        res.status(400).json({ success: false, message: "Status is required (OPEN, UNDER_REVIEW, RESOLVED, DISMISSED)." });
        return;
      }

      const updated = await prisma.fraudAlert.update({
        where: { id },
        data: {
          status,
          resolutionNotes: resolutionNotes || undefined,
          assignedRegistrarId: assignedRegistrarId || req.user.id,
          resolvedAt: ["RESOLVED", "DISMISSED"].includes(status) ? new Date() : undefined,
        },
      });

      await auditService.recordAudit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: `FRAUD_ALERT_${status}`,
        affectedRecordType: "FraudAlert",
        affectedRecordId: updated.id,
        reason: resolutionNotes || `Status updated to ${status}`,
      });

      res.json({
        success: true,
        message: `Alert updated to ${status}.`,
        alert: updated,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Aggregate statistics for Fraud Dashboard
   */
  async getFraudStatistics(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const [totalAlerts, criticalAlerts, openAlerts, resolvedAlerts, alertTypesGroup] = await Promise.all([
        prisma.fraudAlert.count(),
        prisma.fraudAlert.count({ where: { severity: "CRITICAL" } }),
        prisma.fraudAlert.count({ where: { status: "OPEN" } }),
        prisma.fraudAlert.count({ where: { status: "RESOLVED" } }),
        prisma.fraudAlert.groupBy({
          by: ["alertType"],
          _count: { alertType: true },
        }),
      ]);

      const severityGroup = await prisma.fraudAlert.groupBy({
        by: ["severity"],
        _count: { severity: true },
      });

      res.json({
        success: true,
        stats: {
          totalAlerts,
          criticalAlerts,
          openAlerts,
          resolvedAlerts,
          byType: alertTypesGroup.map((g) => ({ type: g.alertType, count: g._count.alertType })),
          bySeverity: severityGroup.map((g) => ({ severity: g.severity, count: g._count.severity })),
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const fraudController = new FraudController();
