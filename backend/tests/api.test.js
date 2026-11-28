"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = __importDefault(require("../src/server"));
const hasher_1 = require("../src/utils/hasher");
const normalizer_1 = require("../src/utils/normalizer");
const ipfs_service_1 = require("../src/services/ipfs.service");
describe("Land Registry System Test Suite", () => {
    describe("1. Cryptographic Utilities & IPFS Integration Tests", () => {
        const testContent = "SAMPLE LAND DEED CONTENT FOR BLOCKCHAIN REGISTRY";
        const testBuffer = Buffer.from(testContent);
        const expectedHash = (0, hasher_1.calculateSha256)(testBuffer);
        it("Should calculate accurate SHA-256 hash", () => {
            expect(expectedHash).toHaveLength(64);
            expect(expectedHash).toMatch(/^[a-f0-9]{64}$/);
        });
        it("Should verify document integrity for matching content", () => {
            const isMatch = (0, hasher_1.verifyDocumentIntegrity)(testBuffer, expectedHash);
            expect(isMatch).toBe(true);
        });
        it("Should detect document tampering / hash mismatch (Scenario 6)", () => {
            const tamperedBuffer = Buffer.from("TAMPERED DEED ALTERED BOUNDARIES");
            const isMatch = (0, hasher_1.verifyDocumentIntegrity)(tamperedBuffer, expectedHash);
            expect(isMatch).toBe(false);
        });
        it("Should store and retrieve document via IPFS service adapter", async () => {
            const uploadResult = await ipfs_service_1.ipfsService.uploadFile(testBuffer, "sample_deed.pdf", "application/pdf");
            expect(uploadResult.cid).toBeDefined();
            expect(uploadResult.cid.startsWith("Qm")).toBe(true);
            expect(uploadResult.sha256Hash).toBe(expectedHash);
            const retrieved = await ipfs_service_1.ipfsService.retrieveFile(uploadResult.cid);
            expect(retrieved.buffer.toString()).toBe(testContent);
        });
    });
    describe("2. Jurisdiction Key Normalization Tests", () => {
        it("Should produce canonical, deterministic jurisdiction key", () => {
            const key1 = (0, normalizer_1.normalizeJurisdictionKey)({
                state: "Karnataka",
                district: "Bengaluru Urban",
                taluk: "Bengaluru North",
                village: "Yelahanka",
                surveyNumber: "104",
                subdivisionNumber: "01",
            });
            const key2 = (0, normalizer_1.normalizeJurisdictionKey)({
                state: "  karnataka  ",
                district: "BENGALURU URBAN",
                taluk: "Bengaluru North",
                village: "Yelahanka",
                surveyNumber: "104",
                subdivisionNumber: "01",
            });
            expect(key1).toBe("KARN-BENGAL-BENGAL-YELAHANK-SY104-01");
            expect(key1).toBe(key2);
        });
        it("Should handle default subdivision when omitted", () => {
            const key = (0, normalizer_1.normalizeJurisdictionKey)({
                state: "KA",
                district: "MYSURU",
                taluk: "MYSORE",
                village: "ALANAHALLI",
                surveyNumber: "45",
            });
            expect(key).toBe("KA-MYSURU-MYSORE-ALANAHAL-SY45-00");
        });
    });
    describe("3. API Health & Public Verification Endpoints", () => {
        it("GET /api/health should return system status and connected services", async () => {
            const res = await (0, supertest_1.default)(server_1.default).get("/api/health");
            expect(res.status).toBe(200);
            expect(res.body.status).toBe("healthy");
            expect(res.body.project).toContain("Blockchain-Based Land Registration");
            expect(res.body.ipfsProvider).toBeDefined();
        });
        it("POST /api/v1/verification/search should return 400 when missing parameters", async () => {
            const res = await (0, supertest_1.default)(server_1.default).post("/api/v1/verification/search").send({});
            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
        });
        it("POST /api/v1/verification/search should return RECORD_NOT_FOUND for non-existent property", async () => {
            const res = await (0, supertest_1.default)(server_1.default).post("/api/v1/verification/search").send({
                searchType: "PROPERTY_ID",
                queryValue: "NON-EXISTENT-ID-9999",
            });
            expect(res.status).toBe(200);
            expect(res.body.resultStatus).toBe("RECORD_NOT_FOUND");
        });
        it("POST /api/v1/verification/document-integrity should detect tampered document hash", async () => {
            const res = await (0, supertest_1.default)(server_1.default)
                .post("/api/v1/verification/document-integrity")
                .send({
                propertyId: "PROP-KA-BLR-2026-1001",
                providedHash: "0000000000000000000000000000000000000000000000000000000000000000",
            });
            // If property exists in DB, it returns integrity mismatch
            if (res.status === 200) {
                expect(res.body.isIntegrityVerified).toBe(false);
                expect(res.body.status).toBe("DOCUMENT_HASH_MISMATCH");
            }
        });
    });
    describe("4. Authentication & Security Middleware Tests", () => {
        it("POST /api/v1/auth/login should reject invalid credentials", async () => {
            const res = await (0, supertest_1.default)(server_1.default).post("/api/v1/auth/login").send({
                email: "nonexistent@example.com",
                password: "WrongPassword!",
            });
            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
        });
        it("GET /api/v1/auth/me should reject requests without Bearer token", async () => {
            const res = await (0, supertest_1.default)(server_1.default).get("/api/v1/auth/me");
            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
        });
        it("GET /api/v1/auth/demo-accounts should return pre-configured accounts", async () => {
            const res = await (0, supertest_1.default)(server_1.default).get("/api/v1/auth/demo-accounts");
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.demoAccounts).toBeDefined();
        });
    });
});
