import { Router } from "express";
import { notificationController } from "../controllers/notification.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", (req, res) => notificationController.getMyNotifications(req, res));
router.patch("/read-all", (req, res) => notificationController.markAllAsRead(req, res));
router.patch("/:id/read", (req, res) => notificationController.markAsRead(req, res));
router.delete("/:id", (req, res) => notificationController.deleteNotification(req, res));

export default router;

