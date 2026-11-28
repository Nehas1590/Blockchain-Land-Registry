# BLOCKCHAIN-BASED SECURE DIGITAL LAND REGISTRATION AND OWNERSHIP MANAGEMENT SYSTEM USING IPFS

> **Final-Year Engineering Major Project**  
> **Domain:** Blockchain Technology, Decentralized Storage (IPFS), Cryptographic Data Integrity, and E-Governance

---

## 1. Project Overview & Problem Statement

Land registration in conventional systems suffers from severe systemic vulnerabilities:
1. **Double Selling (Multiple Conveyance Fraud):** Unscrupulous sellers executing multiple deeds for the same land parcel to different buyers before revenue mutations are posted.
2. **Document Forgery & Modification:** Paper title deeds or centralized PDF records altered after execution.
3. **Delayed Mutations & Manual Paperwork:** Opaque manual verification cycles taking months at sub-registrar offices.
4. **Lack of Transparency & Notifications:** Affected buyers and lawful owners receive no real-time notification of conflicting transfer attempts or border claims.

### The Solution:
This project implements an end-to-end decentralized land registry prototype integrating an **Ethereum Solidity smart contract** (`LandRegistry.sol`), **IPFS decentralized storage**, and **SHA-256 cryptographic document hashing**. It guarantees that:
- Every property parcel has a unique, deterministic normalized jurisdiction key (`STATE-DIST-TALUK-VLG-SURVEY-SUBDIV`).
- Only **one active recorded owner** can exist at any given time.
- All title deed contents are hashed (`SHA-256`) and archived on **IPFS**, storing only the 32-byte hash and IPFS CID on-chain.
- Any attempt to sell previously transferred land or execute simultaneous competing transfers is automatically blocked by the smart contract and fraud detection engine.
- Active legal disputes immediately freeze on-chain title mutation until officially resolved by an authorized registrar.

---

## 2. System Architecture

```
                                  +-------------------------------------------------------------+
                                  |                     USER INTERFACE (VITE + REACT)           |
                                  |   - Citizen / Landowner Portal      - Buyer Marketplace     |
                                  |   - Government Registrar Review    - Notification Center    |
                                  |   - Bhoomi/Kaveri Integration      - Dispute Management     |
                                  +------------------------------+------------------------------+
                                                                 | REST API (JSON / FormData)
                                                                 v
+-------------------------------------------------------------------------------------------------------------------------------+
|                                                BACKEND SERVER (EXPRESS + TYPESCRIPT)                                          |
|                                                                                                                               |
|   +--------------------------+    +--------------------------+    +--------------------------+    +-----------------------+   |
|   |   Authentication & JWT   |    |  Jurisdiction Normalizer |    |  Double-Sale Prevention  |    |  Government Gateway   |   |
|   |  - Role-Based Access     |    |  - Canonical Spatial Key |    |  - Concurrency Screening |    |  - Bhoomi RTC Query   |   |
|   |  - bcrypt Hashing        |    |  - Survey Conflict Check |    |  - Disputed Parcel Lock  |    |  - Kaveri Valuation   |   |
|   +--------------------------+    +--------------------------+    +--------------------------+    +-----------------------+   |
|                                                                                                                               |
|   +-----------------------------------------+                     +-------------------------------------------------------+   |
|   |       Cryptographic Hashing (SHA-256)   |                     |                Immutable Audit Service                |   |
|   |  - Buffer integrity verification        |                     |  - Tamper-evident activity logs                       |   |
|   +--------------------+--------------------+                     +---------------------------+---------------------------+   |
+------------------------|----------------------------------------------------------------------|-------------------------------+
                         |                                                                      |
                         v                                                                      v
        +----------------------------------+                                  +-----------------------------------+
        |       IPFS STORAGE LAYER         |                                  |        SQLITE DATABASE (PRISMA)   |
        |  - Decentralized document blobs  |                                  |  - Fast relational query indexing |
        |  - Cryptographic Content ID(CID) |                                  |  - Users, applications, alerts    |
        |  - Local offline mock adapter    |                                  |  - Seeded realistic state records |
        +----------------------------------+                                  +-----------------------------------+
                         |
                         v
+-------------------------------------------------------------------------------------------------------------------------------+
|                                          ETHEREUM BLOCKCHAIN (SOLIDITY ^0.8.20 COMPATIBLE)                                    |
|                                                                                                                               |
|   Contract: LandRegistry.sol  [Deployed at: 0x5FbDB2315678afecb367f032d93F642f64180aa3 | Chain ID: 31337]                     |
|                                                                                                                               |
|   - registerLand(...)           : Registrar-enforced canonical title minting                                                  |
|   - verifyLand(...)             : On-chain SHA-256 deed hash validation                                                       |
|   - transferOwnership(...)      : Single-owner conveyance; strictly prevents double sales                                      |
|   - deactivateOrFlagRecord(...) : Freezes disputed parcels; blocks any transfer mutation                                      |
|   - getOwnershipHistory(...)    : Chronological immutable provenance trail                                                    |
+-------------------------------------------------------------------------------------------------------------------------------+
```

