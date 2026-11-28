import { Router } from "express";
import { governmentController } from "../controllers/government.controller";

const router = Router();

router.get("/status", (req, res) => governmentController.getGatewayStatus(req, res));
router.post("/bhoomi/verify", (req, res) => governmentController.verifyBhoomiRecord(req, res));
router.post("/kaveri/valuation", (req, res) => governmentController.verifyKaveriValuation(req, res));

export default router;

