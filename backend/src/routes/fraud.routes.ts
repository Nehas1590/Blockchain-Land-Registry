import { Router } from "express";
import { fraudController } from "../controllers/fraud.controller";
import { authenticate, authorize } from "../middleware/auth";
import { UserRole } from "../types";

const router = Router();

// Internal fraud screening, duplicate checking, and alert monitors are restricted to Registrar & Admin
router.use(authenticate, authorize(UserRole.REGISTRAR, UserRole.ADMIN));

router.get("/alerts", (req, res) => fraudController.getAlerts(req, res));
router.get("/alerts/:id", (req, res) => fraudController.getAlertById(req, res));
router.patch("/alerts/:id", (req, res) => fraudController.updateAlertStatus(req, res));
router.get("/stats", (req, res) => fraudController.getFraudStatistics(req, res));

export default router;