---

## 3. Technology Stack

| Layer | Technology | Purpose in Final-Year Project |
| :--- | :--- | :--- |
| **Smart Contract** | Solidity `>=0.8.20 <0.9.0` | OpenZeppelin AccessControl, state transitions, provenance ledger |
| **Blockchain VM** | Hardhat Local Node / Remix VM | Local gasless testing, transaction execution, block exploration |
| **Decentralized Storage** | IPFS (CIDv0 / CIDv1) | Off-chain deed storage with integrated Local Adapter fallback |
| **Document Security** | SHA-256 Hashing | Cryptographic verification of uploaded PDFs and deeds |
| **Backend API** | Node.js, Express, TypeScript | REST endpoints, JWT authentication, fraud engine, audit trail |
| **Database** | SQLite via Prisma ORM | Fast indexed relational storage, pre-seeded Karnataka records |
| **Frontend** | React 18, Vite, Tailwind CSS | Government portal UI (Navy `#0f172a` & Sky Blue `#0284c7`) |
| **PDF Generation** | PDFKit | Tamper-verifiable digital land registration certificates |

---

## 4. User Roles & Capabilities

### 1. Citizen / Landowner
- Register and login with secure bcrypt password hashing.
- View personalized dashboard with owned properties and applications.
- Submit new land registration applications with survey numbers and documents.
- Upload supporting documents (Sale Deed, RTC/Pahani, Tax Receipts).
- Initiate property transfers to verified buyers.
- Raise legal or survey disputes on contested parcels.
- Receive live in-app notifications on registration/transfer status.
- Download digitally verifiable PDF registration receipts.

### 2. Buyer
- Browse and search registered land parcels by survey number, district, taluk, or village.
- Inspect registered owner names with privacy masking.
- Verify property ID, on-chain hash integrity, and encumbrance/dispute flags.
- Directly submit **Purchase Applications** with offered consideration.
- Review and accept incoming transfer requests from sellers.
- Track application status and receive notifications.

### 3. Government Registrar / State Admin
- Secure officer login (`admin@landregistry.gov.in`, `registrar.blr@landregistry.gov.in`).
- Review incoming registration queue with deed previews and hash cross-checks.
- Approve or reject applications (triggers smart contract `registerLand`).
- Review transfer applications and execute on-chain conveyance (`transferOwnership`).
- Monitor suspicious fraud alerts (double-sale attempts, unauthorized sellers).
- Manage disputes: Mark `PENDING`, `UNDER_REVIEW`, `RESOLVED`, or `REJECTED`.
- Access complete transaction explorer and tamper-evident audit history.

---

## 5. Step-by-Step Installation & Running Commands

### Prerequisites
- Node.js version 18.x or 20.x installed
- npm version 9.x or higher

### Step 1: Clone or Open Project
```powershell
cd c:\Users\nehas\Desktop\Blockchain-Land-Registry
```

### Step 2: Install Dependencies
```powershell
# In root directory
npm install

# In backend directory
cd backend
npm install
cd ..

# In frontend directory
cd frontend
npm install
cd ..
```

### Step 3: Database Setup & Seed Data
```powershell
cd backend
# Synchronize SQLite database schema
npm run prisma:push

# Seed realistic demo users, properties, and audit records
npm run prisma:seed
cd ..
```

### Step 4: Run the Automated 12-Scenario Academic Test Suite
```powershell
# Runs complete verification of double-sale prevention, tampering detection, and dispute locking
npm run test:scenarios
```

