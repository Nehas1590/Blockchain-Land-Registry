import { Response, NextFunction } from "express";
import { AuthenticatedRequest, UserRole } from "../types";
import { verifyToken } from "../utils/jwt";

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  let token: string | undefined;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  } else if (req.query && typeof req.query.token === "string") {
    token = req.query.token;
  }

  if (!token) {
    res.status(401).json({
      success: false,
      message: "Authentication required. Please provide a valid Bearer token or token parameter.",
    });
    return;
  }

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch (err: any) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
    return;
  }
}

export function optionalAuthenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const payload = verifyToken(token);
      req.user = payload;
    } catch (err: any) {
      // Ignore invalid token in optional authentication
    }
  }

  next();
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Forbidden: Role '${req.user.role}' lacks permission for this action. Required: ${allowedRoles.join(", ")}`,
      });
      return;
    }

    next();
  };
}

/**
 * Ensures an applicant cannot approve their own registration or transfer
 */
export function preventSelfApproval(applicantIdField: string = "applicantId") {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const targetApplicantId = req.body[applicantIdField] || req.params[applicantIdField];
    if (req.user && targetApplicantId && req.user.id === targetApplicantId) {
      res.status(403).json({
        success: false,
        message: "Integrity violation: You cannot verify or approve your own application or property.",
      });
      return;
    }
    next();
  };
}
