import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { ethers } from "ethers";
import prisma from "../utils/prisma";
import { signToken } from "../utils/jwt";
import { AuthenticatedRequest, UserRole } from "../types";
import { auditService } from "../services/audit.service";

export class AuthController {
  /**
   * User Registration
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { fullName, email, password, role, phone, jurisdiction } = req.body;

      if (!fullName || !email || !password || !role) {
        res.status(400).json({
          success: false,
          message: "Please provide fullName, email, password, and role.",
        });
        return;
      }

      // Check existing email
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (existingUser) {
        res.status(409).json({
          success: false,
          message: "An account with this email address already exists.",
        });
        return;
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // Deterministic or generated wallet address
      const randomWallet = ethers.Wallet.createRandom();

      const newUser = await prisma.user.create({
        data: {
          fullName,
          email: email.toLowerCase(),
          passwordHash,
          role: role as string,
          phone: phone || null,
          jurisdiction: jurisdiction || "Karnataka",
          walletAddress: randomWallet.address,
        },
      });

      // Audit log
      await auditService.recordAudit({
        actorId: newUser.id,
        actorRole: newUser.role,
        action: "USER_REGISTERED",
        affectedRecordType: "User",
        affectedRecordId: newUser.id,
        reason: `New ${newUser.role} user account created`,
      });

      // Issue token
      const token = signToken({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role as UserRole,
        fullName: newUser.fullName,
        walletAddress: newUser.walletAddress,
      });

      res.status(201).json({
        success: true,
        message: "Account registered successfully.",
        token,
        user: {
          id: newUser.id,
          fullName: newUser.fullName,
          email: newUser.email,
          role: newUser.role,
          walletAddress: newUser.walletAddress,
          jurisdiction: newUser.jurisdiction,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * User Login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({
          success: false,
          message: "Please provide email and password.",
        });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (!user) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
        return;
      }

      const token = signToken({
        id: user.id,
        email: user.email,
        role: user.role as UserRole,
        fullName: user.fullName,
        walletAddress: user.walletAddress,
      });

      await auditService.recordAudit({
        actorId: user.id,
        actorRole: user.role,
        action: "USER_LOGIN",
        affectedRecordType: "User",
        affectedRecordId: user.id,
        reason: "User logged into system",
      });

      res.json({
        success: true,
        message: "Login successful.",
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          walletAddress: user.walletAddress,
          jurisdiction: user.jurisdiction,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Current Authenticated User Profile
   */
  async getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          walletAddress: true,
          phone: true,
          jurisdiction: true,
          isActive: true,
          isVerified: true,
          createdAt: true,
        },
      });

      if (!user) {
        res.status(404).json({ success: false, message: "User not found" });
        return;
      }

      res.json({ success: true, user });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Demo Accounts List for one-click reviewer evaluation
   */

  /**
   * Registered Landowner and Buyer Accounts
   */
  async getDemoAccounts(req: Request, res: Response): Promise<void> {
    try {
      const users = await prisma.user.findMany({
        where: {
          role: {
            in: ["LANDOWNER", "BUYER", "REGISTRAR", "ADMIN"],
          },
          isActive: true,
          NOT: {
            email: { contains: "179" },
          },
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
        },
        orderBy: {
          fullName: "asc",
        },
      });

      res.json({
        success: true,
        accounts: users,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }
}

export const authController = new AuthController();