### Step 5: Start the Development Servers
In two separate PowerShell terminals:

**Terminal 1 (Backend API Server):**
```powershell
cd backend
npm run dev
# Running on http://localhost:5000
```

**Terminal 2 (Frontend Web Portal):**
```powershell
cd frontend
npm run dev
# Running on http://localhost:5173
```

---

## 6. Pre-Configured Demo Accounts for Viva Voce

All accounts are pre-seeded with the password: **`Password123!`**  
*(A convenient **"Demo Role"** switcher is available directly in the top Navbar for 1-click evaluation!)*

| Role | Name | Email | Jurisdiction / Wallet |
| :--- | :--- | :--- | :--- |
| **State Admin** | Vikram Malhotra | `admin@landregistry.gov.in` | Karnataka State (`0xf39F...2266`) |
| **Registrar (BLR)** | Kavitha Sundaram | `registrar.blr@landregistry.gov.in` | Bengaluru Urban (`0x7099...79C8`) |
| **Registrar (MYS)** | Dr. Ramesh Hegde | `registrar.mysore@landregistry.gov.in` | Mysuru Division (`0x3C44...93BC`) |
| **Landowner** | Rajeshwar Rao | `rajeshwar.rao@example.com` | Survey #104, Yelahanka |
| **Landowner** | Ananya Deshmukh | `ananya.deshmukh@example.com` | Survey #208, Varthur |
| **Buyer** | Arjun Venkatesh | `arjun.venkatesh@example.com` | Verified Buyer Account |
| **Buyer** | Priya Nair | `priya.nair@example.com` | Verified Buyer Account |

---

## 7. Execution of Required Test Scenarios (100% Pass)

