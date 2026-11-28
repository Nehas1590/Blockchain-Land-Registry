import { Router } from "express";
import { walletController } from "../controllers/wallet.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.get("/me", authenticate, (req, res) => walletController.getWalletDetails(req, res));
router.post("/faucet", authenticate, (req, res) => walletController.requestFaucet(req, res));

export default router;
