import { Html } from '@react-three/drei'
import Plaza from './Plaza.jsx'
import Player from './Player.jsx'
import Character from './Character.jsx'
import { useStore } from '../store.js'

function Npc({ avatar }) {
  return (
    <group position={avatar.position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[0.85, 0.98, 24]} />
        <meshStandardMaterial color="#7a6a58" roughness={0.8} />
      </mesh>
      <Character
        color={avatar.color}
        accessory={avatar.accessory}
        name={avatar.name}
        skin={avatar.skin}
        hair={avatar.hair}
        hairStyle={avatar.hairStyle}
      />
      <Html position={[0, 1.92, 0]} center distanceFactor={12}>
        <div className="npc-tag">{avatar.title}</div>
      </Html>
    </group>
  )
}

function Other({ p }) {
  if (!p) return null
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, p.rot || 0, 0]}>
      <Character
        color={p.avatar?.color || '#6b5344'}
        accessory={p.avatar?.accessory || 'glasses'}
        name={p.name}
        nft={Boolean(p.avatar?.nftId)}
        skin={p.avatar?.skin}
        hair={p.avatar?.hair}
        hairStyle={p.avatar?.hairStyle}
      />
    </group>
  )
}

export default function Scene({ socket }) {
  const avatars = useStore((s) => s.world?.avatars || [])
  const others = useStore((s) => s.others)

  return (
    <>
      <Plaza />
      <Player socket={socket} />
      {avatars.map((a) => (
        <Npc key={a.id} avatar={a} />
      ))}
      {Object.values(others).map((p) => (
        <Other key={p.id} p={p} />
      ))}
    </>
  )
}
