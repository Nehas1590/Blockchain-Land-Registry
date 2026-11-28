// SPDX-License-Identifier: MIT
pragma solidity >=0.8.20 <0.9.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title LandEscrow
 * @dev Academic Demonstration Escrow Smart Contract for Land Purchase Settlements using LandCoin (LDC).
 * Manages atomic lifecycle: Creation -> Buyer Payment Lock -> Registrar Approval / Release -> Refund on Rejection.
 * 1 LDC = 1 INR (Demo value).
 */
contract LandEscrow is AccessControl, ReentrancyGuard {
    bytes32 public constant REGISTRAR_ROLE = keccak256("REGISTRAR_ROLE");

    enum EscrowStatus {
        NONE,
        AWAITING_PAYMENT,
        PAYMENT_LOCKED,
        COMPLETED,
        REFUNDED
    }

    struct EscrowDeposit {
        string transferRequestId;
        string propertyId;
        address buyer;
        address seller;
        uint256 amount;
        EscrowStatus status;
        uint256 createdAt;
        uint256 lockedAt;
        uint256 settledAt;
        string resolutionNotes;
        bool exists;
    }

    IERC20 public immutable landCoin;
    mapping(string => EscrowDeposit) private _escrows;
    string[] private _allTransferRequestIds;

    event EscrowCreated(
        string indexed transferRequestId,
        string indexed propertyId,
        address indexed buyer,
        address seller,
        uint256 amount
    );

    event PaymentLocked(
        string indexed transferRequestId,
        address indexed buyer,
        uint256 amount,
        uint256 timestamp
    );

    event EscrowReleased(
        string indexed transferRequestId,
        address indexed seller,
        uint256 amount,
        string justification,
        uint256 timestamp
    );

    event EscrowRefunded(
        string indexed transferRequestId,
        address indexed buyer,
        uint256 amount,
        string rejectionReason,
        uint256 timestamp
    );

    constructor(address landCoinAddress) {
        require(landCoinAddress != address(0), "Invalid LandCoin address");
        landCoin = IERC20(landCoinAddress);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(REGISTRAR_ROLE, msg.sender);
    }

    /**
     * @notice Creates an escrow record when a landowner accepts a buyer's purchase offer.
     */
    function createEscrow(
        string calldata transferRequestId,
        string calldata propertyId,
        address buyer,
        address seller,
        uint256 amount
    ) external onlyRole(REGISTRAR_ROLE) {
        require(bytes(transferRequestId).length > 0, "Empty transferRequestId");
        require(!_escrows[transferRequestId].exists, "Escrow already exists for this transfer");
        require(buyer != address(0) && seller != address(0), "Invalid party addresses");
        require(buyer != seller, "Buyer cannot be seller");
        require(amount > 0, "Escrow amount must be > 0");

        _escrows[transferRequestId] = EscrowDeposit({
            transferRequestId: transferRequestId,
            propertyId: propertyId,
            buyer: buyer,
            seller: seller,
            amount: amount,
            status: EscrowStatus.AWAITING_PAYMENT,
            createdAt: block.timestamp,
            lockedAt: 0,
            settledAt: 0,
            resolutionNotes: "",
            exists: true
        });

        _allTransferRequestIds.push(transferRequestId);

        emit EscrowCreated(transferRequestId, propertyId, buyer, seller, amount);
    }

    /**
     * @notice Buyer locks the agreed purchase consideration into this Escrow contract.
     * Buyer must have approved this contract to spend at least `amount` LDC tokens beforehand.
     */
    function lockPayment(string calldata transferRequestId) external nonReentrant {
        EscrowDeposit storage deposit = _escrows[transferRequestId];
        require(deposit.exists, "Escrow does not exist");
        require(
            deposit.status == EscrowStatus.AWAITING_PAYMENT,
            "Escrow is not awaiting payment"
        );
        require(
            msg.sender == deposit.buyer || hasRole(REGISTRAR_ROLE, msg.sender),
            "Only buyer or registrar can lock payment"
        );

        // Pull tokens from buyer into escrow contract
        bool success = landCoin.transferFrom(deposit.buyer, address(this), deposit.amount);
        require(success, "LandCoin transferFrom failed. Check buyer balance and allowance.");

        deposit.status = EscrowStatus.PAYMENT_LOCKED;
        deposit.lockedAt = block.timestamp;

        emit PaymentLocked(transferRequestId, deposit.buyer, deposit.amount, block.timestamp);
    }

    /**
     * @notice Releases escrowed LandCoin to the seller upon official registrar deed verification and approval.
     */
    function releaseEscrow(
        string calldata transferRequestId,
        string calldata justification
    ) external onlyRole(REGISTRAR_ROLE) nonReentrant {
        EscrowDeposit storage deposit = _escrows[transferRequestId];
        require(deposit.exists, "Escrow does not exist");
        require(
            deposit.status == EscrowStatus.PAYMENT_LOCKED,
            "Funds must be locked before release"
        );

        deposit.status = EscrowStatus.COMPLETED;
        deposit.settledAt = block.timestamp;
        deposit.resolutionNotes = justification;

        bool success = landCoin.transfer(deposit.seller, deposit.amount);
        require(success, "LandCoin transfer to seller failed");

        emit EscrowReleased(transferRequestId, deposit.seller, deposit.amount, justification, block.timestamp);
    }

    /**
     * @notice Refunds escrowed LandCoin back to the buyer if registrar declines or rejects the transfer.
     */
    function refundEscrow(
        string calldata transferRequestId,
        string calldata rejectionReason
    ) external onlyRole(REGISTRAR_ROLE) nonReentrant {
        EscrowDeposit storage deposit = _escrows[transferRequestId];
        require(deposit.exists, "Escrow does not exist");
        require(
            deposit.status == EscrowStatus.PAYMENT_LOCKED,
            "Funds must be locked before refund"
        );

        deposit.status = EscrowStatus.REFUNDED;
        deposit.settledAt = block.timestamp;
        deposit.resolutionNotes = rejectionReason;

        bool success = landCoin.transfer(deposit.buyer, deposit.amount);
        require(success, "LandCoin refund to buyer failed");

        emit EscrowRefunded(transferRequestId, deposit.buyer, deposit.amount, rejectionReason, block.timestamp);
    }

    /**
     * @notice Returns escrow deposit details for a transfer request.
     */
    function getEscrow(string calldata transferRequestId)
        external
        view
        returns (EscrowDeposit memory)
    {
        require(_escrows[transferRequestId].exists, "Escrow does not exist");
        return _escrows[transferRequestId];
    }
}
