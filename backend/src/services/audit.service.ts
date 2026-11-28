import prisma from "../utils/prisma";

export class AuditService {
  /**
   * Records an immutable event in the audit trail.
   */
  async recordAudit(params: {
    actorId?: string | null;
    actorRole?: string;
    action: string;
    affectedRecordType: string;
    affectedRecordId?: string | null;
    reason?: string | null;
    ipAddress?: string;
    txHash?: string | null;
  }) {
    try {
      return await prisma.auditLog.create({
        data: {
          actorId: params.actorId || null,
          actorRole: params.actorRole || "SYSTEM",
          action: params.action,
          affectedRecordType: params.affectedRecordType,
          affectedRecordId: params.affectedRecordId || null,
          reason: params.reason || null,
          ipAddress: params.ipAddress || "127.0.0.1",
          txHash: params.txHash || null,
        },
      });
    } catch (err: any) {
      console.error("Failed to write audit log:", err);
    }
  }
}

export const auditService = new AuditService();
