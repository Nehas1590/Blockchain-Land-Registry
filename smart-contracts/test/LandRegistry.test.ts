import { expect } from "chai";
import { ethers } from "hardhat";
import { LandRegistry } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("LandRegistry Smart Contract Tests", function () {
  let landRegistry: LandRegistry;
  let admin: HardhatEthersSigner;
  let registrar: HardhatEthersSigner;
  let ownerA: HardhatEthersSigner;
  let buyerB: HardhatEthersSigner;
  let buyerC: HardhatEthersSigner;
  let unauthorizedUser: HardhatEthersSigner;

  const samplePropId = "PROP-KA-BLRU-2026-001";
  const sampleKey = "KA-BLRU-BLRN-VLG01-SY104-01";
  const sampleHash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
  const sampleCID = "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco";

  beforeEach(async function () {
    [admin, registrar, ownerA, buyerB, buyerC, unauthorizedUser] = await ethers.getSigners();

    const LandRegistryFactory = await ethers.getContractFactory("LandRegistry");
    landRegistry = await LandRegistryFactory.deploy();
    await landRegistry.waitForDeployment();

    // Grant registrar role to registrar account
    const REGISTRAR_ROLE = await landRegistry.REGISTRAR_ROLE();
    await landRegistry.grantRole(REGISTRAR_ROLE, registrar.address);
  });

  describe("1. Access Control and Deployment", function () {
    it("Should grant DEFAULT_ADMIN_ROLE and REGISTRAR_ROLE to deployer", async function () {
      const adminRole = await landRegistry.DEFAULT_ADMIN_ROLE();
      const registrarRole = await landRegistry.REGISTRAR_ROLE();

      expect(await landRegistry.hasRole(adminRole, admin.address)).to.be.true;
      expect(await landRegistry.hasRole(registrarRole, admin.address)).to.be.true;
      expect(await landRegistry.hasRole(registrarRole, registrar.address)).to.be.true;
      expect(await landRegistry.hasRole(registrarRole, unauthorizedUser.address)).to.be.false;
    });
  });

  describe("2. Land Registration Workflow", function () {
    it("Should allow an authorized registrar to register valid land", async function () {
      await expect(
        landRegistry.connect(registrar).registerLand(
          samplePropId,
          sampleKey,
          ownerA.address,
          sampleHash,
          sampleCID,
          "TX-APP-001"
        )
      )
        .to.emit(landRegistry, "LandRegistered")
        .withArgs(samplePropId, sampleKey, ownerA.address, sampleHash, sampleCID, (val: any) => val > 0);

      const record = await landRegistry.getLandRecord(samplePropId);
      expect(record.propertyId).to.equal(samplePropId);
      expect(record.jurisdictionKey).to.equal(sampleKey);
      expect(record.currentOwner).to.equal(ownerA.address);
      expect(record.status).to.equal(0); // PropertyStatus.ACTIVE
    });

    it("Should reject registration attempt by unauthorized caller", async function () {
      await expect(
        landRegistry.connect(unauthorizedUser).registerLand(
          samplePropId,
          sampleKey,
          ownerA.address,
          sampleHash,
          sampleCID,
          "TX-APP-002"
        )
      ).to.be.revertedWithCustomError(landRegistry, "AccessControlUnauthorizedAccount");
    });

    it("Should reject duplicate registration with identical property ID", async function () {
      await landRegistry.connect(registrar).registerLand(
        samplePropId,
        sampleKey,
        ownerA.address,
        sampleHash,
        sampleCID,
        "TX-APP-001"
      );

      await expect(
        landRegistry.connect(registrar).registerLand(
          samplePropId,
          "KA-BLRU-BLRN-VLG01-SY104-02",
          ownerA.address,
          sampleHash,
          sampleCID,
          "TX-APP-002"
        )
      ).to.be.revertedWith("Property ID already registered");
    });

    it("Should reject duplicate registration with identical jurisdiction key", async function () {
      await landRegistry.connect(registrar).registerLand(
        samplePropId,
        sampleKey,
        ownerA.address,
        sampleHash,
        sampleCID,
        "TX-APP-001"
      );

      await expect(
        landRegistry.connect(registrar).registerLand(
          "PROP-KA-BLRU-2026-002",
          sampleKey, // Same normalized key
          buyerB.address,
          sampleHash,
          sampleCID,
          "TX-APP-002"
        )
      ).to.be.revertedWith("Jurisdiction key is already registered to an active or pending property");
    });
  });

  describe("3. Document and Land Verification", function () {
    beforeEach(async function () {
      await landRegistry.connect(registrar).registerLand(
        samplePropId,
        sampleKey,
        ownerA.address,
        sampleHash,
        sampleCID,
        "TX-APP-001"
      );
    });

    it("Should return isValid=true for matching document hash and active status", async function () {
      const result = await landRegistry.verifyLand(samplePropId, sampleHash);
      expect(result.isValid).to.be.true;
      expect(result.status).to.equal(0); // ACTIVE
      expect(result.owner).to.equal(ownerA.address);
    });

    it("Should return isValid=false when provided document hash does not match", async function () {
      const alteredHash = "fa28b123456789abcdef0123456789abcdef0123456789abcdef0123456789ab";
      const result = await landRegistry.verifyLand(samplePropId, alteredHash);
      expect(result.isValid).to.be.false;
    });
  });

  describe("4. Ownership Transfer and Fraud Prevention", function () {
    const transferHash = "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0";
    const transferCID = "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG";

    beforeEach(async function () {
      await landRegistry.connect(registrar).registerLand(
        samplePropId,
        sampleKey,
        ownerA.address,
        sampleHash,
        sampleCID,
        "TX-APP-001"
      );
    });

    it("Should allow current owner to transfer ownership", async function () {
      await expect(
        landRegistry.connect(ownerA).transferOwnership(
          samplePropId,
          buyerB.address,
          transferHash,
          transferCID,
          "TX-TRANSFER-001"
        )
      )
        .to.emit(landRegistry, "OwnershipTransferred")
        .withArgs(samplePropId, ownerA.address, buyerB.address, transferHash, transferCID, (val: any) => val > 0);

      const record = await landRegistry.getLandRecord(samplePropId);
      expect(record.currentOwner).to.equal(buyerB.address);
      expect(record.previousOwner).to.equal(ownerA.address);
      expect(record.transferCount).to.equal(1);
    });

    it("Should allow authorized registrar to execute verified transfer", async function () {
      await expect(
        landRegistry.connect(registrar).transferOwnership(
          samplePropId,
          buyerB.address,
          transferHash,
          transferCID,
          "TX-TRANSFER-REG-001"
        )
      ).to.emit(landRegistry, "OwnershipTransferred");

      const record = await landRegistry.getLandRecord(samplePropId);
      expect(record.currentOwner).to.equal(buyerB.address);
    });

    it("Should reject transfer from an unauthorized caller", async function () {
      await expect(
        landRegistry.connect(unauthorizedUser).transferOwnership(
          samplePropId,
          buyerB.address,
          transferHash,
          transferCID,
          "TX-TRANSFER-UNAUTH"
        )
      ).to.be.revertedWith("Caller is neither property owner nor authorized registrar");
    });

    it("Should reject repeated transfer attempt by former owner (Scenario 3)", async function () {
      // Step 1: Owner A transfers to Buyer B
      await landRegistry.connect(ownerA).transferOwnership(
        samplePropId,
        buyerB.address,
        transferHash,
        transferCID,
        "TX-TRANSFER-001"
      );

      // Step 2: Former Owner A tries to sell to Buyer C -> Must FAIL
      await expect(
        landRegistry.connect(ownerA).transferOwnership(
          samplePropId,
          buyerC.address,
          transferHash,
          transferCID,
          "TX-TRANSFER-ILLEGAL"
        )
      ).to.be.revertedWith("Caller is neither property owner nor authorized registrar");
    });

    it("Should reject transfer on a flagged or disputed property", async function () {
      // Registrar flags property
      await landRegistry.connect(registrar).deactivateOrFlagRecord(
        samplePropId,
        2, // FLAGGED_DISPUTED
        "Dispute raised by survey office"
      );

      await expect(
        landRegistry.connect(ownerA).transferOwnership(
          samplePropId,
          buyerB.address,
          transferHash,
          transferCID,
          "TX-TRANSFER-DISPUTED"
        )
      ).to.be.revertedWith("Property is frozen, disputed, or inactive");
    });

    it("Should maintain full audit history across multiple transfers", async function () {
      // Transfer 1: Owner A -> Buyer B
      await landRegistry.connect(ownerA).transferOwnership(
        samplePropId,
        buyerB.address,
        transferHash,
        transferCID,
        "TX-001"
      );

      // Transfer 2: Buyer B -> Buyer C
      const transferHash2 = "b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef01";
      await landRegistry.connect(buyerB).transferOwnership(
        samplePropId,
        buyerC.address,
        transferHash2,
        transferCID,
        "TX-002"
      );

      const history = await landRegistry.getOwnershipHistory(samplePropId);
      expect(history.length).to.equal(3); // Initial registration + 2 transfers
      expect(history[0].toOwner).to.equal(ownerA.address);
      expect(history[1].toOwner).to.equal(buyerB.address);
      expect(history[2].toOwner).to.equal(buyerC.address);
    });
  });
});
