// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ERC1155} from "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import {ERC1155Supply} from "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title Eastbrook Assets
/// @notice On-chain ownership and marketplace receipts for Eastbrook Square wearables.
contract EastbrookAssets is ERC1155, ERC1155Supply, AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    uint256 public constant GLASSES = 1;
    uint256 public constant CAP = 2;
    uint256 public constant PACK = 3;
    uint256 public constant SCARF = 4;
    uint256 public constant JACKET = 5;

    mapping(uint256 tokenId => uint256 price) public prices;
    mapping(uint256 tokenId => uint256 cap) public maxSupply;

    event WearablePurchased(
        address indexed buyer,
        uint256 indexed tokenId,
        uint256 amount,
        uint256 value
    );
    event WearableGifted(
        address indexed sender,
        address indexed recipient,
        uint256 indexed tokenId,
        uint256 amount
    );
    event WearableConfigured(uint256 indexed tokenId, uint256 price, uint256 maxSupply);
    event ProceedsWithdrawn(address indexed recipient, uint256 amount);

    error UnknownWearable(uint256 tokenId);
    error IncorrectPayment(uint256 expected, uint256 received);
    error SupplyExceeded(uint256 tokenId, uint256 requested, uint256 remaining);
    error InvalidRecipient();
    error TransferFailed();

    constructor(string memory metadataUri, address admin) ERC1155(metadataUri) {
        if (admin == address(0)) revert InvalidRecipient();

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(MINTER_ROLE, admin);
        _grantRole(PAUSER_ROLE, admin);

        _configure(GLASSES, 0.0005 ether, 5000);
        _configure(CAP, 0.0007 ether, 3000);
        _configure(PACK, 0.0009 ether, 2000);
        _configure(SCARF, 0.0008 ether, 2500);
        _configure(JACKET, 0.0014 ether, 1000);
    }

    function purchaseWearable(uint256 tokenId, uint256 amount)
        external
        payable
        whenNotPaused
        nonReentrant
    {
        _requireKnown(tokenId);
        if (amount == 0) revert SupplyExceeded(tokenId, 0, maxSupply[tokenId] - totalSupply(tokenId));

        uint256 expected = prices[tokenId] * amount;
        if (msg.value != expected) revert IncorrectPayment(expected, msg.value);

        uint256 issued = totalSupply(tokenId);
        uint256 cap = maxSupply[tokenId];
        if (issued + amount > cap) revert SupplyExceeded(tokenId, amount, cap - issued);

        _mint(msg.sender, tokenId, amount, "");
        emit WearablePurchased(msg.sender, tokenId, amount, msg.value);
    }

    function mintWearable(address player, uint256 tokenId, uint256 amount)
        external
        onlyRole(MINTER_ROLE)
        whenNotPaused
    {
        if (player == address(0)) revert InvalidRecipient();
        _requireKnown(tokenId);
        uint256 issued = totalSupply(tokenId);
        uint256 cap = maxSupply[tokenId];
        if (amount == 0 || issued + amount > cap) {
            revert SupplyExceeded(tokenId, amount, cap - issued);
        }
        _mint(player, tokenId, amount, "");
    }

    function giftWearable(address recipient, uint256 tokenId, uint256 amount)
        external
        whenNotPaused
    {
        if (recipient == address(0)) revert InvalidRecipient();
        safeTransferFrom(msg.sender, recipient, tokenId, amount, "");
        emit WearableGifted(msg.sender, recipient, tokenId, amount);
    }

    function configureWearable(uint256 tokenId, uint256 price, uint256 supplyCap)
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        if (tokenId == 0 || tokenId > JACKET || supplyCap < totalSupply(tokenId)) {
            revert UnknownWearable(tokenId);
        }
        _configure(tokenId, price, supplyCap);
    }

    function setURI(string calldata metadataUri) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _setURI(metadataUri);
    }

    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    function withdraw(address payable recipient) external onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        if (recipient == address(0)) revert InvalidRecipient();
        uint256 amount = address(this).balance;
        (bool sent,) = recipient.call{value: amount}("");
        if (!sent) revert TransferFailed();
        emit ProceedsWithdrawn(recipient, amount);
    }

    function _configure(uint256 tokenId, uint256 price, uint256 supplyCap) internal {
        prices[tokenId] = price;
        maxSupply[tokenId] = supplyCap;
        emit WearableConfigured(tokenId, price, supplyCap);
    }

    function _requireKnown(uint256 tokenId) internal view {
        if (maxSupply[tokenId] == 0) revert UnknownWearable(tokenId);
    }

    function _update(address from, address to, uint256[] memory ids, uint256[] memory values)
        internal
        override(ERC1155, ERC1155Supply)
        whenNotPaused
    {
        super._update(from, to, ids, values);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC1155, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
