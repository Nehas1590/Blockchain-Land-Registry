// SPDX-License-Identifier: MIT
pragma solidity >=0.8.20 <0.9.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title LandCoin (LDC)
 * @dev Academic Demonstration ERC-20 Token for Land Registry Payments and Escrow Settlement.
 * Exchange Rate for Demonstration: 1 LDC = ₹1 INR.
 * IMPORTANT: This is a simulated demo token for educational demonstration only. It has no real monetary value.
 */
contract LandCoin is ERC20, Ownable {
    uint8 private constant _DECIMALS = 18;

    event DemoTokensMinted(address indexed recipient, uint256 amount);
    event FaucetUsed(address indexed user, uint256 amount);

    constructor() ERC20("LandCoin", "LDC") Ownable(msg.sender) {
        // Initial demo supply to deployer (100,000,000 LDC)
        _mint(msg.sender, 100_000_000 * 10**_DECIMALS);
    }

    function decimals() public pure override returns (uint8) {
        return _DECIMALS;
    }

    /**
     * @notice Mint demo tokens to any account for demonstration testing.
     */
    function mint(address recipient, uint256 amount) external onlyOwner {
        _mint(recipient, amount);
        emit DemoTokensMinted(recipient, amount);
    }

    /**
     * @notice Self-service faucet allowing any buyer or landowner to claim demo LDC tokens for test purchases.
     * @param amount Amount in wei (e.g. 5,000,000 LDC = 5,000,000 * 10^18)
     */
    function faucet(uint256 amount) external {
        // Allow up to 10,000,000 LDC per faucet request
        uint256 maxPerClaim = 10_000_000 * 10**_DECIMALS;
        require(amount <= maxPerClaim, "Exceeds maximum single faucet claim (10,000,000 LDC)");
        _mint(msg.sender, amount);
        emit FaucetUsed(msg.sender, amount);
    }
}
