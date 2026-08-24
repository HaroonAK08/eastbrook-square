import { useState } from 'react'
import { api } from '../api.js'
import { useStore } from '../store.js'

export default function Shop({ onClose }) {
  const user = useStore((s) => s.user)
  const world = useStore((s) => s.world)
  const setUser = useStore((s) => s.setUser)
  const flash = useStore((s) => s.flash)
  const [giftTo, setGiftTo] = useState(world.avatars[0]?.id || '')
  const [error, setError] = useState('')
  const [sendTo, setSendTo] = useState('floor@eastbrook.app')
  const [amount, setAmount] = useState(10)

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
              {item.price}
            </button>
          </div>
        ))}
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
