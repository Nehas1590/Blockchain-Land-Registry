import { Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../utils/prisma";
import { AuthenticatedRequest, UserRole } from "../types";
import { auditService } from "../services/audit.service";

export class AdminController {
  /**
   * System-wide statistics for Dashboards (all calculated live from real DB)
   */
  async getDashboardStats(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const [
        totalProperties,
        activeProperties,
        flaggedProperties,
        totalUsers,
        totalApplications,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        totalTransfers,
        completedTransfers,
        pendingTransfers,
        totalAlerts,
        openAlerts,
        criticalAlerts,
        recentTransactions,
      ] = await Promise.all([
        prisma.property.count(),
        prisma.property.count({ where: { status: "ACTIVE" } }),
        prisma.property.count({ where: { status: "FLAGGED_DISPUTED" } }),
        prisma.user.count(),
        prisma.registrationApplication.count(),
        prisma.registrationApplication.count({ where: { status: "PENDING_REVIEW" } }),
        prisma.registrationApplication.count({ where: { status: "APPROVED" } }),
        prisma.registrationApplication.count({ where: { status: "REJECTED" } }),
        prisma.ownershipTransferRequest.count(),
        prisma.ownershipTransferRequest.count({ where: { status: "APPROVED_EXECUTED" } }),
        prisma.ownershipTransferRequest.count({ where: { status: { in: ["PENDING_BUYER_ACCEPTANCE", "PENDING_REGISTRAR_REVIEW"] } } }),
        prisma.fraudAlert.count(),
        prisma.fraudAlert.count({ where: { status: "OPEN" } }),
        prisma.fraudAlert.count({ where: { severity: "CRITICAL" } }),
        prisma.blockchainTransaction.findMany({
          take: 5,
          orderBy: { timestamp: "desc" },
        }),
      ]);

      // Distribution by property type
      const propertyTypeDistribution = await prisma.property.groupBy({
        by: ["propertyType"],
        _count: { propertyType: true },
      });

      // Distribution by district
      const districtDistribution = await prisma.property.groupBy({
        by: ["district"],
        _count: { district: true },
      });

      res.json({
        success: true,
        stats: {
          properties: {
            total: totalProperties,
            active: activeProperties,
            flagged: flaggedProperties,
          },
          users: {
            total: totalUsers,
          },
          applications: {
            total: totalApplications,
            pending: pendingApplications,
            approved: approvedApplications,
            rejected: rejectedApplications,
          },
          transfers: {
            total: totalTransfers,
            completed: completedTransfers,
            pending: pendingTransfers,
          },
          fraud: {
            totalAlerts,
            openAlerts,
            criticalAlerts,
          },
          charts: {
            propertyTypes: propertyTypeDistribution.map((item) => ({
              name: item.propertyType,
              count: item._count.propertyType,
            })),
            districts: districtDistribution.map((item) => ({
              name: item.district,
              count: item._count.district,
            })),
          },
          recentTransactions,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * User management: list all users
   */
  async getUsers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { role, search } = req.query;

      const where: any = {};
      if (role) where.role = role as string;
      if (search) {
        where.OR = [
          { fullName: { contains: String(search) } },
          { email: { contains: String(search) } },
          { walletAddress: { contains: String(search) } },
        ];
      }

      const users = await prisma.user.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          walletAddress: true,
          phone: true,
          jurisdiction: true,
          isActive: true,
          createdAt: true,
          _count: {
            select: {
              ownedProperties: true,
              applications: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      res.json({ success: true, count: users.length, users });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Create new Landowner, Buyer, Registrar, or Admin (Admin only)
   */
  async createUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { fullName, email, password, role, phone, jurisdiction, walletAddress } = req.body;

      if (!fullName || !email || !password || !role) {
        res.status(400).json({ success: false, message: "fullName, email, password, and role are required." });
        return;
      }

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        res.status(409).json({ success: false, message: "User with this email already exists." });
        return;
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const generatedWallet =
        walletAddress ||
        "0x" + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("");

      const user = await prisma.user.create({
        data: {
          fullName,
          email,
          passwordHash,
          role,
          phone: phone || null,
          jurisdiction: jurisdiction || "Karnataka",
          walletAddress: generatedWallet,
          isActive: true,
          isVerified: true,
          landCoinBalance: role === UserRole.LANDOWNER ? 25000000 : 15000000,
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          walletAddress: true,
          phone: true,
          jurisdiction: true,
          isActive: true,
          createdAt: true,
        },
      });

      await auditService.recordAudit({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        action: "USER_CREATED_BY_ADMIN",
        affectedRecordType: "User",
        affectedRecordId: user.id,
        reason: `Admin created ${role} user: ${user.fullName} (${user.email})`,
      });

      res.status(201).json({ success: true, message: `New ${role} created successfully.`, user });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Update user status or role (Admin only)
   */
  async updateUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { role, isActive } = req.body;

      const updated = await prisma.user.update({
        where: { id },
        data: {
          role: role || undefined,
          isActive: isActive !== undefined ? Boolean(isActive) : undefined,
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      await auditService.recordAudit({
        actorId: req.user!.id,
        actorRole: req.user!.role,
        action: "USER_MODIFIED_BY_ADMIN",
        affectedRecordType: "User",
        affectedRecordId: updated.id,
        reason: `Role: ${role}, Active: ${isActive}`,
      });

      res.json({ success: true, message: "User updated successfully.", user: updated });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get append-only system audit logs
   */
  async getAuditLogs(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { action, actorRole, limit = 50 } = req.query;

      const where: any = {};
      if (action) where.action = action as string;
      if (actorRole) where.actorRole = actorRole as string;

      const logs = await prisma.auditLog.findMany({
        where,
        take: parseInt(limit as string, 10),
        orderBy: { timestamp: "desc" },
        include: {
          actor: { select: { fullName: true, email: true } },
        },
      });

      res.json({ success: true, count: logs.length, logs });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const adminController = new AdminController();
