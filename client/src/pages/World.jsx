import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { io } from 'socket.io-client'
import { getToken } from '../api.js'
import { loadOwnedWearables } from '../blockchain.js'
import { useStore } from '../store.js'
import Scene from '../world/Scene.jsx'
import ChatPanel from '../ui/ChatPanel.jsx'
import Shop from '../ui/Shop.jsx'
import Customizer from '../ui/Customizer.jsx'
import Minimap from '../ui/Minimap.jsx'

export default function World() {
  const user = useStore((s) => s.user)
  const nearby = useStore((s) => s.nearby)
  const panel = useStore((s) => s.panel)
  const setPanel = useStore((s) => s.setPanel)
  const toast = useStore((s) => s.toast)
  const logout = useStore((s) => s.logout)
  const loadOthers = useStore((s) => s.loadOthers)
  const upsertOther = useStore((s) => s.upsertOther)
  const removeOther = useStore((s) => s.removeOther)
  const flash = useStore((s) => s.flash)
  const clearChat = useStore((s) => s.clearChat)
  const setOwnedWearables = useStore((s) => s.setOwnedWearables)

  const socket = useMemo(
    () =>
      io({
        auth: { token: getToken() },
        transports: ['websocket']
      }),
    []
  )

  useEffect(() => {
    socket.on('players:all', loadOthers)
    socket.on('player:join', upsertOther)
    socket.on('player:move', upsertOther)
    socket.on('player:leave', removeOther)
    socket.on('world:event', (e) => flash(`${e.from} sent ${e.item} to ${e.to}`))
    socket.on('world:avatars', (avatars) => {
      const world = useStore.getState().world
      useStore.setState({ world: { ...world, avatars } })
    })
    return () => socket.disconnect()
  }, [socket, loadOthers, upsertOther, removeOther, flash])

  useEffect(() => {
    if (!user.wallet) return
    loadOwnedWearables(user.wallet)
      .then(setOwnedWearables)
      .catch(() => {})
  }, [user.wallet, setOwnedWearables])

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.code === 'KeyE' && nearby) {
        document.exitPointerLock()
        setPanel('chat')
      }
      if (e.code === 'KeyB') {
        document.exitPointerLock()
        setPanel('shop')
      }
      if (e.code === 'KeyC') {
        document.exitPointerLock()
        setPanel('custom')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nearby, setPanel])

  return (
    <div className="world">
      <Canvas shadows camera={{ fov: 55, position: [0, 4, 12] }}>
        <Scene socket={socket} />
      </Canvas>
      <div className="hud">
        <div className="topbar">
          <div className="glass">
            <div className="title">Eastbrook Square</div>
            <div className="who">
              {user.name}
              <span className="badge">{user.role}</span>
              <span className="badge">{user.balance} marks</span>
              {user.avatar.nftId && <span className="badge">{user.avatar.nftId}</span>}
              {user.wallet && <span className="badge chain">Base wallet</span>}
            </div>
          </div>
          <div className="actions">
            <button
              className="btn ghost small"
              onClick={() => {
                document.exitPointerLock()
                setPanel('chat')
              }}
            >
              Talk
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                document.exitPointerLock()
                setPanel('shop')
              }}
            >
              Stall
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                document.exitPointerLock()
                setPanel('custom')
              }}
            >
              Wardrobe
            </button>
            {user.role === 'admin' && (
              <Link to="/admin">
                <button className="btn gold small">Staff desk</button>
              </Link>
            )}
            <button className="btn danger small" onClick={logout}>
              Leave
            </button>
          </div>
        </div>
        {toast && <div className="toast">{toast}</div>}
        {nearby && panel !== 'chat' && (
          <div className="prompt">E — speak with {nearby.name}</div>
        )}
        {panel === 'chat' && (
          <ChatPanel
            socket={socket}
            onClose={() => {
              setPanel(null)
              clearChat()
            }}
          />
        )}
        {panel === 'shop' && <Shop onClose={() => setPanel(null)} />}
        {panel === 'custom' && <Customizer onClose={() => setPanel(null)} />}
        <div className="help glass">
          WASD walk · Shift hurry · click to look
          <br />
          E talk · C wardrobe · B stall · Esc mouse
        </div>
        <Minimap />
      </div>
    </div>
  )
}
