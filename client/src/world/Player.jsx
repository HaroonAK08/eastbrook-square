import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import Character from './Character.jsx'
import { BUILDINGS } from './Plaza.jsx'
import { useStore } from '../store.js'

const keys = new Set()

function blocked(x, z) {
  if (Math.hypot(x, z) > 40) return true
  return BUILDINGS.some((b) => x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ)
}

export default function Player({ socket }) {
  const group = useRef()
  const yaw = useRef(0)
  const pitch = useRef(-0.18)
  const pose = useRef({ x: 0, z: 6, rot: 0 })
  const { camera, gl } = useThree()
  const avatar = useStore((s) => s.user.avatar)
  const setLocked = useStore((s) => s.setLocked)
  const setNearby = useStore((s) => s.setNearby)
  const avatars = useStore((s) => s.world?.avatars || [])
  const lastSend = useRef(0)
  const lastNear = useRef(null)
  const lastPose = useRef(0)

  useEffect(() => {
    const down = (e) => keys.add(e.code)
    const up = (e) => keys.delete(e.code)
    const click = () => gl.domElement.requestPointerLock()
    const lock = () => setLocked(document.pointerLockElement === gl.domElement)
    const move = (e) => {
      if (document.pointerLockElement !== gl.domElement) return
      yaw.current -= e.movementX * 0.0022
      pitch.current = Math.max(-0.5, Math.min(0.35, pitch.current - e.movementY * 0.002))
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    gl.domElement.addEventListener('click', click)
    document.addEventListener('pointerlockchange', lock)
    window.addEventListener('mousemove', move)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      gl.domElement.removeEventListener('click', click)
      document.removeEventListener('pointerlockchange', lock)
      window.removeEventListener('mousemove', move)
    }
  }, [gl, setLocked])

  useFrame((_, dt) => {
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
    const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 9 : 5) * dt
    const forward = typing ? 0 : (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0)
    const strafe = typing ? 0 : (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0)
    const fx = -Math.sin(yaw.current)
    const fz = -Math.cos(yaw.current)
    const rx = Math.cos(yaw.current)
    const rz = -Math.sin(yaw.current)
    let x = pose.current.x + fx * forward * speed + rx * strafe * speed
    let z = pose.current.z + fz * forward * speed + rz * strafe * speed
    if (blocked(x, pose.current.z)) x = pose.current.x
    if (blocked(x, z)) z = pose.current.z
    pose.current = { x, z, rot: yaw.current }
    if (group.current) {
      group.current.position.set(x, 0, z)
      group.current.rotation.y = yaw.current
    }
    const dist = 6.4
    camera.position.set(
      x + Math.sin(yaw.current) * dist,
      3.1 + pitch.current * 4,
      z + Math.cos(yaw.current) * dist
    )
    camera.lookAt(x, 1.4, z)

    let near = null
    let best = 4.2
    for (const a of avatars) {
      const d = Math.hypot(x - a.position[0], z - a.position[2])
      if (d < best) {
        best = d
        near = a
      }
    }
    if (near?.id !== lastNear.current) {
      lastNear.current = near?.id || null
      setNearby(near)
    }

    const now = performance.now()
    if (now - lastPose.current > 200) {
      lastPose.current = now
      useStore.setState({ pose: { x, z } })
    }
    if (socket && now - lastSend.current > 80) {
      lastSend.current = now
      socket.emit('move', { x, z, rot: yaw.current })
    }
  })

  return (
    <group ref={group} position={[0, 0, 6]}>
      <Character
        color={avatar.color}
        accessory={avatar.accessory}
        nft={Boolean(avatar.nftId)}
        skin={avatar.skin}
        hair={avatar.hair}
        hairStyle={avatar.hairStyle}
      />
    </group>
  )
}
