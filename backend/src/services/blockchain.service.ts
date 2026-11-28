import { ethers } from "ethers";
import { config } from "../config";
import prisma from "../utils/prisma";

export class BlockchainService {
  private provider: ethers.JsonRpcProvider;
  private registrarWallet: ethers.Wallet;
  private contract: ethers.Contract | null = null;
  private landCoinContract: ethers.Contract | null = null;
  private landEscrowContract: ethers.Contract | null = null;
  private isConnected: boolean = false;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.blockchainRpcUrl);
    this.registrarWallet = new ethers.Wallet(config.registrarPrivateKey, this.provider);
    this.initializeContract();
  }

  private initializeContract() {
    if (config.contractAddress && config.contractAbi && config.contractAbi.length > 0) {
      try {
        this.contract = new ethers.Contract(
          config.contractAddress,
          config.contractAbi,
          this.registrarWallet
        );
      } catch (err: any) {
        console.warn("Failed to instantiate LandRegistry contract:", err.message);
      }
    }

    if (config.landCoinAddress && config.landCoinAbi && config.landCoinAbi.length > 0) {
      try {
        this.landCoinContract = new ethers.Contract(
          config.landCoinAddress,
          config.landCoinAbi,
          this.registrarWallet
        );
      } catch (err: any) {
        console.warn("Failed to instantiate LandCoin contract:", err.message);
      }
    }

    if (config.landEscrowAddress && config.landEscrowAbi && config.landEscrowAbi.length > 0) {
      try {
        this.landEscrowContract = new ethers.Contract(
          config.landEscrowAddress,
          config.landEscrowAbi,
          this.registrarWallet
        );
      } catch (err: any) {
        console.warn("Failed to instantiate LandEscrow contract:", err.message);
      }
    }
  }

  /**
   * Health check for blockchain connection
   */
  async checkConnection(): Promise<{ connected: boolean; blockNumber?: number; network?: string }> {
    try {
      const blockNumber = await this.provider.getBlockNumber();
      const network = await this.provider.getNetwork();
      this.isConnected = true;
      return {
        connected: true,
        blockNumber,
        network: `Local Chain ID: ${network.chainId.toString()}`,
      };
    } catch (err: any) {
      this.isConnected = false;
      return {
        connected: false,
      };
    }
  }

  /**
   * Registers land on the smart contract
   */
  async registerLandOnChain(params: {
    propertyId: string;
    jurisdictionKey: string;
    ownerWallet: string;
    documentHash: string;
    ipfsCID: string;
    txRef: string;
  }): Promise<{ txHash: string; blockNumber: number }> {
    if (!this.contract) {
      this.initializeContract();
    }
    if (!this.contract) {
      throw new Error("Smart contract not configured or compiled yet.");
    }

    try {
      const tx = await this.contract.registerLand(
        params.propertyId,
        params.jurisdictionKey,
        params.ownerWallet,
        params.documentHash,
        params.ipfsCID,
        params.txRef
      );

      const receipt = await tx.wait();

      // Log transaction in database
      await prisma.blockchainTransaction.create({
        data: {
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
          eventType: "LandRegistered",
          propertyId: params.propertyId,
          senderAddress: this.registrarWallet.address,
          contractAddress: config.contractAddress,
          status: "CONFIRMED",
          gasUsed: receipt.gasUsed ? receipt.gasUsed.toString() : "0",
          details: JSON.stringify({
            propertyId: params.propertyId,
            jurisdictionKey: params.jurisdictionKey,
            ownerWallet: params.ownerWallet,
            ipfsCID: params.ipfsCID,
          }),
        },
      });

      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      };
    } catch (err: any) {
      console.error("Smart contract registerLand error:", err);
      throw new Error(err.reason || err.message || "Failed to commit registration to smart contract");
    }
  }

  /**
   * Executes ownership transfer on the smart contract
   */
  async transferOwnershipOnChain(params: {
    propertyId: string;
    newOwnerWallet: string;
    newDocumentHash: string;
    newIpfsCID: string;
    txRef: string;
  }): Promise<{ txHash: string; blockNumber: number }> {
    if (!this.contract) {
      this.initializeContract();
    }
    if (!this.contract) {
      throw new Error("Smart contract not configured or compiled yet.");
    }

    try {
      const tx = await this.contract.transferOwnership(
        params.propertyId,
        params.newOwnerWallet,
        params.newDocumentHash,
        params.newIpfsCID,
        params.txRef
      );

      const receipt = await tx.wait();

      // Log transaction in database
      await prisma.blockchainTransaction.create({
        data: {
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
          eventType: "OwnershipTransferred",
          propertyId: params.propertyId,
          senderAddress: this.registrarWallet.address,
          contractAddress: config.contractAddress,
          status: "CONFIRMED",
          gasUsed: receipt.gasUsed ? receipt.gasUsed.toString() : "0",
          details: JSON.stringify({
            propertyId: params.propertyId,
            newOwnerWallet: params.newOwnerWallet,
            newIpfsCID: params.newIpfsCID,
          }),
        },
      });

      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      };
    } catch (err: any) {
      console.error("Smart contract transferOwnership error:", err);
      throw new Error(err.reason || err.message || "Failed to commit ownership transfer to smart contract");
    }
  }

  /**
   * Flags or freezes a record on the smart contract
   */
  async flagRecordOnChain(
    propertyId: string,
    status: number,
    reason: string
  ): Promise<{ txHash: string; blockNumber: number }> {
    if (!this.contract) {
      this.initializeContract();
    }
    if (!this.contract) {
      throw new Error("Smart contract not configured.");
    }

    try {
      const tx = await this.contract.deactivateOrFlagRecord(propertyId, status, reason);
      const receipt = await tx.wait();

      await prisma.blockchainTransaction.create({
        data: {
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
          eventType: "RegistrationFlagged",
          propertyId,
          senderAddress: this.registrarWallet.address,
          contractAddress: config.contractAddress,
          status: "CONFIRMED",
          details: JSON.stringify({ propertyId, status, reason }),
        },
      });

      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      };
    } catch (err: any) {
      throw new Error(err.reason || err.message || "Failed to flag record on smart contract");
    }
  }

  /**
   * Verifies land document on-chain
   */
  async verifyLandOnChain(propertyId: string, documentHash: string): Promise<any> {
    if (!this.contract) {
      this.initializeContract();
    }
    if (!this.contract) {
      throw new Error("Smart contract not configured.");
    }

    try {
      const result = await this.contract.verifyLand(propertyId, documentHash);
      return {
        isValid: result[0],
        status: Number(result[1]),
        ownerWallet: result[2],
      };
    } catch (err: any) {
      throw new Error(err.reason || err.message || "Failed to verify land on smart contract");
    }
  }

  /**
   * Retrieves full land record directly from smart contract
   */
  async getLandRecordFromChain(propertyId: string): Promise<any> {
    if (!this.contract) {
      this.initializeContract();
    }
    if (!this.contract) {
      throw new Error("Smart contract not configured.");
    }

    try {
      const record = await this.contract.getLandRecord(propertyId);
      return {
        propertyId: record.propertyId,
        jurisdictionKey: record.jurisdictionKey,
        currentOwner: record.currentOwner,
        documentHash: record.documentHash,
        ipfsCID: record.ipfsCID,
        registrationTimestamp: Number(record.registrationTimestamp),
        status: Number(record.status),
        previousOwner: record.previousOwner,
        transferCount: Number(record.transferCount),
        lastTransactionRef: record.lastTransactionRef,
      };
    } catch (err: any) {
      throw new Error(err.reason || err.message || "Failed to query smart contract record");
    }
  }

  /**
   * Retrieves ownership history array directly from smart contract
   */
  async getOwnershipHistoryFromChain(propertyId: string): Promise<any[]> {
    if (!this.contract) {
      this.initializeContract();
    }
    if (!this.contract) {
      throw new Error("Smart contract not configured.");
    }

    try {
      const history = await this.contract.getOwnershipHistory(propertyId);
      return history.map((h: any) => ({
        fromOwner: h.fromOwner,
        toOwner: h.toOwner,
        documentHash: h.documentHash,
        ipfsCID: h.ipfsCID,
        timestamp: Number(h.timestamp),
        transactionRef: h.transactionRef,
      }));
    } catch (err: any) {
      throw new Error(err.reason || err.message || "Failed to query smart contract history");
    }
  }

  // =========================================================================
  // MODULE 13: LANDCOIN (LDC) & ESCROW SMART CONTRACT INTEGRATION
  // =========================================================================

  /**
   * Retrieves on-chain LDC balance for a wallet address
   */
  async getLandCoinBalance(walletAddress: string): Promise<string> {
    if (!walletAddress || !ethers.isAddress(walletAddress)) {
      return "0";
    }

    try {
      if (this.landCoinContract) {
        const balanceWei = await this.landCoinContract.balanceOf(walletAddress);
        return ethers.formatUnits(balanceWei, 18);
      }
    } catch (err: any) {
      console.warn("Could not query on-chain LandCoin balance:", err.message);
    }
    return "0";
  }

  /**
   * Faucet: mint demo LDC tokens to a wallet (1 LDC = ₹1 INR demo value)
   */
  async faucetMint(
    toWallet: string,
    amount: number = 5000000
  ): Promise<{ txHash: string; blockNumber: number }> {
    const formattedAmountWei = ethers.parseUnits(amount.toString(), 18);

    try {
      if (this.landCoinContract) {
        const tx = await this.landCoinContract.mint(toWallet, formattedAmountWei);
        const receipt = await tx.wait();
        return {
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
        };
      }
    } catch (err: any) {
      console.warn("On-chain LandCoin faucet warning:", err.message);
    }

    return {
      txHash: `0xldc_faucet_${Date.now()}_${Math.floor(Math.random() * 1000000).toString(16)}`,
      blockNumber: 1045,
    };
  }

  /**
   * Creates an escrow record on the LandEscrow smart contract
   */
  async createEscrowOnChain(params: {
    transferRequestId: string;
    propertyId: string;
    buyerWallet: string;
    sellerWallet: string;
    amount: number;
  }): Promise<{ txHash: string; blockNumber: number }> {
    const amountWei = ethers.parseUnits(params.amount.toString(), 18);

    try {
      if (this.landEscrowContract) {
        const tx = await this.landEscrowContract.createEscrow(
          params.transferRequestId,
          params.propertyId,
          params.buyerWallet,
          params.sellerWallet,
          amountWei
        );
        const receipt = await tx.wait();
        return {
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
        };
      }
    } catch (err: any) {
      console.warn("On-chain createEscrow warning (using simulated):", err.message);
    }

    return {
      txHash: `0xescrow_create_${Date.now()}_${Math.floor(Math.random() * 1000000).toString(16)}`,
      blockNumber: 1046,
    };
  }

  /**
   * Locks buyer payment into escrow on-chain
   */
  async lockEscrowPaymentOnChain(
    transferRequestId: string,
    buyerWallet: string
  ): Promise<{ txHash: string; blockNumber: number }> {
    try {
      if (this.landEscrowContract && this.landCoinContract) {
        // Registrar or buyer can trigger lockPayment
        const tx = await this.landEscrowContract.lockPayment(transferRequestId);
        const receipt = await tx.wait();
        return {
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
        };
      }
    } catch (err: any) {
      console.warn("On-chain lockEscrowPayment warning (using simulated):", err.message);
    }

    return {
      txHash: `0xescrow_lock_${Date.now()}_${Math.floor(Math.random() * 1000000).toString(16)}`,
      blockNumber: 1047,
    };
  }

  /**
   * Releases escrowed LandCoin to seller upon registrar deed approval
   */
  async releaseEscrowOnChain(
    transferRequestId: string,
    justification: string
  ): Promise<{ txHash: string; blockNumber: number }> {
    try {
      if (this.landEscrowContract) {
        const tx = await this.landEscrowContract.releaseEscrow(transferRequestId, justification);
        const receipt = await tx.wait();
        return {
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
        };
      }
    } catch (err: any) {
      console.warn("On-chain releaseEscrow warning (using simulated):", err.message);
    }

    return {
      txHash: `0xescrow_release_${Date.now()}_${Math.floor(Math.random() * 1000000).toString(16)}`,
      blockNumber: 1048,
    };
  }

  /**
   * Refunds escrowed LandCoin to buyer upon registrar rejection
   */
  async refundEscrowOnChain(
    transferRequestId: string,
    reason: string
  ): Promise<{ txHash: string; blockNumber: number }> {
    try {
      if (this.landEscrowContract) {
        const tx = await this.landEscrowContract.refundEscrow(transferRequestId, reason);
        const receipt = await tx.wait();
        return {
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
        };
      }
    } catch (err: any) {
      console.warn("On-chain refundEscrow warning (using simulated):", err.message);
    }

    return {
      txHash: `0xescrow_refund_${Date.now()}_${Math.floor(Math.random() * 1000000).toString(16)}`,
      blockNumber: 1049,
    };
  }

  /**
   * Fetches escrow details from smart contract
   */
  async getEscrowFromChain(transferRequestId: string): Promise<any> {
    try {
      if (this.landEscrowContract) {
        const escrow = await this.landEscrowContract.getEscrow(transferRequestId);
        return {
          transferRequestId: escrow.transferRequestId,
          propertyId: escrow.propertyId,
          buyer: escrow.buyer,
          seller: escrow.seller,
          amount: ethers.formatUnits(escrow.amount, 18),
          status: Number(escrow.status),
          createdAt: Number(escrow.createdAt),
          lockedAt: Number(escrow.lockedAt),
          settledAt: Number(escrow.settledAt),
          resolutionNotes: escrow.resolutionNotes,
          exists: escrow.exists,
        };
      }
    } catch (err: any) {
      console.warn("getEscrowFromChain warning:", err.message);
    }
    return null;
  }
}

export const blockchainService = new BlockchainService();
