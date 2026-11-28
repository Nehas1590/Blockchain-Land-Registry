import { Router } from "express";
import { verificationController } from "../controllers/verification.controller";
import { uploadMiddleware } from "../middleware/upload";

const router = Router();

router.post("/search", (req, res) => verificationController.verifyProperty(req, res));

router.post(
  "/document-integrity",
  uploadMiddleware.single("file"),
  (req, res) => verificationController.verifyDocumentHash(req, res)
);

export default router;
