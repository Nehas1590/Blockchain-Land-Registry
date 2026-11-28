import jwt from "jsonwebtoken";
import { config } from "../config";
import { UserPayload } from "../types";

export function signToken(payload: UserPayload): string {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as any,
  });
}

export function verifyToken(token: string): UserPayload {
  return jwt.verify(token, config.jwtSecret) as UserPayload;
}
