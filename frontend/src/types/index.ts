export enum UserRole {
  LANDOWNER = "LANDOWNER",
  BUYER = "BUYER",
  REGISTRAR = "REGISTRAR",
  ADMIN = "ADMIN",
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  walletAddress?: string;
  landCoinBalance?: number;
  phone?: string;
  jurisdiction?: string;
  isActive: boolean;
}

export interface PropertyDocument {
  id: string;
  propertyId?: string;
  applicationId?: string;
  documentType: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  sha256Hash: string;
  ipfsCID: string;
  ipfsGatewayUrl?: string;
  ipfsProvider: string;
  isVerified: boolean;
  verificationNotes?: string;
  uploadedAt: string;
}

export interface OwnershipRecord {
  id: string;
  propertyId: string;
  fromOwnerId?: string | null;
  toOwnerId: string;
  fromWallet?: string;
  toWallet: string;
  blockchainTxHash: string;
  blockNumber?: number;
  documentHash: string;
  ipfsCID: string;
  transactionRef?: string;
  recordedAt: string;
}

export interface Property {
  id: string;
  applicationRef?: string;
  propertyTitle: string;
  jurisdictionKey: string;
  state: string;
  district: string;
  taluk: string;
  village: string;
  surveyNumber: string;
  subdivisionNumber?: string | null;
  area: number;
  areaUnit: string;
  propertyType: string;
  locationDesc: string;
  boundariesNorth?: string | null;
  boundariesSouth?: string | null;
  boundariesEast?: string | null;
  boundariesWest?: string | null;
  marketValue?: number | null;
  askingPrice?: number | null;
  isListedForSale?: boolean;
  registeredOwnerId: string;
  previousOwnerId?: string | null;
  registeredOwner: {
    id: string;
    fullName: string;
    email: string;
    walletAddress?: string;
    phone?: string;
  };
  previousOwner?: {
    id: string;
    fullName: string;
    email: string;
    walletAddress?: string;
  };
  currentOwnerWallet?: string;
  blockchainTxHash?: string;
  blockNumber?: number;
  status: "ACTIVE" | "PENDING_REVIEW" | "FLAGGED_DISPUTED" | "DEACTIVATED";
  fraudRiskLevel: "LOW_RISK" | "MEDIUM_RISK" | "HIGH_RISK" | "CRITICAL_CONFLICT";
  isDisputed: boolean;
  disputeReason?: string;
  latestDocumentHash?: string;
  latestIpfsCID?: string;
  registeredAt: string;
  documents?: PropertyDocument[];
  ownershipRecords?: OwnershipRecord[];
  fraudAlerts?: FraudAlert[];
  transferRequests?: OwnershipTransferRequest[];
  disputes?: any[];
}

export interface RegistrationApplication {
  id: string;
  applicationId: string;
  propertyId?: string;
  applicantId: string;
  applicant: {
    id: string;
    fullName: string;
    email: string;
    walletAddress?: string;
  };
  propertyTitle: string;
  jurisdictionKey: string;
  state: string;
  district: string;
  taluk: string;
  village: string;
  surveyNumber: string;
  subdivisionNumber?: string | null;
  area: number;
  areaUnit: string;
  propertyType: string;
  locationDesc: string;
  boundariesNorth?: string | null;
  boundariesSouth?: string | null;
  boundariesEast?: string | null;
  boundariesWest?: string | null;
  marketValue?: number | null;
  askingPrice?: number | null;
  isListedForSale?: boolean;
  previousRegistrationRef?: string;
  status: "PENDING_VERIFICATION" | "PENDING_REVIEW" | "UNDER_INVESTIGATION" | "APPROVED" | "REJECTED";
  rejectionReason?: string;
  registrarNotes?: string;
  governmentVerificationStatus?: string;
  bhoomiVerificationDetails?: string;
  fraudRiskLevel: "LOW_RISK" | "MEDIUM_RISK" | "HIGH_RISK" | "CRITICAL_CONFLICT";
  fraudRiskScore: number;
  duplicateStatus: "NO_CONFLICT_FOUND" | "POSSIBLE_DUPLICATE" | "CONFIRMED_SYSTEM_RECORD_CONFLICT" | "MANUAL_REVIEW_REQUIRED";
  conflictDetails?: string;
  blockchainTxHash?: string;
  blockNumber?: number;
  submittedAt: string;
  reviewedAt?: string;
  documents?: PropertyDocument[];
  fraudAlerts?: FraudAlert[];
}

