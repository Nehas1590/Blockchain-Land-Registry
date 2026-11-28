import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { config } from "./config";
import apiRouter from "./routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

// Ensure upload directory exists
if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true });
}

// Middleware
const isProduction = config.nodeEnv === "production";
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5000",
  "http://127.0.0.1:5000",
  config.clientUrl,
  process.env.RENDER_EXTERNAL_URL,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g., mobile apps, curl, server-to-server, or same-origin SPA)
      if (!origin) {
        return callback(null, true);
      }

      // In development mode, allow localhost and local subnet addresses
      if (!isProduction) {
        if (
          origin.startsWith("http://localhost:") ||
          origin.startsWith("http://127.0.0.1:") ||
          origin.startsWith("http://192.168.") ||
          origin.startsWith("http://10.") ||
          origin.startsWith("http://172.")
        ) {
          return callback(null, true);
        }
      }

      // In production mode, strictly allow configured domains (CLIENT_URL, RENDER_EXTERNAL_URL, or localhost)
      const isAllowed = allowedOrigins.some((allowed) => {
        const cleanAllowed = allowed.replace(/\/+$/, "");
        const cleanOrigin = origin.replace(/\/+$/, "");
        return cleanAllowed === cleanOrigin;
      });

      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked: Origin ${origin} not permitted.`));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Static uploads serving
app.use("/uploads", express.static(config.uploadDir));

// API health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    project: "Blockchain-Based Land Registration and Fraud Detection Using IPFS",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    ipfsProvider: config.ipfsProvider,
    blockchain: {
      chainId: config.chainId,
      rpcUrl: config.blockchainRpcUrl,
      contractAddress: config.contractAddress,
    },
  });
});

// Mount modular API v1
app.use("/api/v1", apiRouter);

// Centralized error handler
app.use(errorHandler);

// Production static frontend serving (SPA fallback)
const possibleFrontendPaths = [
  path.resolve(__dirname, "../../frontend/dist"),
  path.resolve(__dirname, "../frontend/dist"),
  path.resolve(process.cwd(), "frontend/dist"),
];

for (const fePath of possibleFrontendPaths) {
  if (fs.existsSync(fePath)) {
    console.log(`📦 Serving static frontend SPA build from: ${fePath}`);
    app.use(express.static(fePath));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
        return next();
      }
      res.sendFile(path.join(fePath, "index.html"));
    });
    break;
  }
}

const PORT = config.port;

if (process.env.NODE_ENV !== "test") {
  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Land Registry Backend API Server Running!`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`🔗 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`🌐 IPFS Mode: ${config.ipfsProvider}`);
    console.log(`⛓️  Blockchain RPC: ${config.blockchainRpcUrl}`);
    console.log(`====================================================`);
  });

  server.on("error", (err: any) => {
    if (err.code === "EADDRINUSE") {
      console.error(`\n⚠️ Port ${PORT} is already in use by another running Node process.`);
      console.error(`👉 Run this in PowerShell to free port ${PORT}:`);
      console.error(`   Stop-Process -Id (Get-NetTCPConnection -LocalPort ${PORT}).OwningProcess -Force\n`);
    } else {
      console.error("Server error:", err);
    }
  });
}

export default app;
