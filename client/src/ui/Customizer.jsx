import { useEffect } from 'react'
import { api } from '../api.js'
import { useStore } from '../store.js'

const clothes = ['#6b5344', '#4a5d73', '#6b3f2a', '#3d3a36', '#5a6b4a', '#7a3a2a', '#c4b59a']
const skins = ['#f1d0b0', '#e0ac69', '#c68642', '#8d5524', '#5c3317']
const hairs = ['#1a1410', '#2b1d14', '#5a3310', '#3b2a1a', '#111111', '#6b4a32']
const hairStyles = [
  { id: 'short', label: 'Short' },
  { id: 'long', label: 'Long' },
  { id: 'bun', label: 'Tied' }
]
const rack = [
  { id: 'none', label: 'Nothing extra' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'cap', label: 'Cap' },
  { id: 'scarf', label: 'Scarf' },
  { id: 'pack', label: 'Pack' },
  { id: 'jacket', label: 'Jacket' }
]

export default function Customizer({ onClose }) {
  const user = useStore((s) => s.user)
  const setUser = useStore((s) => s.setUser)

  useEffect(() => {
    document.exitPointerLock()
  }, [])

  function apply(body) {
    const next = {
      ...user,
      avatar: { ...user.avatar, ...body }
    }
    setUser(next)
    api('/api/me/avatar', { method: 'PATCH', body: JSON.stringify(body) }).catch(() => {})
  }

  return (
    <div className="panel left glass">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3>Wardrobe</h3>
        <button className="btn ghost small" onClick={onClose}>
          Close
        </button>
      </div>
      <p className="hint" style={{ marginTop: 0 }}>
        Click a colour. Your look updates on the square.
      </p>
      <label>Skin</label>
      <div className="swatches">
        {skins.map((c) => (
          <button
            key={c}
            className={`swatch ${user.avatar.skin === c ? 'on' : ''}`}
            style={{ background: c }}
            onClick={() => apply({ skin: c })}
          />
        ))}
      </div>
      <label>Hair colour</label>
      <div className="swatches">
        {hairs.map((c) => (
          <button
            key={c}
            className={`swatch ${user.avatar.hair === c ? 'on' : ''}`}
            style={{ background: c }}
            onClick={() => apply({ hair: c })}
          />
        ))}
      </div>
      <label>Hair cut</label>
      <div className="item-list">
        {hairStyles.map((h) => (
          <button
            key={h.id}
            className={`btn ghost small ${user.avatar.hairStyle === h.id ? 'on' : ''}`}
            onClick={() => apply({ hairStyle: h.id })}
          >
            {h.label}
          </button>
        ))}
      </div>
      <label>Clothes</label>
      <div className="swatches">
        {clothes.map((c) => (
          <button
            key={c}
            className={`swatch ${user.avatar.color === c ? 'on' : ''}`}
            style={{ background: c }}
            onClick={() => apply({ color: c })}
          />
        ))}
      </div>
      <label>On the rack</label>
      <div className="item-list">
        {rack.map((item) => (
          <button
            key={item.id}
            className={`btn ghost small ${user.avatar.accessory === item.id ? 'on' : ''}`}
            onClick={() => apply({ accessory: item.id })}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}
