import { useEffect, useRef } from 'react'
import { useStore } from '../store.js'

export default function Minimap() {
  const canvas = useRef()
  const others = useStore((s) => s.others)
  const avatars = useStore((s) => s.world?.avatars || [])
  const pose = useStore((s) => s.pose)

  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    let raf
    const draw = () => {
      const w = canvas.current.width
      ctx.fillStyle = '#6f7d4e'
      ctx.fillRect(0, 0, w, w)
      const map = (x, z) => [((x + 40) / 80) * w, ((z + 40) / 80) * w]
      ctx.fillStyle = '#9a8a72'
      ctx.beginPath()
      ctx.arc(w / 2, w / 2, 24, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#5a5348'
      ctx.strokeRect(4, 4, w - 8, w - 8)
      for (const a of avatars) {
        const [x, y] = map(a.position[0], a.position[2])
        ctx.fillStyle = a.color
        ctx.beginPath()
        ctx.arc(x, y, 4, 0, Math.PI * 2)
        ctx.fill()
      }
      for (const p of Object.values(others)) {
        const [x, y] = map(p.x, p.z)
        ctx.fillStyle = '#3d4a32'
        ctx.fillRect(x - 2, y - 2, 4, 4)
      }
      const [px, py] = map(pose.x, pose.z)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(px - 3, py - 3, 6, 6)
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [others, avatars, pose])

  return (
    <div className="minimap glass">
      <canvas ref={canvas} width={148} height={148} />
    </div>
  )
}
