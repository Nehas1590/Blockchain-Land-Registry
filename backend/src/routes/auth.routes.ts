import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.post("/register", (req, res) => authController.register(req, res));
router.post("/login", (req, res) => authController.login(req, res));
router.get("/me", authenticate, (req, res) => authController.getProfile(req, res));
router.get("/demo-accounts", (req, res) => authController.getDemoAccounts(req, res));

export default router;
