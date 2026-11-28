import { Router } from "express";
import authRoutes from "./auth.routes";
import propertyRoutes from "./property.routes";
import transferRoutes from "./transfer.routes";
import verificationRoutes from "./verification.routes";
import blockchainRoutes from "./blockchain.routes";
import fraudRoutes from "./fraud.routes";
import adminRoutes from "./admin.routes";
import reportRoutes from "./report.routes";
import documentRoutes from "./document.routes";
import notificationRoutes from "./notification.routes";
import disputeRoutes from "./dispute.routes";
import governmentRoutes from "./government.routes";
import walletRoutes from "./wallet.routes";

const apiRouter = Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/properties", propertyRoutes);
apiRouter.use("/transfers", transferRoutes);
apiRouter.use("/verification", verificationRoutes);
apiRouter.use("/blockchain", blockchainRoutes);
apiRouter.use("/fraud", fraudRoutes);
apiRouter.use("/admin", adminRoutes);
apiRouter.use("/reports", reportRoutes);
apiRouter.use("/documents", documentRoutes);
apiRouter.use("/notifications", notificationRoutes);
apiRouter.use("/disputes", disputeRoutes);
apiRouter.use("/government", governmentRoutes);
apiRouter.use("/wallet", walletRoutes);

export default apiRouter;
