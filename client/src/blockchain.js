import { BrowserProvider, Contract, formatEther } from 'ethers'

export const BASE_SEPOLIA = {
  chainId: 84532,
  chainHex: '0x14a34',
  name: 'Base Sepolia',
  rpcUrl: 'https://sepolia.base.org',
  explorerUrl: 'https://sepolia-explorer.base.org'
}

export const ASSET_CONTRACT_ADDRESS = import.meta.env.VITE_ASSET_CONTRACT_ADDRESS || ''

export const WEARABLES = {
  glasses: 1,
  cap: 2,
  pack: 3,
  scarf: 4,
  jacket: 5
}

const ABI = [
  'function balanceOf(address account, uint256 id) view returns (uint256)',
  'function prices(uint256 id) view returns (uint256)',
  'function purchaseWearable(uint256 tokenId, uint256 amount) payable',
  'function giftWearable(address recipient, uint256 tokenId, uint256 amount)',
  'event WearablePurchased(address indexed buyer, uint256 indexed tokenId, uint256 amount, uint256 value)'
]

export function blockchainConfigured() {
  return /^0x[a-fA-F0-9]{40}$/.test(ASSET_CONTRACT_ADDRESS)
}

function injectedProvider() {
  if (!window.ethereum) throw new Error('Install MetaMask to use on-chain wearables.')
  return window.ethereum
}

export async function switchToBaseSepolia() {
  const ethereum = injectedProvider()
  try {
    await ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: BASE_SEPOLIA.chainHex }]
    })
  } catch (error) {
    if (error.code !== 4902) throw error
    await ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: BASE_SEPOLIA.chainHex,
        chainName: BASE_SEPOLIA.name,
        nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
        rpcUrls: [BASE_SEPOLIA.rpcUrl],
        blockExplorerUrls: [BASE_SEPOLIA.explorerUrl]
      }]
    })
  }
}

async function signedContract() {
  if (!blockchainConfigured()) {
    throw new Error('The Base Sepolia contract address has not been configured yet.')
  }
  await switchToBaseSepolia()
  const provider = new BrowserProvider(injectedProvider())
  const signer = await provider.getSigner()
  return {
    provider,
    signer,
    address: await signer.getAddress(),
    contract: new Contract(ASSET_CONTRACT_ADDRESS, ABI, signer)
  }
}

export async function loadOwnedWearables(address) {
  if (!blockchainConfigured() || !address || !window.ethereum) return {}
  const provider = new BrowserProvider(window.ethereum)
  const network = await provider.getNetwork()
  if (Number(network.chainId) !== BASE_SEPOLIA.chainId) return {}
  const contract = new Contract(ASSET_CONTRACT_ADDRESS, ABI, provider)
  const entries = await Promise.all(
    Object.entries(WEARABLES).map(async ([accessory, tokenId]) => {
      const balance = await contract.balanceOf(address, tokenId)
      return [accessory, Number(balance)]
    })
  )
  return Object.fromEntries(entries)
}

export async function purchaseWearable(accessory) {
  const tokenId = WEARABLES[accessory]
  if (!tokenId) throw new Error('This stall item is not an on-chain wearable.')
  const { contract, address } = await signedContract()
  const price = await contract.prices(tokenId)
  const transaction = await contract.purchaseWearable(tokenId, 1, { value: price })
  const receipt = await transaction.wait()
  return {
    address,
    accessory,
    tokenId,
    price: formatEther(price),
    hash: transaction.hash,
    blockNumber: receipt.blockNumber,
    explorerUrl: `${BASE_SEPOLIA.explorerUrl}/tx/${transaction.hash}`
  }
}
