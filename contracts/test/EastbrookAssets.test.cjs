const { expect } = require('chai')
const { ethers } = require('hardhat')

const METADATA_URI = 'ipfs://bafybeieastbrook/{id}.json'

async function fixture() {
  const [admin, buyer, recipient, outsider] = await ethers.getSigners()
  const assets = await ethers.deployContract('EastbrookAssets', [METADATA_URI, admin.address])
  await assets.waitForDeployment()
  return { assets, admin, buyer, recipient, outsider }
}

describe('EastbrookAssets', function () {
  it('configures the five wearable types and roles', async function () {
    const { assets, admin } = await fixture()
    expect(await assets.uri(1)).to.equal(METADATA_URI)
    expect(await assets.maxSupply(5)).to.equal(1000n)
    expect(await assets.prices(5)).to.equal(1_400_000_000_000_000n)
    expect(await assets.hasRole(await assets.MINTER_ROLE(), admin.address)).to.equal(true)
  })

  it('purchases a wearable using its exact configured price', async function () {
    const { assets, buyer } = await fixture()
    const price = await assets.prices(5)
    await expect(assets.connect(buyer).purchaseWearable(5, 1, { value: price }))
      .to.emit(assets, 'WearablePurchased')
      .withArgs(buyer.address, 5, 1, price)
    expect(await assets.balanceOf(buyer.address, 5)).to.equal(1n)
    expect(await assets['totalSupply(uint256)'](5)).to.equal(1n)
  })

  it('rejects incorrect payment', async function () {
    const { assets, buyer } = await fixture()
    await expect(assets.connect(buyer).purchaseWearable(5, 1, { value: 1n }))
      .to.be.revertedWithCustomError(assets, 'IncorrectPayment')
  })

  it('restricts administrative minting', async function () {
    const { assets, buyer, outsider } = await fixture()
    await expect(assets.connect(outsider).mintWearable(buyer.address, 1, 1)).to.be.reverted
    await assets.mintWearable(buyer.address, 1, 1)
    expect(await assets.balanceOf(buyer.address, 1)).to.equal(1n)
  })

  it('allows an owner to gift a wearable', async function () {
    const { assets, buyer, recipient } = await fixture()
    await assets.connect(buyer).purchaseWearable(2, 1, { value: await assets.prices(2) })
    await expect(assets.connect(buyer).giftWearable(recipient.address, 2, 1))
      .to.emit(assets, 'WearableGifted')
      .withArgs(buyer.address, recipient.address, 2, 1)
    expect(await assets.balanceOf(buyer.address, 2)).to.equal(0n)
    expect(await assets.balanceOf(recipient.address, 2)).to.equal(1n)
  })

  it('pauses purchases, gifts, and minting', async function () {
    const { assets, buyer, recipient } = await fixture()
    await assets.mintWearable(buyer.address, 3, 1)
    await assets.pause()
    await expect(assets.connect(buyer).purchaseWearable(1, 1, { value: await assets.prices(1) })).to.be.reverted
    await expect(assets.connect(buyer).giftWearable(recipient.address, 3, 1)).to.be.reverted
    await expect(assets.mintWearable(buyer.address, 3, 1)).to.be.reverted
  })

  it('enforces maximum supply', async function () {
    const { assets, buyer } = await fixture()
    await assets.configureWearable(1, 1, 1)
    await assets.connect(buyer).purchaseWearable(1, 1, { value: 1 })
    await expect(assets.connect(buyer).purchaseWearable(1, 1, { value: 1 }))
      .to.be.revertedWithCustomError(assets, 'SupplyExceeded')
  })

  it('withdraws proceeds only through the admin role', async function () {
    const { assets, admin, buyer, outsider } = await fixture()
    await assets.connect(buyer).purchaseWearable(4, 1, { value: await assets.prices(4) })
    await expect(assets.connect(outsider).withdraw(outsider.address)).to.be.reverted
    await expect(assets.withdraw(admin.address)).to.emit(assets, 'ProceedsWithdrawn')
    expect(await ethers.provider.getBalance(await assets.getAddress())).to.equal(0n)
  })
})
