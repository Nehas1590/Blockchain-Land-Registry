import { Router } from "express";
import { blockchainController } from "../controllers/blockchain.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.get("/status", (req, res) => blockchainController.getNetworkStatus(req, res));
router.get("/transactions", authenticate, (req, res) => blockchainController.getTransactions(req, res));
router.get("/transactions/:txHash", authenticate, (req, res) => blockchainController.getTransactionByHash(req, res));

export default router;
