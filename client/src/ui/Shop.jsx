import { useState } from 'react'
import { api } from '../api.js'
import {
  blockchainConfigured,
  loadOwnedWearables,
  purchaseWearable,
  WEARABLES
} from '../blockchain.js'
import { useStore } from '../store.js'

export default function Shop({ onClose }) {
  const user = useStore((s) => s.user)
  const world = useStore((s) => s.world)
  const setUser = useStore((s) => s.setUser)
  const flash = useStore((s) => s.flash)
  const setOwnedWearables = useStore((s) => s.setOwnedWearables)
  const transaction = useStore((s) => s.transaction)
  const setTransaction = useStore((s) => s.setTransaction)
  const [giftTo, setGiftTo] = useState(world.avatars[0]?.id || '')
  const [error, setError] = useState('')
  const [sendTo, setSendTo] = useState('floor@eastbrook.app')
  const [amount, setAmount] = useState(10)
  const [pending, setPending] = useState('')

  async function buy(item) {
    setError('')
    try {
      const body = { itemId: item.id }
      if (item.kind === 'gift') body.targetId = giftTo
      const data = await api('/api/shop/buy', { method: 'POST', body: JSON.stringify(body) })
      setUser(data.user)
      flash(item.kind === 'gift' ? `Parcel left for ${giftTo}` : `Wearing ${item.name}`)
    } catch (err) {
      setError(err.message)
    }
  }

  async function buyOnChain(item) {
    setError('')
    setPending(item.id)
    setTransaction(null)
    try {
      const receipt = await purchaseWearable(item.accessory)
      setTransaction(receipt)
      setOwnedWearables(await loadOwnedWearables(receipt.address))
      const data = await api('/api/blockchain/sync-purchase', {
        method: 'POST',
        body: JSON.stringify({ hash: receipt.hash, tokenId: receipt.tokenId })
      })
      setUser(data.user)
      flash(`${item.name} confirmed in block ${receipt.blockNumber}`)
    } catch (err) {
      setError(err.shortMessage || err.reason || err.message)
    } finally {
      setPending('')
    }
  }

  async function sendMoney() {
    setError('')
    try {
      const data = await api('/api/wallet/send', {
        method: 'POST',
        body: JSON.stringify({ to: sendTo, amount: Number(amount) })
      })
      setUser(data.user)
      flash(`Sent ${amount} marks`)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="panel right glass">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3>Theo’s stall · {user.balance} marks</h3>
        <button className="btn ghost small" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="shop-list">
        {world.catalog.map((item) => (
          <div className="item" key={item.id}>
            <div>
              <b>{item.name}</b>
              <div className="hint" style={{ margin: 0 }}>
                {item.desc}
              </div>
            </div>
            <button className="btn gold small" onClick={() => buy(item)}>
              {item.price} marks
            </button>
            {item.kind === 'accessory' && user.wallet && blockchainConfigured() && (
              <button
                className="btn chain-buy small"
                disabled={Boolean(pending)}
                onClick={() => buyOnChain(item)}
              >
                {pending === item.id ? 'Confirming…' : 'Buy on Base'}
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="chain-card vertical">
        <b>ERC-1155 settlement</b>
        <div className="hint">
          {!user.wallet
            ? 'Sign in with MetaMask to purchase verifiable wearables.'
            : blockchainConfigured()
              ? 'Purchases settle on Base Sepolia and survive this browser session.'
              : 'Contract deployment pending. Set VITE_ASSET_CONTRACT_ADDRESS after deployment.'}
        </div>
        {transaction && (
          <div className="receipt">
            <span>Token #{transaction.tokenId}</span>
            <span>{transaction.price} ETH</span>
            <span>Block {transaction.blockNumber}</span>
            <a href={transaction.explorerUrl} target="_blank" rel="noreferrer">View transaction ↗</a>
          </div>
        )}
      </div>
      <label>Send a parcel to</label>
      <select value={giftTo} onChange={(e) => setGiftTo(e.target.value)}>
        {world.avatars.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>
      <label>Pass marks to another email</label>
      <div className="row">
        <input value={sendTo} onChange={(e) => setSendTo(e.target.value)} />
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: 80 }} />
      </div>
      <button className="btn ghost" style={{ width: '100%', marginTop: 8 }} onClick={sendMoney}>
        Send marks
      </button>
      <div className="error">{error}</div>
    </div>
  )
}
