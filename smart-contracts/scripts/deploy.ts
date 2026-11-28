import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // 1. Deploy LandRegistry
  const LandRegistryFactory = await ethers.getContractFactory("LandRegistry");
  const landRegistry = await LandRegistryFactory.deploy();
  await landRegistry.waitForDeployment();
  const landRegistryAddress = await landRegistry.getAddress();
  console.log("LandRegistry deployed to:", landRegistryAddress);

  // 2. Deploy LandCoin (LDC)
  const LandCoinFactory = await ethers.getContractFactory("LandCoin");
  const landCoin = await LandCoinFactory.deploy();
  await landCoin.waitForDeployment();
  const landCoinAddress = await landCoin.getAddress();
  console.log("LandCoin (LDC) deployed to:", landCoinAddress);

  // 3. Deploy LandEscrow (passing LandCoin address)
  const LandEscrowFactory = await ethers.getContractFactory("LandEscrow");
  const landEscrow = await LandEscrowFactory.deploy(landCoinAddress);
  await landEscrow.waitForDeployment();
  const landEscrowAddress = await landEscrow.getAddress();
  console.log("LandEscrow deployed to:", landEscrowAddress);

  // Export addresses and ABIs
  const backendConfigDir = path.resolve(__dirname, "../../backend/src/config");
  const frontendConfigDir = path.resolve(__dirname, "../../frontend/src/config");

  fs.mkdirSync(backendConfigDir, { recursive: true });
  fs.mkdirSync(frontendConfigDir, { recursive: true });

  const landRegistryArtifact = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, "../artifacts/contracts/LandRegistry.sol/LandRegistry.json"), "utf8")
  );
  const landCoinArtifact = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, "../artifacts/contracts/LandCoin.sol/LandCoin.json"), "utf8")
  );
  const landEscrowArtifact = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, "../artifacts/contracts/LandEscrow.sol/LandEscrow.json"), "utf8")
  );

  const exportPayload = {
    address: landRegistryAddress,
    deployer: deployer.address,
    network: "localhost",
    chainId: 31337,
    deployedAt: new Date().toISOString(),
    abi: landRegistryArtifact.abi,
    landCoin: {
      address: landCoinAddress,
      abi: landCoinArtifact.abi,
    },
    landEscrow: {
      address: landEscrowAddress,
      abi: landEscrowArtifact.abi,
    },
  };

  fs.writeFileSync(path.join(backendConfigDir, "contractData.json"), JSON.stringify(exportPayload, null, 2));
  fs.writeFileSync(path.join(frontendConfigDir, "contractData.json"), JSON.stringify(exportPayload, null, 2));

  console.log("Contracts configuration and ABIs exported successfully to backend and frontend!");
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
