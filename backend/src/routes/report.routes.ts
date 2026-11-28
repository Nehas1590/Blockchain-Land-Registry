import { Router } from "express";
import { reportController } from "../controllers/report.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.get("/receipts/property/:id", authenticate, (req, res) =>
  reportController.getPropertyReceipt(req, res)
);

router.get("/receipts/transfer/:id", authenticate, (req, res) =>
  reportController.getTransferReceipt(req, res)
);

export default router;
