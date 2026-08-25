import { useState } from 'react'
import { api, connectMetaMask } from '../api.js'
import { useStore } from '../store.js'

export default function Login() {
  const loginSuccess = useStore((s) => s.loginSuccess)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function enter() {
    setBusy(true)
    setError('')
    try {
      loginSuccess(await api('/api/auth/enter', { method: 'POST' }))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function enterWithWallet() {
    setBusy(true)
    setError('')
    try {
      loginSuccess(await connectMetaMask())
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login gate">
      <div className="login-hero">
        <div className="brand">Eastbrook</div>
        <h1>The square is open.</h1>
        <p className="lead">
          Walk the cobbles. People standing there will talk if you come close.
          Click once to look around, then WASD.
        </p>
        <button className="btn primary enter" disabled={busy} onClick={enter}>
          {busy ? 'Stepping in…' : 'Enter the square'}
        </button>
        <button className="btn wallet enter" disabled={busy} onClick={enterWithWallet}>
          Connect MetaMask
        </button>
        <p className="hint">Wallet sign-in uses a one-time message. It does not spend gas.</p>
        <div className="error">{error}</div>
      </div>
    </div>
  )
}
