const hre = require('hardhat')

async function main() {
  const [deployer] = await hre.ethers.getSigners()
  if (!deployer) throw new Error('Configure BASE_SEPOLIA_PRIVATE_KEY with a dedicated testnet key.')

  const metadataUri = process.env.ASSET_METADATA_URI || 'ipfs://REPLACE_WITH_PINNED_CID/{id}.json'
  const assets = await hre.ethers.deployContract('EastbrookAssets', [metadataUri, deployer.address])
  await assets.waitForDeployment()

  console.log(`EastbrookAssets deployed to ${await assets.getAddress()}`)
  console.log(`Admin: ${deployer.address}`)
  console.log(`Metadata: ${metadataUri}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
