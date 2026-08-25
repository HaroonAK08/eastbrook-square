require('@nomicfoundation/hardhat-ethers')
require('@nomicfoundation/hardhat-chai-matchers')
require('hardhat-gas-reporter')

const deployerKey = process.env.BASE_SEPOLIA_PRIVATE_KEY

module.exports = {
  solidity: {
    version: '0.8.23',
    settings: { optimizer: { enabled: true, runs: 1000 } }
  },
  networks: {
    baseSepolia: {
      url: process.env.BASE_SEPOLIA_RPC_URL || 'https://sepolia.base.org',
      chainId: 84532,
      accounts: deployerKey ? [deployerKey] : []
    }
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS === 'true',
    currency: 'USD'
  }
}
