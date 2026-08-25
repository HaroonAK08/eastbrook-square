# Eastbrook Square

A walkable harbour square in the browser. You step in, look around, and talk to people standing on the cobbles. No account. One click.

Live demo: [http://169.58.77.237:3088](http://169.58.77.237:3088)

![Enter the square](docs/enter.png)

![The square](docs/square.png)

![Wardrobe](docs/wardrobe.png)

## What it is

A small 3D district you can send to someone as a link.

- Third-person walk (WASD)
- Other visitors appear if they are in the square at the same time
- Four locals (Mara, Theo, Elena, Harun) answer from staff notes
- Wardrobe: skin, hair, clothes, extras — applied on click
- Stall for gifts and marks
- MetaMask authentication with a one-time signed nonce
- ERC-1155 wearables purchased and verified on Base Sepolia
- Explorer-linked transaction receipts and on-chain wardrobe ownership

## Try it locally

Use Node.js 20 (the repository includes an `.nvmrc`), then install and run:

```bash
npm run setup
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and click **Enter the square**.

| Key | Action |
| --- | --- |
| WASD | Walk |
| Shift | Hurry |
| Click the square | Look around |
| Esc | Free the mouse |
| E | Talk to whoever is next to you |
| C | Wardrobe |
| B | Stall |

Ask Mara how to get around. Ask Harun about budget as a visitor — he should refuse.

## Stack

| Layer | What |
| --- | --- |
| World | Three.js, React Three Fiber |
| Client | React, Vite |
| Server | Node, Express |
| Presence | Socket.IO |
| Session | JWT after you enter |
| Wallet | MetaMask (optional) |
| Contracts | Solidity, OpenZeppelin ERC-1155, Hardhat |
| Testnet | Base Sepolia |

Application data is JSON on disk. That is enough for a public demo. Durable wearable ownership and purchase receipts can settle through the `EastbrookAssets` contract on Base Sepolia. A production application layer would use Postgres, Redis, an event indexer, and a vector store.

## Blockchain vertical slice

The blockchain integration deliberately keeps high-frequency world state off-chain. Movement, presence, and AI chat stay on Node and Socket.IO; only wallet identity, durable wearable ownership, and marketplace receipts use the EVM.

The `contracts/` workspace contains:

- An ERC-1155 wearable collection with five token types.
- Admin, minter, and emergency pauser roles.
- Supply caps and configurable prices.
- Exact-payment purchases, owner-controlled gifting, and treasury withdrawal.
- Purchase events consumed by the application backend.
- Contract tests for permissions, payments, supply, pausing, gifting, and withdrawal.
- A repeatable Hardhat deployment script for Base Sepolia.

After an on-chain purchase, the server fetches the transaction receipt from Base Sepolia and verifies the contract address, success status, buyer wallet, token ID, amount, and `WearablePurchased` event. Only then does it add the wearable to the application profile and update the 3D avatar.

### Local contract workflow

```bash
npm install --prefix contracts
npm run compile --prefix contracts
npm test --prefix contracts
```

### Deploy to Base Sepolia

1. Copy `contracts/.env.example` to a private environment file or configure Hardhat keystore variables.
2. Set `ASSET_METADATA_URI` to a pinned ERC-1155 IPFS metadata URI.
3. Fund a dedicated testnet deployer with Base Sepolia ETH.
4. Run the deployment script:

```bash
npm run deploy:base-sepolia --prefix contracts
```

5. Configure the resulting address in both services:

```text
client: VITE_ASSET_CONTRACT_ADDRESS
server: ASSET_CONTRACT_ADDRESS
```

The client automatically requests Base Sepolia (chain ID `84532`) and shows an explorer link after confirmation. Never use or commit a production wallet private key for this demo.

## Repo

`eastbrook-square` — keep that name on GitHub. It matches the world, and it does not look like a brief clone.