The automated test script located at [backend/tests/scenarios_1_to_12.ts](file:///c:/Users/nehas/Desktop/Blockchain-Land-Registry/backend/tests/scenarios_1_to_12.ts) validates every scenario:

| # | Test Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TEST 1** | Citizen Registration & Login | User created, bcrypt hash matches, JWT token signed & verified | Validated successfully | **PASS** |
| **TEST 2** | Submit Land Registration | SHA-256 calculated, IPFS CID created, application saved with `PENDING_REVIEW` | Application created with IPFS CID | **PASS** |
| **TEST 3** | Registrar Approves Registration | Status changed to `ACTIVE`, Property record created, on-chain event logged | Approved & ACTIVE on ledger | **PASS** |
| **TEST 4** | Property Search | Property searchable by survey number and district | Returned parcel specifications | **PASS** |
| **TEST 5** | Verify Unchanged Document | Recomputed SHA-256 matches on-chain hash | `RECORD_VERIFIED_AGAINST_SYSTEM` | **PASS** |
| **TEST 6** | Detect Tampered Document | Altered document yields different hash; mismatch flagged | `DOCUMENT_HASH_MISMATCH` detected & logged | **PASS** |
| **TEST 7** | Transfer Property (Ravi -> Buyer A) | Valid owner initiates transfer; registrar executes conveyance | Ownership updated to Buyer A | **PASS** |
| **TEST 8** | Confirm Buyer A is Owner | Buyer A is sole active recorded owner; Ravi is marked previous owner | Provenance updated | **PASS** |
| **TEST 9** | **Double-Sale Prevention** (Ravi -> Buyer B) | **Reject transfer because Ravi is no longer the recorded owner** | **BLOCKED with `CRITICAL_CONFLICT`** | **PASS** |
| **TEST 10** | Unauthorized Transfer Attempt | Non-owner attempting transfer is rejected | Blocked with `UNAUTHORIZED_SELLER` | **PASS** |
| **TEST 11** | Dispute Transfer Lock & Resolution | Active dispute flags parcel `FLAGGED_DISPUTED`; blocks transfer until resolved | Transfer locked; unlocked upon resolution | **PASS** |
| **TEST 12** | Comprehensive Audit Trail | All lifecycle events recorded in tamper-evident audit history | 100% events confirmed in `AuditLog` | **PASS** |

---

## 8. Smart Contract Deployment & Remix Instructions

If you wish to demonstrate the smart contract inside **Remix IDE** during your viva:

1. Open [Remix Ethereum IDE](https://remix.ethereum.org).
2. Create a new file in contracts folder: `LandRegistry.sol`.
3. Paste the contents of [smart-contracts/contracts/LandRegistry.sol](file:///c:/Users/nehas/Desktop/Blockchain-Land-Registry/smart-contracts/contracts/LandRegistry.sol).
4. In the **Solidity Compiler** tab:
   - Select compiler version `0.8.20` or higher.
   - Click **Compile LandRegistry.sol**.
5. In the **Deploy & Run Transactions** tab:
   - Environment: **Remix VM (Cancun)** or **Injected Provider - MetaMask**.
   - Click **Deploy**.
6. The deployer account automatically receives `DEFAULT_ADMIN_ROLE` and `REGISTRAR_ROLE`.
7. You can interact directly with:
   - `registerLand`: Supply property ID, jurisdiction key, owner address, document hash, IPFS CID.
   - `verifyLand`: Verifies document hash match.
   - `transferOwnership`: Demonstrates ownership transfer and rejection of unauthorized callers.
   - `deactivateOrFlagRecord`: Demonstrates legal dispute freezing.

---

## 9. Comprehensive Viva Voce Questions & Answers

### Q1: Why do we use Blockchain for Land Registration?
**Answer:** Traditional land registries rely on centralized relational databases managed by revenue officials. Centralized databases have single points of failure, can be modified by rogue database administrators, and lack cryptographic proof of state transitions. Blockchain provides an **immutable, append-only, decentralized ledger** where every ownership mutation is signed by authorized private keys and timestamped into blocks, making retroactive tampering mathematically impossible.

### Q2: Why don't we store the actual PDF deed directly on the blockchain?
**Answer:** Ethereum storage is extremely expensive (storing 1 MB on Ethereum can cost hundreds or thousands of dollars in gas fees) and public blockchain data is readable by all network nodes, compromising citizen privacy. Instead, we follow the industry-standard **off-chain storage, on-chain anchoring** architecture:
1. The raw PDF is stored off-chain on **IPFS** (or a local encrypted storage adapter).
2. The cryptographic **SHA-256 hash** (32 bytes) and the **IPFS CID** are anchored on the blockchain.
3. If anyone tampers with even a single punctuation mark in the document, its SHA-256 hash completely changes (the *Avalanche Effect*), failing the on-chain `verifyLand` comparison.

### Q3: How does the system solve the Double Selling problem?
**Answer:** In traditional paper registries, double selling occurs because there is a latency gap between signing a sale agreement and the revenue mutation being officially recorded. In our system:
1. The smart contract enforces **strict single active ownership**: mapping `_properties[propertyId].currentOwner`.
2. Before any transfer can be initiated or approved, the backend and smart contract check:
   `require(msg.sender == record.currentOwner || hasRole(REGISTRAR_ROLE, msg.sender))`
3. When Ravi transfers to Buyer A, the contract updates `record.currentOwner = Buyer A` and appends Ravi to `_ownershipHistories`.
4. If Ravi subsequently attempts to sell the same land to Buyer B, the system detects that Ravi is now the `previousOwner`, halts execution with `CRITICAL_CONFLICT`, logs an `UNAUTHORIZED_SELLER` fraud alert, and rejects the transaction.

### Q4: How does Dispute Management work?
**Answer:** Any citizen or claimant can raise a formal dispute with evidence. When filed, the property's status transitions to `FLAGGED_DISPUTED` both in the database and on the smart contract (`deactivateOrFlagRecord`). While a parcel has status `FLAGGED_DISPUTED`, the smart contract `transferOwnership` function strictly requires:
`require(record.status == PropertyStatus.ACTIVE || record.status == PropertyStatus.PENDING_TRANSFER, "Property is frozen, disputed, or inactive")`
Thus, no conveyance or deed registration can take place until the dispute is reviewed and marked `RESOLVED` by an authorized registrar.

### Q5: How does this integrate with Karnataka State Portals (Bhoomi & Kaveri)?
**Answer:** The project includes an interoperability gateway:
- **Bhoomi (RTC / Pahani):** Cross-references survey numbers with state revenue records to ensure that the applicant's name matches the registered Khathedar in the official Land Revenue ledger before blockchain minting.
- **Kaveri 2.0:** Computes government guidance values, stamp duty (5%), registration fees (1%), and surcharge cess according to the Karnataka Stamp Act 1957, preparing the parcel for sub-registrar mutation.

