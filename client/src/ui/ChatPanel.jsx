import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store.js'

function speak(text, pitch = 1) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.rate = 1.02
  u.pitch = pitch
  window.speechSynthesis.speak(u)
}

export default function ChatPanel({ socket, onClose }) {
  const nearby = useStore((s) => s.nearby)
  const avatars = useStore((s) => s.world?.avatars || [])
  const target = nearby || avatars[0]
  const messages = useStore((s) => s.messages)
  const pushMessage = useStore((s) => s.pushMessage)
  const [text, setText] = useState('')
  const [listening, setListening] = useState(false)
  const rec = useRef(null)

  useEffect(() => {
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Ctor) return
    const r = new Ctor()
    r.lang = 'en-US'
    r.interimResults = false
    r.onresult = (e) => {
      const said = e.results[0][0].transcript
      setText(said)
      send(said)
    }
    r.onend = () => setListening(false)
    rec.current = r
  }, [nearby])

  async function send(raw) {
    const message = (raw ?? text).trim()
    if (!message || !target || !socket) return
    pushMessage({ from: 'me', text: message })
    setText('')
    socket.emit('chat', { npcId: target.id, message }, (res) => {
      if (!res?.ok) {
        pushMessage({ from: 'npc', name: target.name, text: res?.error || 'No reply' })
        return
      }
      pushMessage({
        from: 'npc',
        name: target.name,
        text: res.reply.text,
        citations: res.reply.citations,
        source: res.reply.source
      })
      speak(res.reply.text, target.voicePitch || 1)
    })
  }

  function talk() {
    if (!rec.current) return
    setListening(true)
    rec.current.start()
  }

  if (!target) return null

  return (
    <div className="panel right glass">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3>
          {target.name} · {target.title}
        </h3>
        <button className="btn ghost small" onClick={onClose}>
          Close
        </button>
      </div>
      <p className="hint">{target.greeting}</p>
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.from === 'me' ? 'me' : 'npc'}`}>
            {m.from !== 'me' && <b>{m.name}: </b>}
            {m.text}
            {m.citations?.length ? <div className="cite">From: {m.citations.join(' · ')}</div> : null}
          </div>
        ))}
      </div>
      <div className="row">
        <input
          value={text}
          placeholder="Ask them something…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button className="btn gold small" onClick={() => send()}>
          Send
        </button>
      </div>
      <button className="btn ghost" style={{ width: '100%', marginTop: 8 }} onClick={talk}>
        {listening ? 'Listening…' : 'Speak'}
      </button>
    </div>
  )
}
