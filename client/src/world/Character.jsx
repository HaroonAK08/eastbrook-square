import { useMemo, useRef } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

function Hair({ style, color }) {
  if (style === 'long') {
    return (
      <group>
        <mesh position={[0, 0.22, 0]} castShadow>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.02, -0.08]} castShadow>
          <sphereGeometry args={[0.18, 10, 10]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
      </group>
    )
  }
  if (style === 'bun') {
    return (
      <group>
        <mesh position={[0, 0.2, 0]} castShadow>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.34, -0.02]} castShadow>
          <sphereGeometry args={[0.08, 10, 10]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      </group>
    )
  }
  return (
    <group>
      <mesh position={[0, 0.22, 0]} castShadow>
        <sphereGeometry args={[0.2, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.14, -0.1]} castShadow>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial color={color} roughness={0.82} />
      </mesh>
    </group>
  )
}

export default function Character({
  color = '#6b5344',
  accessory = 'glasses',
  name,
  talking = false,
  nft = false,
  skin = '#e0ac69',
  hair = '#2b1d14',
  hairStyle = 'short'
}) {
  const root = useRef()
  const acc = useMemo(() => accessory || 'none', [accessory])

  useFrame(({ clock }) => {
    if (!root.current) return
    const t = clock.elapsedTime
    root.current.position.y = talking ? Math.sin(t * 7) * 0.03 : Math.sin(t * 1.6) * 0.012
  })

  return (
    <group ref={root}>
      <mesh position={[-0.11, 0.22, 0]} castShadow>
        <capsuleGeometry args={[0.07, 0.28, 4, 8]} />
        <meshStandardMaterial color="#2c3340" roughness={0.7} />
      </mesh>
      <mesh position={[0.11, 0.22, 0]} castShadow>
        <capsuleGeometry args={[0.07, 0.28, 4, 8]} />
        <meshStandardMaterial color="#2c3340" roughness={0.7} />
      </mesh>
      <mesh position={[-0.11, 0.04, 0.02]} rotation={[-0.15, 0, 0]} castShadow>
        <boxGeometry args={[0.12, 0.07, 0.2]} />
        <meshStandardMaterial color="#3a2a24" roughness={0.6} />
      </mesh>
      <mesh position={[0.11, 0.04, 0.02]} rotation={[-0.15, 0, 0]} castShadow>
        <boxGeometry args={[0.12, 0.07, 0.2]} />
        <meshStandardMaterial color="#3a2a24" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.42, 4, 10]} />
        <meshStandardMaterial color={acc === 'jacket' ? '#4a3a32' : color} roughness={0.62} />
      </mesh>
      <mesh position={[-0.22, 0.7, 0]} rotation={[0, 0, 0.18]} castShadow>
        <capsuleGeometry args={[0.055, 0.32, 4, 8]} />
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
      <mesh position={[0.22, 0.7, 0]} rotation={[0, 0, -0.18]} castShadow>
        <capsuleGeometry args={[0.055, 0.32, 4, 8]} />
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, 0.1, 8]} />
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.22, 0]} castShadow>
        <sphereGeometry args={[0.155, 16, 16]} />
        <meshStandardMaterial color={skin} roughness={0.5} />
      </mesh>
      <mesh position={[-0.155, 1.22, 0]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color={skin} roughness={0.5} />
      </mesh>
      <mesh position={[0.155, 1.22, 0]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color={skin} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.18, 0.14]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color={skin} roughness={0.55} />
      </mesh>
      <mesh position={[-0.05, 1.24, 0.13]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#1c1612" />
      </mesh>
      <mesh position={[0.05, 1.24, 0.13]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#1c1612" />
      </mesh>
      <group position={[0, 1.22, 0]}>
        <Hair style={hairStyle} color={hair} />
      </group>
      {acc === 'glasses' && (
        <group position={[0, 1.24, 0.14]}>
          <mesh position={[-0.05, 0, 0]}>
            <torusGeometry args={[0.04, 0.008, 8, 16]} />
            <meshStandardMaterial color="#2a2824" metalness={0.4} roughness={0.3} />
          </mesh>
          <mesh position={[0.05, 0, 0]}>
            <torusGeometry args={[0.04, 0.008, 8, 16]} />
            <meshStandardMaterial color="#2a2824" metalness={0.4} roughness={0.3} />
          </mesh>
        </group>
      )}
      {acc === 'cap' && (
        <group position={[0, 1.38, 0.02]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.17, 0.08, 12]} />
            <meshStandardMaterial color="#2c3340" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.02, 0.12]} rotation={[-0.4, 0, 0]}>
            <boxGeometry args={[0.16, 0.02, 0.1]} />
            <meshStandardMaterial color="#2c3340" />
          </mesh>
        </group>
      )}
      {acc === 'scarf' && (
        <mesh position={[0, 1.02, 0.04]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.12, 0.035, 8, 16]} />
          <meshStandardMaterial color="#7a3a2a" roughness={0.8} />
        </mesh>
      )}
      {acc === 'pack' && (
        <mesh position={[0, 0.78, -0.16]} castShadow>
          <boxGeometry args={[0.22, 0.26, 0.1]} />
          <meshStandardMaterial color="#4a4034" roughness={0.75} />
        </mesh>
      )}
      {acc === 'jacket' && (
        <mesh position={[0, 0.7, 0]} castShadow>
          <capsuleGeometry args={[0.18, 0.34, 4, 10]} />
          <meshStandardMaterial color="#4a3a32" roughness={0.7} />
        </mesh>
      )}
      {nft && (
        <mesh position={[0.16, 0.92, 0.12]}>
          <circleGeometry args={[0.035, 12]} />
          <meshStandardMaterial color="#b08a4a" metalness={0.6} roughness={0.3} />
        </mesh>
      )}
      {name && (
        <Text
          position={[0, 1.72, 0]}
          fontSize={0.16}
          color="#2a2622"
          anchorX="center"
          outlineWidth={0.008}
          outlineColor="#f4efe6"
        >
          {name}
        </Text>
      )}
    </group>
  )
}
