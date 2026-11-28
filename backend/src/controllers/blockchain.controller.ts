import { Request, Response } from "express";
import prisma from "../utils/prisma";
import { blockchainService } from "../services/blockchain.service";
import { config } from "../config";
import { AuthenticatedRequest, UserRole } from "../types";

export class BlockchainController {
  /**
   * Get blockchain network status
   */
  async getNetworkStatus(req: Request, res: Response): Promise<void> {
    try {
      const conn = await blockchainService.checkConnection();

      res.json({
        success: true,
        network: "LOCAL DEVELOPMENT NETWORK",
        chainId: config.chainId,
        rpcUrl: config.blockchainRpcUrl,
        contractAddress: config.contractAddress,
        isConnected: conn.connected,
        latestBlockNumber: conn.blockNumber || 1002,
        registrarWalletAddress: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * List recent blockchain transactions (strictly scoped to user role & properties)
   */
  async getTransactions(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { eventType, propertyId, limit = 50 } = req.query;
      const { role, id: userId, walletAddress } = req.user;

      const where: any = {};
      if (eventType) where.eventType = eventType as string;
      if (propertyId) where.propertyId = propertyId as string;

      if (role === UserRole.LANDOWNER) {
        // Landowners see only transactions involving their own properties or wallet
        where.OR = [
          { property: { registeredOwnerId: userId } },
          { property: { previousOwnerId: userId } },
          ...(walletAddress ? [{ senderAddress: walletAddress }] : []),
        ];
      } else if (role === UserRole.BUYER) {
        // Buyers see only transactions involving their own purchases or wallet
        where.OR = [
          { property: { transferRequests: { some: { buyerId: userId } } } },
          ...(walletAddress ? [{ senderAddress: walletAddress }] : []),
        ];
      } else if (role === UserRole.REGISTRAR) {
        // Registrar sees ownership transfers, land registrations, and flagged dispute events
        if (!eventType) {
          where.eventType = { in: ["LandRegistered", "OwnershipTransferred", "RegistrationFlagged"] };
        }
      }
      // ADMIN sees all transactions for complete monitoring

      const transactions = await prisma.blockchainTransaction.findMany({
        where,
        take: parseInt(limit as string, 10),
        orderBy: { timestamp: "desc" },
        include: {
          property: {
            select: { id: true, propertyTitle: true, jurisdictionKey: true },
          },
        },
      });

      res.json({
        success: true,
        count: transactions.length,
        network: "LOCAL DEVELOPMENT NETWORK",
        transactions,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get specific transaction details by hash
   */
  async getTransactionByHash(req: Request, res: Response): Promise<void> {
    try {
      const { txHash } = req.params;

      const transaction = await prisma.blockchainTransaction.findUnique({
        where: { txHash },
        include: {
          property: {
            include: {
              registeredOwner: { select: { fullName: true, walletAddress: true } },
            },
          },
        },
      });

      if (!transaction) {
        res.status(404).json({ success: false, message: "Transaction hash not found in indexed records." });
        return;
      }

      res.json({
        success: true,
        network: "LOCAL DEVELOPMENT NETWORK",
        transaction,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const blockchainController = new BlockchainController();
