import { Router } from "express";
import { transferController } from "../controllers/transfer.controller";
import { authenticate, authorize } from "../middleware/auth";
import { uploadMiddleware } from "../middleware/upload";
import { UserRole } from "../types";

const router = Router();

router.get("/", authenticate, (req, res) => transferController.getTransferRequests(req, res));

router.post(
  "/initiate",
  authenticate,
  uploadMiddleware.single("agreementDocument"),
  (req, res) => transferController.initiateTransfer(req, res)
);

router.post(
  "/buyer-request",
  authenticate,
  uploadMiddleware.single("agreementDocument"),
  (req, res) => transferController.buyerRequestPurchase(req, res)
);

router.post("/:id/respond", authenticate, (req, res) =>
  transferController.buyerResponse(req, res)
);
router.post(
  "/:id/seller-respond",
  authenticate,
  authorize(UserRole.LANDOWNER, UserRole.ADMIN),
  (req, res) => transferController.sellerResponse(req, res)
);
router.post(
  "/:id/pay",
  authenticate,
  authorize(UserRole.BUYER, UserRole.ADMIN),
  (req, res) => transferController.buyerConfirmPayment(req, res)
);
router.post(
  "/:id/execute",
  authenticate,
  authorize(UserRole.REGISTRAR, UserRole.ADMIN),
  (req, res) => transferController.registrarExecuteTransfer(req, res)
);

export default router;
