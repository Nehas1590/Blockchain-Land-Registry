import { Router } from "express";
import { adminController } from "../controllers/admin.controller";
import { authenticate, optionalAuthenticate, authorize } from "../middleware/auth";
import { UserRole } from "../types";

const router = Router();

router.get("/dashboard-stats", optionalAuthenticate, (req, res) =>
  adminController.getDashboardStats(req, res)
);

router.get("/users", authenticate, authorize(UserRole.ADMIN), (req, res) =>
  adminController.getUsers(req, res)
);

router.post("/users", authenticate, authorize(UserRole.ADMIN), (req, res) =>
  adminController.createUser(req, res)
);

router.patch("/users/:id", authenticate, authorize(UserRole.ADMIN), (req, res) =>
  adminController.updateUser(req, res)
);

router.get("/audit-logs", authenticate, authorize(UserRole.ADMIN, UserRole.REGISTRAR), (req, res) =>
  adminController.getAuditLogs(req, res)
);

export default router;
