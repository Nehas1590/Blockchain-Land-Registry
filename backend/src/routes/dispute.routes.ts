import { Router } from "express";
import { disputeController } from "../controllers/dispute.controller";
import { authenticate, authorize } from "../middleware/auth";
import { uploadMiddleware } from "../middleware/upload";
import { UserRole } from "../types";

const router = Router();

router.use(authenticate);

// Public/Authenticated dispute operations
router.get("/", (req, res) => disputeController.getAllDisputes(req, res));
router.get("/my-disputes", (req, res) => disputeController.getMyDisputes(req, res));
router.post("/raise", uploadMiddleware.single("evidence"), (req, res) => disputeController.submitDispute(req, res));
router.post("/:id/respond", uploadMiddleware.single("evidence"), (req, res) =>
  disputeController.respondToDispute(req, res)
);

// Registrar / Admin resolution
router.patch("/:id/status", authorize(UserRole.REGISTRAR, UserRole.ADMIN), (req, res) =>
  disputeController.updateDisputeStatus(req, res)
);

export default router;
