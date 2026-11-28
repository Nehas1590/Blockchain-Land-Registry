import { Response } from "express";
import prisma from "../utils/prisma";
import { AuthenticatedRequest } from "../types";

export class NotificationController {
  /**
   * Get all notifications for the authenticated user
   */
  async getMyNotifications(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const notifications = await prisma.notification.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      });

      const unreadCount = await prisma.notification.count({
        where: {
          userId: req.user.id,
          isRead: false,
        },
      });

      res.json({
        success: true,
        notifications,
        unreadCount,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Mark a single notification as read
   */
  async markAsRead(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { id } = req.params;

      const notification = await prisma.notification.findFirst({
        where: { id, userId: req.user.id },
      });

      if (!notification) {
        res.status(404).json({ success: false, message: "Notification not found." });
        return;
      }

      const updated = await prisma.notification.update({
        where: { id },
        data: { isRead: true },
      });

      res.json({ success: true, notification: updated });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Mark all notifications as read for current user
   */
  async markAllAsRead(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      await prisma.notification.updateMany({
        where: {
          userId: req.user.id,
          isRead: false,
        },
        data: { isRead: true },
      });

      res.json({ success: true, message: "All notifications marked as read." });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Delete a notification
   */
  async deleteNotification(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
      }

      const { id } = req.params;

      const notification = await prisma.notification.findFirst({
        where: { id, userId: req.user.id },
      });

      if (!notification) {
        res.status(404).json({ success: false, message: "Notification not found." });
        return;
      }

      await prisma.notification.delete({ where: { id } });

      res.json({ success: true, message: "Notification deleted." });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const notificationController = new NotificationController();

