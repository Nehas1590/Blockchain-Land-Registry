import { Request } from "express";

export enum UserRole {
  LANDOWNER = "LANDOWNER",
  BUYER = "BUYER",
  REGISTRAR = "REGISTRAR",
  ADMIN = "ADMIN",
}

export enum PropertyStatus {
  PENDING_REVIEW = "PENDING_REVIEW",
  ACTIVE = "ACTIVE",
  FLAGGED_DISPUTED = "FLAGGED_DISPUTED",
  DEACTIVATED = "DEACTIVATED",
}

export enum ApplicationStatus {
  PENDING_REVIEW = "PENDING_REVIEW",
  UNDER_INVESTIGATION = "UNDER_INVESTIGATION",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export enum DuplicateStatus {
  NO_CONFLICT_FOUND = "NO_CONFLICT_FOUND",
  POSSIBLE_DUPLICATE = "POSSIBLE_DUPLICATE",
  CONFIRMED_SYSTEM_RECORD_CONFLICT = "CONFIRMED_SYSTEM_RECORD_CONFLICT",
  MANUAL_REVIEW_REQUIRED = "MANUAL_REVIEW_REQUIRED",
}

export enum FraudRiskLevel {
  LOW_RISK = "LOW_RISK",
  MEDIUM_RISK = "MEDIUM_RISK",
  HIGH_RISK = "HIGH_RISK",
  CRITICAL_CONFLICT = "CRITICAL_CONFLICT",
}

export enum FraudAlertType {
  DUPLICATE_IDENTIFIER = "DUPLICATE_IDENTIFIER",
  MULTIPLE_SALE_ATTEMPT = "MULTIPLE_SALE_ATTEMPT",
  UNAUTHORIZED_SELLER = "UNAUTHORIZED_SELLER",
  REUSED_DOCUMENT_HASH = "REUSED_DOCUMENT_HASH",
  DOCUMENT_INTEGRITY_MISMATCH = "DOCUMENT_INTEGRITY_MISMATCH",
  DISPUTED_TRANSFER_ATTEMPT = "DISPUTED_TRANSFER_ATTEMPT",
}

export enum FraudSeverity {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}
export const FraudAlertSeverity = FraudSeverity;
export type FraudAlertSeverity = FraudSeverity;

export enum TransferStatus {
  PENDING_SELLER_SELECTION = "PENDING_SELLER_SELECTION",
  PENDING_BUYER_ACCEPTANCE = "PENDING_BUYER_ACCEPTANCE",
  PENDING_REGISTRAR_REVIEW = "PENDING_REGISTRAR_REVIEW",
  UNDER_INVESTIGATION = "UNDER_INVESTIGATION",
  APPROVED_EXECUTED = "APPROVED_EXECUTED",
  REJECTED = "REJECTED",
  CANCELLED = "CANCELLED",
}

export enum VerificationResultStatus {
  RECORD_VERIFIED_AGAINST_SYSTEM = "RECORD_VERIFIED_AGAINST_SYSTEM",
  RECORD_NOT_FOUND = "RECORD_NOT_FOUND",
  DOCUMENT_HASH_MISMATCH = "DOCUMENT_HASH_MISMATCH",
  CONFLICTING_RECORD_DETECTED = "CONFLICTING_RECORD_DETECTED",
  REGISTRATION_PENDING = "REGISTRATION_PENDING",
  RECORD_DISPUTED_OR_FROZEN = "RECORD_DISPUTED_OR_FROZEN",
}

export interface UserPayload {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  walletAddress?: string | null;
}

export interface AuthenticatedRequest extends Request {
  user?: UserPayload;
}

export interface NormalizedJurisdictionKeyInput {
  state: string;
  district: string;
  taluk: string;
  village: string;
  surveyNumber: string;
  subdivisionNumber?: string | null;
}

export interface FraudScreeningResult {
  riskLevel: FraudRiskLevel;
  riskScore: number;
  duplicateStatus: DuplicateStatus;
  reasons: string[];
  alertsToCreate: {
    alertType: FraudAlertType;
    severity: FraudSeverity;
    detectionReason: string;
    riskScoreImpact: number;
  }[];
}

export interface IpfsUploadResult {
  cid: string;
  provider: string;
  gatewayUrl: string;
  sha256Hash: string;
  fileSize: number;
}
