import { Response } from "express";
import prisma from "../utils/prisma";
import { AuthenticatedRequest } from "../types";
import { blockchainService } from "../services/blockchain.service";
import { config } from "../config";

export class WalletController {
  /**
   * Get wallet balance, on-chain state, and transaction history for logged-in user
   */
  async getWalletDetails(req: AuthenticatedRequest, res: Response): Promise<void> {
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
          landCoinBalance: true,
        },
      });

      if (!user) {
        res.status(404).json({ success: false, message: "User not found" });
        return;
      }

      // Query on-chain balance if walletAddress exists
      let onChainBalance = "0";
      if (user.walletAddress) {
        try {
          onChainBalance = await blockchainService.getLandCoinBalance(user.walletAddress);
        } catch (err: any) {
          console.warn("Could not query on-chain balance:", err.message);
        }
      }

      // Fetch transaction history with complete counterparty and property details
      const transactions = await prisma.landCoinTransaction.findMany({
        where: {
          OR: [
            { fromUserId: user.id },
            { toUserId: user.id },
            ...(user.walletAddress ? [{ fromWallet: user.walletAddress }, { toWallet: user.walletAddress }] : []),
          ],
        },
        include: {
          fromUser: {
            select: {
              id: true,
              fullName: true,
              email: true,
              walletAddress: true,
              role: true,
            },
          },
          toUser: {
            select: {
              id: true,
              fullName: true,
              email: true,
              walletAddress: true,
              role: true,
            },
          },
          transferRequest: {
            include: {
              property: {
                select: {
                  id: true,
                  propertyTitle: true,
                  surveyNumber: true,
                  district: true,
                  taluk: true,
                  village: true,
                },
              },
              seller: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  walletAddress: true,
                },
              },
              buyer: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  walletAddress: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      });

      // Pending payments for buyer
      const pendingPayments = await prisma.ownershipTransferRequest.findMany({
        where: {
          buyerId: user.id,
          paymentStatus: "AWAITING_PAYMENT",
        },
        include: {
          property: true,
          seller: { select: { id: true, fullName: true, email: true, walletAddress: true } },
        },
      });

      res.json({
        success: true,
        wallet: {
          address: user.walletAddress || "0xNotConnected",
          balance: user.landCoinBalance,
          onChainBalance,
          tokenSymbol: "LDC",
          tokenName: "LandCoin",
          exchangeRate: "1 LDC = ₹1.00 (Demo Value)",
          contractAddress: config.landCoinAddress,
          escrowAddress: config.landEscrowAddress,
          isDemoToken: true,
        },
        pendingPayments,
        transactions,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Request test LandCoin (LDC) tokens from demo faucet
   */
  async requestFaucet(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { amount } = req.body;
      const claimAmount = Math.min(Math.max(parseFloat(amount) || 5000000, 100000), 10000000); // Between 100k and 10M

      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
      });

      if (!user) {
        res.status(404).json({ success: false, message: "User not found" });
        return;
      }

      const walletAddr = user.walletAddress || `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;

      // Call faucet on blockchain / simulated
      const { txHash, blockNumber } = await blockchainService.faucetMint(walletAddr, claimAmount);

      // Update user in DB
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: {
          walletAddress: walletAddr,
          landCoinBalance: { increment: claimAmount },
        },
      });

      // Record transaction
      const coinTx = await prisma.landCoinTransaction.create({
        data: {
          txHash,
          toUserId: user.id,
          fromWallet: "0x0000000000000000000000000000000000000000",
          toWallet: walletAddr,
          amount: claimAmount,
          txType: "FAUCET_MINT",
          status: "CONFIRMED",
          blockNumber,
          note: `Claimed ₹${claimAmount.toLocaleString()} LandCoin (LDC) demo tokens from test faucet`,
        },
      });

      res.json({
        success: true,
        message: `Successfully received ₹${claimAmount.toLocaleString()} LandCoin (LDC) demo tokens!`,
        newBalance: updatedUser.landCoinBalance,
        transaction: coinTx,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const walletController = new WalletController();
