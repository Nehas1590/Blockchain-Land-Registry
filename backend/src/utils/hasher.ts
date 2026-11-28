import crypto from "crypto";

/**
 * Calculates SHA-256 hex string of a buffer or string.
 */
export function calculateSha256(data: Buffer | string): string {
  const hash = crypto.createHash("sha256");
  hash.update(data);
  return hash.digest("hex");
}

/**
 * Generates a mock deterministic IPFS CID (base58 format starting with Qm)
 * from file hash and content length for the local development IPFS adapter.
 */
export function generateLocalIpfsCID(sha256Hash: string): string {
  // IPFS v0 CIDs start with "Qm" followed by 44 base58 characters.
  // We derive a consistent, valid-looking CID from the SHA-256 hash.
  const base58Chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let hashNum = BigInt("0x" + sha256Hash.slice(0, 32));
  let cidBody = "";
  while (cidBody.length < 44) {
    const remainder = Number(hashNum % 58n);
    hashNum = hashNum / 58n;
    if (hashNum === 0n) {
      hashNum = BigInt("0x" + sha256Hash.slice(32));
    }
    cidBody += base58Chars[remainder];
  }
  return "Qm" + cidBody;
}

/**
 * Verifies if a given hash matches the newly computed hash of a file buffer.
 */
export function verifyDocumentIntegrity(fileBuffer: Buffer, recordedHash: string): boolean {
  const currentHash = calculateSha256(fileBuffer);
  return currentHash.toLowerCase() === recordedHash.toLowerCase();
}