export interface OwnershipTransferRequest {
  id: string;
  requestId: string;
  propertyId: string;
  property: Property;
  sellerId: string;
  seller: { id: string; fullName: string; email: string; walletAddress?: string };
  buyerId: string;
  buyer: { id: string; fullName: string; email: string; walletAddress?: string };
  buyerWallet: string;
  agreedPrice?: number;
  status: "PENDING_SELLER_SELECTION" | "PENDING_BUYER_ACCEPTANCE" | "PENDING_REGISTRAR_REVIEW" | "UNDER_INVESTIGATION" | "APPROVED_EXECUTED" | "REJECTED" | "CANCELLED";
  rejectionReason?: string;
  fraudRiskLevel: "LOW_RISK" | "MEDIUM_RISK" | "HIGH_RISK" | "CRITICAL_CONFLICT";
  fraudRiskScore: number;
  conflictExplanation?: string;
  agreementDocHash?: string;
  agreementCID?: string;
  blockchainTxHash?: string;
  blockNumber?: number;
  paymentStatus?: "NOT_REQUIRED" | "AWAITING_PAYMENT" | "PAYMENT_LOCKED" | "AWAITING_REGISTRAR_APPROVAL" | "COMPLETED" | "REFUNDED";
  paymentTxHash?: string | null;
  escrowReleaseTxHash?: string | null;
  escrowRefundTxHash?: string | null;
  escrowAmount?: number | null;
  paymentConfirmedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FraudAlert {
  id: string;
  alertId: string;
  propertyId?: string;
  property?: { id: string; propertyTitle: string; jurisdictionKey: string; status: string };
  applicationId?: string;
  application?: { id: string; applicationId: string; propertyTitle: string; applicant?: { fullName: string } };
  transferRequestId?: string;
  transferRequest?: { id: string; requestId: string; seller?: { fullName: string }; buyer?: { fullName: string } };
  alertType: "DUPLICATE_IDENTIFIER" | "MULTIPLE_SALE_ATTEMPT" | "UNAUTHORIZED_SELLER" | "REUSED_DOCUMENT_HASH" | "DOCUMENT_INTEGRITY_MISMATCH" | "DISPUTED_TRANSFER_ATTEMPT";
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  detectionReason: string;
  riskScoreImpact: number;
  status: "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED";
  assignedRegistrar?: { id: string; fullName: string; email: string };
  resolutionNotes?: string;
  detectedAt: string;
  resolvedAt?: string;
}

export interface BlockchainTransaction {
  id: string;
  txHash: string;
  blockNumber: number;
  eventType: string;
  propertyId?: string;
  property?: { id: string; propertyTitle: string; jurisdictionKey: string };
  senderAddress: string;
  contractAddress: string;
  status: string;
  gasUsed?: string;
  timestamp: string;
  details?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "INFO" | "WARNING" | "SUCCESS" | "ALERT";
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface PropertyDispute {
  id: string;
  disputeId: string;
  propertyId: string;
  property?: Property;
  complainantId: string;
  complainant?: { id: string; fullName: string; email: string; role: string };
  disputeType: string;
  title: string;
  description: string;
  evidenceFileName?: string;
  evidenceHash?: string;
  evidenceIpfsCID?: string;
  status: "PENDING" | "UNDER_REVIEW" | "RESOLVED" | "REJECTED" | "ESCALATED_LEGAL";
  registrarNotes?: string;
  ownerResponse?: string;
  ownerResponseDocCID?: string;
  ownerResponseDocHash?: string;
  ownerResponseAt?: string;
  responderId?: string;
  isEscalated?: boolean;
  escalationDetails?: string;
  blockchainTxHash?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LandCoinTransaction {
  id: string;
  txHash: string;
  fromUserId?: string | null;
  fromUser?: { id: string; fullName: string; email: string; walletAddress?: string; role?: string } | null;
  toUserId?: string | null;
  toUser?: { id: string; fullName: string; email: string; walletAddress?: string; role?: string } | null;
  fromWallet: string;
  toWallet: string;
  amount: number;
  transferRequestId?: string | null;
  transferRequest?: {
    id: string;
    requestId: string;
    propertyId?: string;
    status?: string;
    paymentStatus?: string;
    property?: {
      id: string;
      propertyTitle: string;
      surveyNumber: string;
      district: string;
      taluk?: string;
      village?: string;
    };
    seller?: { id: string; fullName: string; email: string; walletAddress?: string };
    buyer?: { id: string; fullName: string; email: string; walletAddress?: string };
  } | null;
  propertyId?: string | null;
  txType: "FAUCET_MINT" | "ESCROW_DEPOSIT" | "ESCROW_RELEASE" | "ESCROW_REFUND" | "DIRECT_TRANSFER";
  status: string;
  note?: string | null;
  blockNumber?: number | null;
  createdAt: string;
}

export interface WalletData {
  address: string;
  balance: number;
  onChainBalance: string;
  tokenSymbol: string;
  tokenName: string;
  exchangeRate: string;
  contractAddress: string;
  escrowAddress: string;
  isDemoToken: boolean;
}

