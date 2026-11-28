import { Response } from "express";
import prisma from "../utils/prisma";
import { AuthenticatedRequest, FraudRiskLevel, TransferStatus, UserRole } from "../types";
import { generateTransferRequestId, generateAlertId } from "../utils/normalizer";
import { fraudService } from "../services/fraud.service";
import { blockchainService } from "../services/blockchain.service";
import { auditService } from "../services/audit.service";
import { ipfsService } from "../services/ipfs.service";
import { config } from "../config";

export class TransferController {
  /**
   * Initiate ownership transfer request (by current owner)
   */
  async initiateTransfer(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { propertyId, buyerEmailOrWallet, agreedPrice } = req.body;

      if (!propertyId || !buyerEmailOrWallet) {
        res.status(400).json({
          success: false,
          message: "Please provide propertyId and buyerEmailOrWallet.",
        });
        return;
      }

      // 1. Fetch Property
      const property = await prisma.property.findUnique({
        where: { id: propertyId },
        include: { registeredOwner: true },
      });

      if (!property) {
        res.status(404).json({ success: false, message: "Property not found." });
        return;
      }

      // Check current ownership
      if (property.registeredOwnerId !== req.user.id && req.user.role !== UserRole.ADMIN) {
        res.status(403).json({
          success: false,
          message: "Forbidden: You are not the registered owner of this property.",
        });
        return;
      }

      // 2. Resolve Buyer
      const buyer = await prisma.user.findFirst({
        where: {
          OR: [
            { email: buyerEmailOrWallet.toLowerCase() },
            { walletAddress: buyerEmailOrWallet },
            { id: buyerEmailOrWallet },
          ],
        },
      });

      if (!buyer) {
        res.status(404).json({
          success: false,
          message: `Buyer with identifier '${buyerEmailOrWallet}' not found. Buyer must have a registered account.`,
        });
        return;
      }

      if (buyer.id === req.user.id) {
        res.status(400).json({
          success: false,
          message: "Integrity violation: You cannot transfer property to yourself.",
        });
        return;
      }

      // 3. Process optional agreement document upload
      const file = req.file;
      let agreementHash: string | undefined;
      let agreementCID: string | undefined;

      if (file) {
        const ipfsResult = await ipfsService.uploadFile(file.buffer, file.originalname, file.mimetype);
        agreementHash = ipfsResult.sha256Hash;
        agreementCID = ipfsResult.cid;
      }

      // 4. Run Fraud & Concurrency Screening
      const screening = await fraudService.screenTransferRequest({
        propertyId,
        sellerId: req.user.id,
        buyerId: buyer.id,
        buyerWallet: buyer.walletAddress || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        agreementDocHash: agreementHash,
      });

      if (!screening.allowed && screening.riskLevel === FraudRiskLevel.CRITICAL_CONFLICT) {
        // Record fraud alerts
        for (const alertItem of screening.alertsToCreate) {
          await prisma.fraudAlert.create({
            data: {
              alertId: generateAlertId(),
              propertyId: property.id,
              alertType: alertItem.alertType,
              severity: alertItem.severity,
              detectionReason: alertItem.detectionReason,
              riskScoreImpact: alertItem.riskScoreImpact,
              status: "OPEN",
            },
          });
        }

        // Audit log
        await auditService.recordAudit({
          actorId: req.user.id,
          actorRole: req.user.role,
          action: "FRAUDULENT_TRANSFER_BLOCKED",
          affectedRecordType: "Property",
          affectedRecordId: property.id,
          reason: screening.reasons.join(" | "),
        });

        res.status(409).json({
          success: false,
          message: "Transfer request blocked by fraud detection engine.",
          fraudRiskLevel: screening.riskLevel,
          reasons: screening.reasons,
        });
        return;
      }

      const requestId = generateTransferRequestId();

      // 5. Create Transfer Request
      const transferPrice = agreedPrice ? parseFloat(agreedPrice) : (property.askingPrice || 5000000);
      const transferRequest = await prisma.ownershipTransferRequest.create({
        data: {
          requestId,
          propertyId,
          sellerId: req.user.id,
          buyerId: buyer.id,
          buyerWallet: buyer.walletAddress || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
          agreedPrice: transferPrice,
          escrowAmount: transferPrice,
          paymentStatus: "AWAITING_PAYMENT",
          status: "PENDING_BUYER_ACCEPTANCE",
          fraudRiskLevel: screening.riskLevel,
          fraudRiskScore: screening.riskScore,
          conflictExplanation: screening.reasons.length > 0 ? screening.reasons.join(" | ") : null,
          agreementDocHash: agreementHash || null,
          agreementCID: agreementCID || null,
        },
      });

      // Notify Buyer
      await prisma.notification.create({
        data: {
          userId: buyer.id,
          title: "Ownership Transfer Request Received",
          message: `${property.registeredOwner.fullName} has initiated an ownership transfer request for property ${property.propertyTitle} (${property.id}).`,
          type: "INFO",
          link: `/transfers/${transferRequest.id}`,
        },
      });

      // Audit log
      await auditService.recordAudit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: "TRANSFER_INITIATED",
        affectedRecordType: "OwnershipTransferRequest",
        affectedRecordId: transferRequest.id,
        reason: `Transfer initiated to buyer ${buyer.fullName}`,
      });

      res.status(201).json({
        success: true,
        message: "Ownership transfer request created successfully. Awaiting buyer acceptance.",
        transferRequest,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Buyer submits a purchase request / transfer offer to registered owner
   */
  async buyerRequestPurchase(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { propertyId, agreedPrice, notes } = req.body;

      if (!propertyId) {
        res.status(400).json({ success: false, message: "propertyId is required." });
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

      if (property.registeredOwnerId === req.user.id) {
        res.status(400).json({
          success: false,
          message: "You are already the recorded owner of this property.",
        });
        return;
      }

      if (property.status === "FLAGGED_DISPUTED" || property.isDisputed) {
        res.status(400).json({
          success: false,
          message: "Transfer purchase request rejected: Property is currently under dispute or frozen.",
        });
        return;
      }

      // Check active transfers
      const existing = await prisma.ownershipTransferRequest.findFirst({
        where: {
          propertyId,
          buyerId: req.user.id,
          status: { in: ["PENDING_SELLER_SELECTION", "PENDING_BUYER_ACCEPTANCE", "PENDING_REGISTRAR_REVIEW", "UNDER_INVESTIGATION"] },
        },
      });

      if (existing) {
        res.status(400).json({
          success: false,
          message: "You already have an active pending purchase/transfer request for this property.",
        });
        return;
      }

      const file = req.file;
      let agreementHash: string | undefined;
      let agreementCID: string | undefined;

      if (file) {
        const ipfsResult = await ipfsService.uploadFile(file.buffer, file.originalname, file.mimetype);
        agreementHash = ipfsResult.sha256Hash;
        agreementCID = ipfsResult.cid;
      }

      const requestId = generateTransferRequestId();

      const transferRequest = await prisma.ownershipTransferRequest.create({
        data: {
          requestId,
          propertyId,
          sellerId: property.registeredOwnerId,
          buyerId: req.user.id,
          buyerWallet: req.user.walletAddress || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
          agreedPrice: agreedPrice ? parseFloat(agreedPrice) : (property.askingPrice || null),
          status: "PENDING_SELLER_SELECTION",
          fraudRiskLevel: "LOW_RISK",
          fraudRiskScore: 0,
          conflictExplanation: notes || "Direct purchase application submitted by verified buyer",
          agreementDocHash: agreementHash || null,
          agreementCID: agreementCID || null,
        },
      });

      // Notify owner
      const offerPriceDisplay = agreedPrice ? `₹${parseFloat(agreedPrice).toLocaleString()}` : (property.askingPrice ? `₹${property.askingPrice.toLocaleString()}` : "Market Offer");
      await prisma.notification.create({
        data: {
          userId: property.registeredOwnerId,
          title: "🤝 New Purchase Offer Received",
          message: `Buyer ${req.user.fullName} has offered ${offerPriceDisplay} for your property '${property.propertyTitle}'. Review all competing buyer offers on the Transfers page and select your chosen buyer.`,
          type: "INFO",
          link: `/transfers`,
        },
      });

      // Notify buyer
      await prisma.notification.create({
        data: {
          userId: req.user.id,
          title: "Purchase Request Submitted",
          message: `Your purchase offer of ${offerPriceDisplay} for '${property.propertyTitle}' has been submitted. The landowner will review all incoming offers and choose a buyer.`,
          type: "SUCCESS",
          link: `/transfers`,
        },
      });

      // Audit log
      await auditService.recordAudit({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: "BUYER_PURCHASE_REQUEST",
        affectedRecordType: "OwnershipTransferRequest",
        affectedRecordId: transferRequest.id,
        reason: `Buyer purchase application for ${property.propertyTitle}`,
      });

      res.status(201).json({
        success: true,
        message: "Purchase request submitted successfully. It has been routed to the registrar queue and current owner.",
        transferRequest,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Buyer accepts or rejects transfer request
   */
  async buyerResponse(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { id } = req.params;
      const { action, reason } = req.body; // action: 'ACCEPT' or 'REJECT'

      if (!action || !["ACCEPT", "REJECT"].includes(action)) {
        res.status(400).json({ success: false, message: "Action must be ACCEPT or REJECT." });
        return;
      }

      const request = await prisma.ownershipTransferRequest.findUnique({
        where: { id },
        include: {
          seller: true,
          buyer: true,
          property: true,
        },
      });

      if (!request) {
        res.status(404).json({ success: false, message: "Transfer request not found." });
        return;
      }

      if (request.buyerId !== req.user.id) {
        res.status(403).json({ success: false, message: "Only the designated buyer can respond to this request." });
        return;
      }

      if (request.status !== "PENDING_BUYER_ACCEPTANCE") {
        res.status(400).json({
          success: false,
          message: `Cannot respond: Request is currently in status '${request.status}'.`,
        });
        return;
      }

      if (action === "ACCEPT") {
        const escrowAmt = request.agreedPrice || request.property.askingPrice || 5000000;
        const updated = await prisma.ownershipTransferRequest.update({
          where: { id },
          data: {
            status: "PENDING_REGISTRAR_REVIEW",
            paymentStatus: "AWAITING_PAYMENT",
            escrowAmount: escrowAmt,
          },
        });

        // Notify Buyer to lock payment in Escrow
        await prisma.notification.create({
          data: {
            userId: request.buyerId,
            title: "Please Lock Payment into Escrow",
            message: `You have accepted the transfer for '${request.property.propertyTitle}'. Please confirm and lock your payment of ₹${escrowAmt.toLocaleString()} LDC into Escrow.`,
            type: "INFO",
            link: "/wallet",
          },
        });

        // Notify Seller
        await prisma.notification.create({
          data: {
            userId: request.sellerId,
            title: "Buyer Accepted Transfer Request",
            message: `Buyer ${request.buyer.fullName} has accepted the transfer request for ${request.property.propertyTitle}. Awaiting buyer's LandCoin escrow deposit.`,
            type: "SUCCESS",
            link: `/transfers`,
          },
        });

        res.json({
          success: true,
          message: "Transfer request accepted. Awaiting buyer LandCoin escrow deposit.",
          transferRequest: updated,
          escrowAmount: escrowAmt,
        });
      } else {
        const updated = await prisma.ownershipTransferRequest.update({
          where: { id },
          data: {
            status: "REJECTED",
            rejectionReason: reason || "Rejected by buyer",
          },
        });

        await prisma.notification.create({
          data: {
            userId: request.sellerId,
            title: "Buyer Declined Transfer Request",
            message: `Buyer ${request.buyer.fullName} has declined the transfer request: ${reason || "No reason specified."}`,
            type: "WARNING",
            link: `/transfers/${request.id}`,
          },
        });

        res.json({
          success: true,
          message: "Transfer request rejected.",
          transferRequest: updated,
        });
      }
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
  async sellerResponse(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { id } = req.params;
      const { reason } = req.body;
      const action = req.body.action?.toString().trim().toUpperCase();

      if (!action || !["ACCEPT", "REJECT"].includes(action)) {
        res.status(400).json({
          success: false,
          message: "Action must be ACCEPT or REJECT.",
        });
        return;
      }

      const request = await prisma.ownershipTransferRequest.findUnique({
        where: { id },
        include: {
          seller: true,
          buyer: true,
          property: true,
        },
      });

      if (!request) {
        res.status(404).json({
          success: false,
          message: "Purchase request not found.",
        });
        return;
      }

      if (request.sellerId !== req.user.id && req.user.role !== UserRole.ADMIN) {
        res.status(403).json({
          success: false,
          message: `Only the registered landowner (${request.seller.fullName}) or an administrator can respond to this offer.`,
        });
        return;
      }

      if (request.status !== "PENDING_SELLER_SELECTION") {
        res.status(400).json({
          success: false,
          message: `This purchase offer is already in '${request.status}' status and cannot be modified.`,
        });
        return;
      }

      if (action === "REJECT") {
        const updated = await prisma.ownershipTransferRequest.update({
          where: { id },
          data: {
            status: "REJECTED",
            rejectionReason: reason || "Declined by landowner.",
          },
        });

        await prisma.notification.create({
          data: {
            userId: request.buyerId,
            title: "Purchase Offer Declined",
            message: `The landowner has declined your purchase offer for '${request.property.propertyTitle}'.`,
            type: "WARNING",
            link: "/transfers",
          },
        });

        res.json({
          success: true,
          message: "Buyer offer declined successfully.",
          transferRequest: updated,
        });
        return;
      }

      // Find competing pending buyer offers for this parcel to notify them of automatic decline
      const otherPendingOffers = await prisma.ownershipTransferRequest.findMany({
        where: {
          propertyId: request.propertyId,
          id: { not: id },
          status: "PENDING_SELLER_SELECTION",
        },
        select: {
          id: true,
          buyerId: true,
        },
      });

      // Calculate escrow settlement consideration (1 LDC = ₹1 INR demo value)
      const agreedEscrowAmount = request.agreedPrice || request.property.askingPrice || 5000000;

      const result = await prisma.$transaction(async (tx) => {
        const selectedWhere: any = {
          id,
          status: "PENDING_SELLER_SELECTION",
        };
        if (req.user!.role !== UserRole.ADMIN) {
          selectedWhere.sellerId = req.user!.id;
        }

        const selected = await tx.ownershipTransferRequest.updateMany({
          where: selectedWhere,
          data: {
            status: "PENDING_REGISTRAR_REVIEW",
            paymentStatus: "AWAITING_PAYMENT",
            escrowAmount: agreedEscrowAmount,
          },
        });

        if (selected.count !== 1) {
          throw new Error("This request has already been processed.");
        }

        const rejected = await tx.ownershipTransferRequest.updateMany({
          where: {
            propertyId: request.propertyId,
            id: { not: id },
            status: "PENDING_SELLER_SELECTION",
          },
          data: {
            status: "REJECTED",
            rejectionReason: "Another buyer was selected by the landowner.",
          },
        });

        const updated = await tx.ownershipTransferRequest.findUnique({
          where: { id },
        });

        return { updated, rejected };
      });

      // Create escrow record on blockchain / simulated ledger
      try {
        await blockchainService.createEscrowOnChain({
          transferRequestId: request.requestId,
          propertyId: request.propertyId,
          buyerWallet: request.buyerWallet || request.buyer.walletAddress || "0xBuyer",
          sellerWallet: request.seller.walletAddress || "0xSeller",
          amount: agreedEscrowAmount,
        });
      } catch (escrowErr: any) {
        console.warn("createEscrowOnChain warning:", escrowErr.message);
      }

      // 1. Notify the winning buyer to deposit into Escrow
      await prisma.notification.create({
        data: {
          userId: request.buyerId,
          title: "🎉 Purchase Offer Accepted! Awaiting Payment",
          message: `The landowner has accepted your purchase offer of ₹${agreedEscrowAmount.toLocaleString()} for '${request.property.propertyTitle}'. Please lock payment into LandCoin Escrow to finalize registration.`,
          type: "SUCCESS",
          link: "/transfers",
        },
      });

      // 2. Notify all outbid competing buyers that their offers were automatically declined
      for (const other of otherPendingOffers) {
        await prisma.notification.create({
          data: {
            userId: other.buyerId,
            title: "Purchase Offer Declined",
            message: `Your purchase offer for '${request.property.propertyTitle}' was declined because the landowner selected another buyer's offer.`,
            type: "WARNING",
            link: "/transfers",
          },
        });
      }

      // 3. Notify Registrars that transfer is waiting for buyer payment & deed review
      const registrars = await prisma.user.findMany({
        where: { role: UserRole.REGISTRAR, isActive: true },
        select: { id: true },
      });
      for (const reg of registrars) {
        await prisma.notification.create({
          data: {
            userId: reg.id,
            title: "🏛️ Ownership Transfer Accepted: Escrow Awaiting Deposit",
            message: `Landowner ${req.user.fullName} accepted ${request.buyer.fullName}'s offer of ₹${agreedEscrowAmount.toLocaleString()} for '${request.property.propertyTitle}'. Pending buyer escrow payment lock.`,
            type: "INFO",
            link: `/transfers`,
          },
        });
      }

      // 4. Notify Landowner about successful selection
      await prisma.notification.create({
        data: {
          userId: req.user.id,
          title: "✅ Buyer Selected Successfully",
          message: `You have successfully selected ${request.buyer.fullName} for '${request.property.propertyTitle}'. All competing offers have been automatically declined. Awaiting buyer's LandCoin escrow deposit.`,
          type: "SUCCESS",
          link: `/transfers`,
        },
      });

      res.json({
        success: true,
        message: "Buyer selected. Transfer request queued and awaiting buyer LandCoin escrow deposit.",
        transferRequest: result.updated,
        otherRequestsRejected: result.rejected.count,
        escrowAmount: agreedEscrowAmount,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }

  /**
   * Buyer confirms payment and locks LandCoin (LDC) into Escrow Smart Contract
   */
  async buyerConfirmPayment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { id } = req.params;

      const request = await prisma.ownershipTransferRequest.findUnique({
        where: { id },
        include: {
          property: true,
          seller: true,
          buyer: true,
        },
      });

      if (!request) {
        res.status(404).json({ success: false, message: "Transfer request not found." });
        return;
      }

      if (request.buyerId !== req.user.id && req.user.role !== UserRole.ADMIN) {
        res.status(403).json({
          success: false,
          message: "Only the designated buyer or an administrator can confirm payment for this offer.",
        });
        return;
      }

      if (request.paymentStatus !== "AWAITING_PAYMENT") {
        res.status(400).json({
          success: false,
          message: `Payment cannot be processed. Current payment status is '${request.paymentStatus}'.`,
        });
        return;
      }

      const escrowAmount = request.escrowAmount || request.agreedPrice || request.property.askingPrice || 5000000;

      // Check buyer's LandCoin balance
      const buyerUser = await prisma.user.findUnique({
        where: { id: request.buyerId },
      });

      if (!buyerUser || buyerUser.landCoinBalance < escrowAmount) {
        const currentBal = buyerUser?.landCoinBalance || 0;
        res.status(400).json({
          success: false,
          message: `Insufficient LandCoin balance (Required: ₹${escrowAmount.toLocaleString()} LDC, Available: ₹${currentBal.toLocaleString()} LDC). Use the LandCoin Faucet in your Wallet to claim demo tokens.`,
        });
        return;
      }

      // Execute on-chain / simulated escrow lock
      let lockTxHash = "";
      let blockNumber = 1047;
      try {
        const lockResult = await blockchainService.lockEscrowPaymentOnChain(
          request.requestId,
          request.buyerWallet || buyerUser.walletAddress || "0xBuyer"
        );
        lockTxHash = lockResult.txHash;
        blockNumber = lockResult.blockNumber;
      } catch (chainErr: any) {
        console.warn("lockEscrowPayment warning:", chainErr.message);
        lockTxHash = `0xescrow_lock_${Date.now()}_${Math.floor(Math.random() * 1000000).toString(16)}`;
      }

      // Atomic DB transaction to deduct balance, update payment status, and record coin transaction
      const updatedTransfer = await prisma.$transaction(async (tx) => {
        // Deduct from buyer
        await tx.user.update({
          where: { id: buyerUser.id },
          data: {
            landCoinBalance: { decrement: escrowAmount },
          },
        });

        // Record LandCoin deposit transaction
        await tx.landCoinTransaction.create({
          data: {
            txHash: lockTxHash,
            fromUserId: buyerUser.id,
            toUserId: null,
            fromWallet: buyerUser.walletAddress || request.buyerWallet || "0xBuyer",
            toWallet: config.landEscrowAddress,
            amount: escrowAmount,
            transferRequestId: request.id,
            propertyId: request.propertyId,
            txType: "ESCROW_DEPOSIT",
            status: "CONFIRMED",
            blockNumber,
            note: `Buyer payment locked into Escrow for property: ${request.property.propertyTitle} (Survey: ${request.property.surveyNumber})`,
          },
        });

        // If transfer was already approved by Registrar (e.g. edge-case approval before payment),
        // release escrow funds to the landowner immediately
        if (request.status === "APPROVED_EXECUTED") {
          const releaseTxHash = `0xescrow_release_${Date.now()}_${Math.floor(Math.random() * 1000000).toString(16)}`;

          // Credit landowner immediately
          await tx.user.update({
            where: { id: request.sellerId },
            data: { landCoinBalance: { increment: escrowAmount } },
          });

          // Record LandCoin release transaction credited to seller
          await tx.landCoinTransaction.create({
            data: {
              txHash: releaseTxHash,
              fromUserId: null,
              toUserId: request.sellerId,
              fromWallet: config.landEscrowAddress,
              toWallet: request.seller.walletAddress || "0xSeller",
              amount: escrowAmount,
              transferRequestId: request.id,
              propertyId: request.propertyId,
              txType: "ESCROW_RELEASE",
              status: "CONFIRMED",
              blockNumber: blockNumber + 1,
              note: `Payment release of ₹${escrowAmount.toLocaleString()} to landowner for sale of Property ID ${request.propertyId}`,
            },
          });

          const updated = await tx.ownershipTransferRequest.update({
            where: { id: request.id },
            data: {
              paymentStatus: "COMPLETED",
              paymentTxHash: lockTxHash,
              escrowReleaseTxHash: releaseTxHash,
              paymentConfirmedAt: new Date(),
            },
          });

          // Notify Landowner (exact required wording)
          await tx.notification.create({
            data: {
              userId: request.sellerId,
              title: "Payment Received!",
              message: `Payment Received! ₹${escrowAmount.toLocaleString()} has been credited to your wallet for the sale of Property ID ${request.propertyId}.`,
              type: "SUCCESS",
              link: "/wallet",
            },
          });

          // Notify Buyer (exact required wording)
          await tx.notification.create({
            data: {
              userId: buyerUser.id,
              title: "Payment Successful!",
              message: `Payment Successful! Your payment for Property ID ${request.propertyId} has been completed.`,
              type: "SUCCESS",
              link: `/properties/${request.propertyId}`,
            },
          });

          return updated;
        }

        // Standard workflow: Update transfer request to PAYMENT_LOCKED
        const updated = await tx.ownershipTransferRequest.update({
          where: { id: request.id },
          data: {
            paymentStatus: "PAYMENT_LOCKED",
            status: "PENDING_REGISTRAR_REVIEW",
            paymentTxHash: lockTxHash,
            paymentConfirmedAt: new Date(),
          },
        });

        // Notify Registrar
        const registrars = await tx.user.findMany({
          where: { role: UserRole.REGISTRAR, isActive: true },
          select: { id: true },
        });
        for (const reg of registrars) {
          await tx.notification.create({
            data: {
              userId: reg.id,
              title: "💰 Escrow Payment Locked: Ready for Deed Approval",
              message: `Buyer ${buyerUser.fullName} has locked ₹${escrowAmount.toLocaleString()} LDC into Escrow for '${request.property.propertyTitle}'. Verify legal deed and settle ownership on blockchain.`,
              type: "INFO",
              link: "/transfers",
            },
          });
        }

        // Notify Seller
        await tx.notification.create({
          data: {
            userId: request.sellerId,
            title: "🔒 Buyer Escrow Deposit Locked",
            message: `Buyer ${buyerUser.fullName} has confirmed payment of ₹${escrowAmount.toLocaleString()} LDC, now securely locked in smart contract escrow. Awaiting Registrar deed validation.`,
            type: "SUCCESS",
            link: "/transfers",
          },
        });

        // Notify Buyer
        await tx.notification.create({
          data: {
            userId: buyerUser.id,
            title: "Payment Locked in Escrow",
            message: `Your payment of ₹${escrowAmount.toLocaleString()} LDC is locked in Escrow (Tx: ${lockTxHash.slice(0, 16)}...). Upon Registrar approval, funds will release to seller and deed will transfer to you.`,
            type: "SUCCESS",
            link: "/transfers",
          },
        });

        return updated;
      });

      res.json({
        success: true,
        message: "Payment successfully locked in Escrow. Queued for Registrar deed approval.",
        transferRequest: updatedTransfer,
        paymentTxHash: lockTxHash,
        escrowAmount,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Registrar review and final execution of transfer on smart contract
   */
  async registrarExecuteTransfer(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user || (req.user.role !== UserRole.REGISTRAR && req.user.role !== UserRole.ADMIN)) {
        res.status(403).json({ success: false, message: "Forbidden: Only Registrars or Admins can execute transfers." });
        return;
      }

      const { id } = req.params;
      const { decision, reason } = req.body; // 'APPROVED' or 'REJECTED'

      if (!decision || !reason) {
        res.status(400).json({ success: false, message: "Decision and reason are required." });
        return;
      }

      const request = await prisma.ownershipTransferRequest.findUnique({
        where: { id },
        include: {
          property: { include: { registeredOwner: true } },
          seller: true,
          buyer: true,
        },
      });

      if (!request) {
        res.status(404).json({ success: false, message: "Transfer request not found." });
        return;
      }

      // Self-approval prevention
      if (request.sellerId === req.user.id || request.buyerId === req.user.id) {
        res.status(403).json({
          success: false,
          message: "Integrity conflict: Registrar cannot approve a transfer in which they are seller or buyer.",
        });
        return;
      }

      if (request.status !== "PENDING_REGISTRAR_REVIEW" && request.status !== "UNDER_INVESTIGATION") {
        res.status(400).json({
          success: false,
          message: `Cannot execute transfer in status '${request.status}'.`,
        });
        return;
      }

      if (decision === "APPROVED") {
        // Enforce payment lock before approval
        if (request.paymentStatus === "AWAITING_PAYMENT") {
          res.status(400).json({
            success: false,
            message: "Cannot approve transfer: Buyer has not yet deposited payment into Escrow. The agreed purchase consideration must be locked in Escrow before Registrar approval.",
          });
          return;
        }

        // Enforce concurrency race condition prevention (Scenario 4)
        // Use a Prisma transaction with immediate fresh check of property status
        const executionResult = await prisma.$transaction(async (tx) => {
          const freshProperty = await tx.property.findUnique({
            where: { id: request.propertyId },
          });

          if (!freshProperty || freshProperty.registeredOwnerId !== request.sellerId) {
            throw new Error("Concurrency Conflict: Current registered owner does not match seller in this request.");
          }

          if (freshProperty.status !== "ACTIVE") {
            throw new Error(`Property is not in ACTIVE state (current status: ${freshProperty.status}).`);
          }

          // Commit to Blockchain
          const newDocHash = request.agreementDocHash || freshProperty.latestDocumentHash || "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
          const newCID = request.agreementCID || freshProperty.latestIpfsCID || "QmLocalTransferCID";
          const buyerWallet = request.buyer.walletAddress || request.buyerWallet;

          let txHash = "";
          let blockNumber = 1002;

          try {
            const chainResult = await blockchainService.transferOwnershipOnChain({
              propertyId: request.propertyId,
              newOwnerWallet: buyerWallet,
              newDocumentHash: newDocHash,
              newIpfsCID: newCID,
              txRef: request.requestId,
            });
            txHash = chainResult.txHash;
            blockNumber = chainResult.blockNumber;
          } catch (chainErr: any) {
            console.warn("Blockchain transfer warning (simulated mode):", chainErr.message);
            txHash = `0xsimulated_transfer_${Date.now()}`;
          }

          // 1. Update Property current owner and previous owner
          const updatedProperty = await tx.property.update({
            where: { id: request.propertyId },
            data: {
              previousOwnerId: request.sellerId,
              registeredOwnerId: request.buyerId,
              isListedForSale: false,
              askingPrice: null,
              currentOwnerWallet: buyerWallet,
              latestDocumentHash: newDocHash,
              latestIpfsCID: newCID,
              blockchainTxHash: txHash,
              blockNumber,
            },
          });

          // 2. Append immutable OwnershipRecord
          await tx.ownershipRecord.create({
            data: {
              propertyId: request.propertyId,
              fromOwnerId: request.sellerId,
              toOwnerId: request.buyerId,
              fromWallet: request.seller.walletAddress || "0xSeller",
              toWallet: buyerWallet,
              transferRequestId: request.id,
              blockchainTxHash: txHash,
              blockNumber,
              documentHash: newDocHash,
              ipfsCID: newCID,
              transactionRef: request.requestId,
            },
          });

          // 3. Update Transfer Request to APPROVED_EXECUTED & Settle Escrow
          let escrowReleaseTxHash: string | undefined;
          const escrowAmt = request.escrowAmount || request.agreedPrice || 0;

          if (request.paymentStatus === "PAYMENT_LOCKED" || request.paymentStatus === "AWAITING_REGISTRAR_APPROVAL") {
            try {
              const relResult = await blockchainService.releaseEscrowOnChain(
                request.requestId,
                `Registrar deed approval by ${req.user!.fullName}`
              );
              escrowReleaseTxHash = relResult.txHash;
            } catch (relErr: any) {
              console.warn("releaseEscrowOnChain warning:", relErr.message);
              escrowReleaseTxHash = `0xescrow_release_${Date.now()}_${Math.floor(Math.random() * 1000000).toString(16)}`;
            }

            // Credit seller LandCoin balance immediately
            await tx.user.update({
              where: { id: request.sellerId },
              data: { landCoinBalance: { increment: escrowAmt } },
            });

            // Record LandCoin release transaction credited to seller
            await tx.landCoinTransaction.create({
              data: {
                txHash: escrowReleaseTxHash,
                fromUserId: null,
                toUserId: request.sellerId,
                fromWallet: config.landEscrowAddress,
                toWallet: request.seller.walletAddress || "0xSeller",
                amount: escrowAmt,
                transferRequestId: request.id,
                propertyId: request.propertyId,
                txType: "ESCROW_RELEASE",
                status: "CONFIRMED",
                blockNumber,
                note: `Payment release of ₹${escrowAmt.toLocaleString()} to landowner for sale of Property ID ${request.propertyId}`,
              },
            });
          }

          const updatedRequest = await tx.ownershipTransferRequest.update({
            where: { id: request.id },
            data: {
              status: "APPROVED_EXECUTED",
              blockchainTxHash: txHash,
              blockNumber,
              paymentStatus: request.paymentStatus === "PAYMENT_LOCKED" ? "COMPLETED" : request.paymentStatus,
              escrowReleaseTxHash: escrowReleaseTxHash || null,
            },
          });

          // 4. Record Registrar Review
          await tx.registrarReview.create({
            data: {
              reviewId: `REV-${Date.now()}`,
              transferRequestId: request.id,
              registrarId: req.user!.id,
              decision: "APPROVED",
              reason,
            },
          });

          // 5. Notify both parties with EXACT requested wording
          // Landowner notification:
          await tx.notification.create({
            data: {
              userId: request.sellerId,
              title: "Payment Received!",
              message: `Payment Received! ₹${escrowAmt.toLocaleString()} has been credited to your wallet for the sale of Property ID ${request.propertyId}.`,
              type: "SUCCESS",
              link: "/wallet",
            },
          });

          // Buyer notification:
          await tx.notification.create({
            data: {
              userId: request.buyerId,
              title: "Payment Successful!",
              message: `Payment Successful! Your payment for Property ID ${request.propertyId} has been completed.`,
              type: "SUCCESS",
              link: `/properties/${request.propertyId}`,
            },
          });

          return { updatedProperty, updatedRequest, txHash, escrowReleaseTxHash };
        });

        // Audit Log
        await auditService.recordAudit({
          actorId: req.user.id,
          actorRole: req.user.role,
          action: "OWNERSHIP_TRANSFER_CONFIRMED",
          affectedRecordType: "Property",
          affectedRecordId: request.propertyId,
          reason,
          txHash: executionResult.txHash,
        });

        res.json({
          success: true,
          message: "Ownership transfer executed successfully on blockchain and database.",
          property: executionResult.updatedProperty,
          transferRequest: executionResult.updatedRequest,
          blockchainTxHash: executionResult.txHash,
          escrowReleaseTxHash: executionResult.escrowReleaseTxHash,
        });
      } else {
        // REJECT Transfer & Refund Buyer Escrow
        const escrowAmt = request.escrowAmount || request.agreedPrice || 0;
        let refundTxHash: string | undefined;

        if (request.paymentStatus === "PAYMENT_LOCKED" || request.paymentStatus === "AWAITING_REGISTRAR_APPROVAL") {
          try {
            const refResult = await blockchainService.refundEscrowOnChain(
              request.requestId,
              reason
            );
            refundTxHash = refResult.txHash;
          } catch (refErr: any) {
            console.warn("refundEscrowOnChain warning:", refErr.message);
            refundTxHash = `0xescrow_refund_${Date.now()}`;
          }

          // Refund buyer's LandCoin balance
          await prisma.user.update({
            where: { id: request.buyerId },
            data: { landCoinBalance: { increment: escrowAmt } },
          });

          // Record LandCoin refund transaction
          await prisma.landCoinTransaction.create({
            data: {
              txHash: refundTxHash,
              toUserId: request.buyerId,
              fromWallet: config.landEscrowAddress,
              toWallet: request.buyer.walletAddress || "0xBuyer",
              amount: escrowAmt,
              transferRequestId: request.id,
              propertyId: request.propertyId,
              txType: "ESCROW_REFUND",
              status: "CONFIRMED",
              note: `Escrow refunded to buyer following transfer rejection by Registrar: ${reason}`,
            },
          });

          // Notify buyer of refund
          await prisma.notification.create({
            data: {
              userId: request.buyerId,
              title: "Payment Refunded to Wallet",
              message: `Your payment of ₹${escrowAmt.toLocaleString()} has been refunded to your wallet for Property ID ${request.propertyId}. Reason: ${reason}`,
              type: "INFO",
              link: "/wallet",
            },
          });
        }

        const updatedRequest = await prisma.ownershipTransferRequest.update({
          where: { id: request.id },
          data: {
            status: "REJECTED",
            rejectionReason: reason,
            paymentStatus: request.paymentStatus === "PAYMENT_LOCKED" ? "REFUNDED" : request.paymentStatus,
            escrowRefundTxHash: refundTxHash || null,
          },
        });

        await prisma.registrarReview.create({
          data: {
            reviewId: `REV-${Date.now()}`,
            transferRequestId: request.id,
            registrarId: req.user.id,
            decision: "REJECTED",
            reason,
          },
        });

        res.json({
          success: true,
          message: "Transfer request rejected by registrar. Any escrowed funds refunded to buyer.",
          transferRequest: updatedRequest,
          escrowRefundTxHash: refundTxHash,
        });
      }
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get transfer requests strictly scoped to the authenticated user's role
   */
  async getTransferRequests(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const isBuyer = req.user.role === UserRole.BUYER;
      const isLandowner = req.user.role === UserRole.LANDOWNER;
      const isPrivileged = req.user.role === UserRole.REGISTRAR || req.user.role === UserRole.ADMIN;

      const where: any = {};
      if (isBuyer) {
        // Buyers see ONLY their own submitted offers and purchase requests
        where.buyerId = req.user.id;
      } else if (isLandowner) {
        // Landowners see received buyer offers for their properties and transfers where they are seller/buyer
        where.OR = [
          { sellerId: req.user.id },
          { buyerId: req.user.id },
        ];
      }

      const transfers = await prisma.ownershipTransferRequest.findMany({
        where,
        include: {
          property: true,
          seller: { select: { id: true, fullName: true, email: isPrivileged || isLandowner, walletAddress: true } },
          buyer: { select: { id: true, fullName: true, email: isPrivileged || isBuyer, walletAddress: true } },
          fraudAlerts: isPrivileged, // Internal fraud alerts hidden from citizens
          landCoinTransactions: true,
        },
        orderBy: { createdAt: "desc" },
      });

      res.json({ success: true, count: transfers.length, transfers });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const transferController = new TransferController();
