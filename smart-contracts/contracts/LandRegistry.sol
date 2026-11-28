// SPDX-License-Identifier: MIT
pragma solidity >=0.8.20 <0.9.0;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title LandRegistry
 * @dev Tamper-evident, role-governed land registration and ownership audit smart contract.
 * Note: This records verified state transitions approved through authorized workflows.
 * IPFS content identifiers and document hashes ensure integrity of off-chain records.
 */
contract LandRegistry is AccessControl, ReentrancyGuard {
    bytes32 public constant REGISTRAR_ROLE = keccak256("REGISTRAR_ROLE");

    enum PropertyStatus {
        ACTIVE,
        PENDING_TRANSFER,
        FLAGGED_DISPUTED,
        DEACTIVATED
    }

    struct LandRecord {
        string propertyId;
        string jurisdictionKey;
        address currentOwner;
        string documentHash;
        string ipfsCID;
        uint256 registrationTimestamp;
        PropertyStatus status;
        address previousOwner;
        uint256 transferCount;
        string lastTransactionRef;
        bool exists;
    }

    struct OwnershipHistory {
        address fromOwner;
        address toOwner;
        string documentHash;
        string ipfsCID;
        uint256 timestamp;
        string transactionRef;
    }

    // Storage mappings
    mapping(string => LandRecord) private _properties;
    mapping(string => string) private _jurisdictionKeyToPropertyId;
    mapping(string => OwnershipHistory[]) private _ownershipHistories;
    string[] private _allPropertyIds;

    // Events
    event LandRegistered(
        string indexed propertyId,
        string jurisdictionKey,
        address indexed owner,
        string documentHash,
        string ipfsCID,
        uint256 timestamp
    );

    event OwnershipTransferInitiated(
        string indexed propertyId,
        address indexed currentOwner,
        address indexed newOwner,
        uint256 timestamp
    );

    event OwnershipTransferred(
        string indexed propertyId,
        address indexed previousOwner,
        address indexed newOwner,
        string documentHash,
        string ipfsCID,
        uint256 timestamp
    );

    event RegistrationFlagged(
        string indexed propertyId,
        PropertyStatus status,
        string reason,
        uint256 timestamp
    );

    event RegistrationStatusChanged(
        string indexed propertyId,
        PropertyStatus oldStatus,
        PropertyStatus newStatus,
        uint256 timestamp
    );

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(REGISTRAR_ROLE, msg.sender);
    }

    /**
     * @notice Registers a new land record after authoritative registrar verification.
     * @dev Prevents duplicate active property registrations under the same normalized jurisdiction key.
     */
    function registerLand(
        string memory propertyId,
        string memory jurisdictionKey,
        address owner,
        string memory documentHash,
        string memory ipfsCID,
        string memory txRef
    ) external onlyRole(REGISTRAR_ROLE) nonReentrant {
        require(bytes(propertyId).length > 0, "Property ID cannot be empty");
        require(bytes(jurisdictionKey).length > 0, "Jurisdiction key cannot be empty");
        require(owner != address(0), "Owner cannot be zero address");
        require(!_properties[propertyId].exists, "Property ID already registered");

        // Duplicate jurisdiction key check: ensure key does not point to an active or flagged property
        string memory existingPropertyId = _jurisdictionKeyToPropertyId[jurisdictionKey];
        if (bytes(existingPropertyId).length > 0) {
            LandRecord storage existing = _properties[existingPropertyId];
            require(
                existing.status == PropertyStatus.DEACTIVATED,
                "Jurisdiction key is already registered to an active or pending property"
            );
        }

        LandRecord memory newLand = LandRecord({
            propertyId: propertyId,
            jurisdictionKey: jurisdictionKey,
            currentOwner: owner,
            documentHash: documentHash,
            ipfsCID: ipfsCID,
            registrationTimestamp: block.timestamp,
            status: PropertyStatus.ACTIVE,
            previousOwner: address(0),
            transferCount: 0,
            lastTransactionRef: txRef,
            exists: true
        });

        _properties[propertyId] = newLand;
        _jurisdictionKeyToPropertyId[jurisdictionKey] = propertyId;
        _allPropertyIds.push(propertyId);

        // Initial ownership history entry
        _ownershipHistories[propertyId].push(OwnershipHistory({
            fromOwner: address(0),
            toOwner: owner,
            documentHash: documentHash,
            ipfsCID: ipfsCID,
            timestamp: block.timestamp,
            transactionRef: txRef
        }));

        emit LandRegistered(propertyId, jurisdictionKey, owner, documentHash, ipfsCID, block.timestamp);
    }

    /**
     * @notice Verifies property authenticity and document hash consistency.
     */
    function verifyLand(string memory propertyId, string memory documentHash)
        external
        view
        returns (bool isValid, PropertyStatus status, address owner)
    {
        LandRecord storage record = _properties[propertyId];
        if (!record.exists) {
            return (false, PropertyStatus.DEACTIVATED, address(0));
        }

        bool hashMatch = keccak256(bytes(record.documentHash)) == keccak256(bytes(documentHash));
        bool isRecordActive = (record.status == PropertyStatus.ACTIVE);

        return (hashMatch && isRecordActive, record.status, record.currentOwner);
    }

    /**
     * @notice Transfers ownership of an active property.
     * Can be invoked by the current owner or by an authorized registrar fulfilling a verified transfer workflow.
     */
    function transferOwnership(
        string memory propertyId,
        address newOwner,
        string memory newDocumentHash,
        string memory newIpfsCID,
        string memory txRef
    ) external nonReentrant {
        require(_properties[propertyId].exists, "Property not registered");
        require(newOwner != address(0), "New owner cannot be zero address");

        LandRecord storage record = _properties[propertyId];

        // Authorization check: must be current owner or registrar
        bool isOwner = (msg.sender == record.currentOwner);
        bool isRegistrar = hasRole(REGISTRAR_ROLE, msg.sender);
        require(isOwner || isRegistrar, "Caller is neither property owner nor authorized registrar");

        // Status check
        require(record.status == PropertyStatus.ACTIVE || record.status == PropertyStatus.PENDING_TRANSFER,
            "Property is frozen, disputed, or inactive");
        require(newOwner != record.currentOwner, "New owner must be different from current owner");

        address previousOwner = record.currentOwner;
        record.previousOwner = previousOwner;
        record.currentOwner = newOwner;
        record.documentHash = newDocumentHash;
        record.ipfsCID = newIpfsCID;
        record.transferCount += 1;
        record.status = PropertyStatus.ACTIVE;
        record.lastTransactionRef = txRef;

        // Record history
        _ownershipHistories[propertyId].push(OwnershipHistory({
            fromOwner: previousOwner,
            toOwner: newOwner,
            documentHash: newDocumentHash,
            ipfsCID: newIpfsCID,
            timestamp: block.timestamp,
            transactionRef: txRef
        }));

        emit OwnershipTransferred(propertyId, previousOwner, newOwner, newDocumentHash, newIpfsCID, block.timestamp);
    }

    /**
     * @notice Deactivates or flags a record (e.g. during duplicate review or legal dispute).
     */
    function deactivateOrFlagRecord(
        string memory propertyId,
        PropertyStatus newStatus,
        string memory reason
    ) external onlyRole(REGISTRAR_ROLE) {
        require(_properties[propertyId].exists, "Property does not exist");
        LandRecord storage record = _properties[propertyId];
        PropertyStatus oldStatus = record.status;
        record.status = newStatus;

        emit RegistrationStatusChanged(propertyId, oldStatus, newStatus, block.timestamp);
        emit RegistrationFlagged(propertyId, newStatus, reason, block.timestamp);
    }

    /**
     * @notice Retrieves full land record.
     */
    function getLandRecord(string memory propertyId)
        external
        view
        returns (LandRecord memory)
    {
        require(_properties[propertyId].exists, "Property does not exist");
        return _properties[propertyId];
    }

    /**
     * @notice Retrieves the current property status.
     */
    function getPropertyStatus(string memory propertyId)
        external
        view
        returns (PropertyStatus)
    {
        require(_properties[propertyId].exists, "Property does not exist");
        return _properties[propertyId].status;
    }

    /**
     * @notice Retrieves complete chronological ownership history for a property.
     */
    function getOwnershipHistory(string memory propertyId)
        external
        view
        returns (OwnershipHistory[] memory)
    {
        require(_properties[propertyId].exists, "Property does not exist");
        return _ownershipHistories[propertyId];
    }

    /**
     * @notice Returns total number of registered properties.
     */
    function getTotalProperties() external view returns (uint256) {
        return _allPropertyIds.length;
    }

    /**
     * @notice Returns property ID by index.
     */
    function getPropertyIdByIndex(uint256 index) external view returns (string memory) {
        require(index < _allPropertyIds.length, "Index out of bounds");
        return _allPropertyIds[index];
    }

    /**
     * @notice Resolves property ID for a normalized jurisdiction key.
     */
    function getPropertyIdByJurisdictionKey(string memory jurisdictionKey) external view returns (string memory) {
        return _jurisdictionKeyToPropertyId[jurisdictionKey];
    }
}
