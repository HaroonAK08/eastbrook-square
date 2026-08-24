import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

export default function Admin() {
  const [tab, setTab] = useState('kbs')
  const [state, setState] = useState(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [kbId, setKbId] = useState('global')
  const [error, setError] = useState('')

  async function load() {
    setState(await api('/api/admin/state'))
  }

  useEffect(() => {
    load().catch((e) => setError(e.message))
  }, [])

  async function addDoc(e) {
    e.preventDefault()
    setError('')
    try {
      await api('/api/admin/docs', { method: 'POST', body: JSON.stringify({ kbId, title, body }) })
      setTitle('')
      setBody('')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function removeDoc(id) {
    await api(`/api/admin/docs/${id}`, { method: 'DELETE' })
    await load()
  }

  async function toggleRoleKb(role, kb) {
    const kbs = role.kbs.includes(kb)
      ? role.kbs.filter((k) => k !== kb)
      : [...role.kbs, kb]
    await api(`/api/admin/roles/${role.id}`, { method: 'PUT', body: JSON.stringify({ kbs }) })
    await load()
  }

  async function saveAvatar(avatar) {
    await api(`/api/admin/avatars/${avatar.id}`, {
      method: 'PUT',
      body: JSON.stringify(avatar)
    })
    await load()
  }

  async function setUserRole(id, role) {
    await api(`/api/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) })
    await load()
  }

  if (!state) {
    return (
      <div className="admin">
        <p>{error || 'Loading admin console…'}</p>
      </div>
    )
  }

  return (
    <div className="admin">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="brand">Eastbrook</div>
          <h1>Staff desk</h1>
        </div>
        <Link to="/plaza">
          <button className="btn ghost">Back to the square</button>
        </Link>
      </div>
      <div className="tabs">
        {['kbs', 'roles', 'avatars', 'users'].map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'kbs' && (
        <div className="split">
          <form className="glass" onSubmit={addDoc} style={{ padding: 16 }}>
            <h3>Add a note</h3>
            <label>Knowledge base</label>
            <select value={kbId} onChange={(e) => setKbId(e.target.value)}>
              {state.kbs.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
            <label>Body</label>
            <textarea rows={6} value={body} onChange={(e) => setBody(e.target.value)} />
            <button className="btn primary">File it</button>
            <div className="error">{error}</div>
          </form>
          <div>
            {state.docs.map((d) => (
              <div className="doc-card" key={d.id}>
                <b>{d.title}</b>
                <div className="hint">
                  {d.kbId} · {d.body.slice(0, 140)}…
                </div>
                <button className="btn danger small" onClick={() => removeDoc(d.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === 'roles' && (
        <table className="matrix">
          <thead>
            <tr>
              <th>Role</th>
              {state.kbs.map((k) => (
                <th key={k.id}>{k.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {state.roles.map((role) => (
              <tr key={role.id}>
                <td>
                  <b>{role.name}</b>
                  <div className="hint">{role.description}</div>
                </td>
                {state.kbs.map((k) => (
                  <td key={k.id}>
                    <input
                      type="checkbox"
                      checked={role.kbs.includes(k.id)}
                      disabled={role.admin}
                      onChange={() => toggleRoleKb(role, k.id)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {tab === 'avatars' && (
        <div className="split">
          {state.avatars.map((a) => (
            <form
              key={a.id}
              className="glass"
              style={{ padding: 16 }}
              onSubmit={(e) => {
                e.preventDefault()
                const data = Object.fromEntries(new FormData(e.target))
                saveAvatar({
                  ...a,
                  name: data.name,
                  title: data.title,
                  greeting: data.greeting,
                  personality: data.personality,
                  color: data.color,
                  accessory: data.accessory,
                  kbs: data.kbs ? String(data.kbs).split(',').map((s) => s.trim()) : a.kbs
                })
              }}
            >
              <label>Name</label>
              <input name="name" defaultValue={a.name} />
              <label>Title</label>
              <input name="title" defaultValue={a.title} />
              <label>Greeting</label>
              <textarea name="greeting" rows={2} defaultValue={a.greeting} />
              <label>Personality</label>
              <textarea name="personality" rows={2} defaultValue={a.personality} />
              <label>Color</label>
              <input name="color" defaultValue={a.color} />
              <label>Accessory</label>
              <input name="accessory" defaultValue={a.accessory} />
              <label>Knowledge bases (comma ids)</label>
              <input name="kbs" defaultValue={a.kbs.join(', ')} />
              <button className="btn primary">Save person</button>
            </form>
          ))}
        </div>
      )}
      {tab === 'users' && (
        <table className="matrix">
          <thead>
            <tr>
              <th>Player</th>
              <th>Wallet</th>
              <th>Role</th>
              <th>Marks</th>
            </tr>
          </thead>
          <tbody>
            {state.users.map((u) => (
              <tr key={u.id}>
                <td>
                  {u.name}
                  <div className="hint">{u.email}</div>
                </td>
                <td>{u.wallet || '—'}</td>
                <td>
                  <select value={u.role} onChange={(e) => setUserRole(u.id, e.target.value)}>
                    {state.roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td>{u.balance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
