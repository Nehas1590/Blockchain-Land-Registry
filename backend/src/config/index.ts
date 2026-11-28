import dotenv from "dotenv";
import path from "path";
import fs from "fs";

dotenv.config();

let contractData = {
  address: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  abi: [] as any[],
  network: "localhost",
};

const contractDataPath = path.resolve(__dirname, "./contractData.json");
if (fs.existsSync(contractDataPath)) {
  try {
    contractData = JSON.parse(fs.readFileSync(contractDataPath, "utf-8"));
  } catch (err) {
    console.warn("Could not read contractData.json, using defaults");
  }
}

export const config = {
  port: parseInt(process.env.PORT || "5000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  databaseUrl: process.env.DATABASE_URL || "file:./dev.db",
  jwtSecret: process.env.JWT_SECRET || "super_secure_blockchain_land_registry_jwt_secret_key_2026_academic_demo",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",

  // Blockchain
  blockchainRpcUrl: process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:8545",
  chainId: parseInt(process.env.CHAIN_ID || "31337", 10),
  registrarPrivateKey:
    process.env.REGISTRAR_PRIVATE_KEY ||
    "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", // Hardhat Account #0
  contractAddress: process.env.LAND_REGISTRY_CONTRACT_ADDRESS || contractData.address,
  contractAbi: contractData.abi,
  landCoinAddress: process.env.LAND_COIN_CONTRACT_ADDRESS || (contractData as any).landCoin?.address || "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  landCoinAbi: (contractData as any).landCoin?.abi || [],
  landEscrowAddress: process.env.LAND_ESCROW_CONTRACT_ADDRESS || (contractData as any).landEscrow?.address || "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
  landEscrowAbi: (contractData as any).landEscrow?.abi || [],

  // IPFS
  ipfsProvider: process.env.IPFS_PROVIDER || "LOCAL_ADAPTER",
  pinataApiKey: process.env.PINATA_API_KEY || "",
  pinataApiSecret: process.env.PINATA_API_SECRET || "",
  pinataJwt: process.env.PINATA_JWT || "",
  ipfsGateway: process.env.IPFS_GATEWAY || "https://gateway.pinata.cloud/ipfs/",

  // Storage
  uploadDir: path.resolve(process.env.UPLOAD_DIR || "./uploads"),
};
