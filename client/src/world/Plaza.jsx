import { Sky, Text } from '@react-three/drei'

function Window({ position, w = 0.7, h = 0.9 }) {
  return (
    <mesh position={position}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color="#d9c48a" emissive="#c9a45a" emissiveIntensity={0.25} />
    </mesh>
  )
}

function House({ position, rotation = [0, 0, 0], w = 9, d = 8, h = 6.2, brick = '#8a5a42', roof = '#5a3a32', label }) {
  const roofH = 2.1
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={brick} roughness={0.85} />
      </mesh>
      <mesh position={[0, h + roofH / 2 - 0.05, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[Math.max(w, d) * 0.72, roofH, 4]} />
        <meshStandardMaterial color={roof} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.15, d / 2 + 0.03]}>
        <boxGeometry args={[1.2, 2.2, 0.08]} />
        <meshStandardMaterial color="#3d2a22" roughness={0.6} />
      </mesh>
      <Window position={[-w * 0.22, 3.4, d / 2 + 0.04]} />
      <Window position={[w * 0.22, 3.4, d / 2 + 0.04]} />
      <Window position={[-w * 0.22, 4.8, d / 2 + 0.04]} w={0.55} h={0.7} />
      <Window position={[w * 0.22, 4.8, d / 2 + 0.04]} w={0.55} h={0.7} />
      {label && (
        <Text position={[0, 2.55, d / 2 + 0.08]} fontSize={0.28} color="#f3ead9" anchorX="center">
          {label}
        </Text>
      )}
    </group>
  )
}

function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 1.4, 8]} />
        <meshStandardMaterial color="#5a3d2a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <sphereGeometry args={[0.7, 10, 10]} />
        <meshStandardMaterial color="#3d5a38" roughness={0.85} />
      </mesh>
      <mesh position={[0.25, 1.95, 0.1]} castShadow>
        <sphereGeometry args={[0.45, 10, 10]} />
        <meshStandardMaterial color="#4a6b3e" roughness={0.85} />
      </mesh>
    </group>
  )
}

function Lamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.06, 0.09, 2.6, 8]} />
        <meshStandardMaterial color="#3a342c" roughness={0.6} />
      </mesh>
      <pointLight position={[0, 2.55, 0]} intensity={1.6} distance={10} color="#ffd6a0" />
      <mesh position={[0, 2.55, 0]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#f3e0b8" emissive="#e8c27a" emissiveIntensity={0.7} />
      </mesh>
    </group>
  )
}

function Bench({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.38, 0]} castShadow>
        <boxGeometry args={[1.4, 0.08, 0.42]} />
        <meshStandardMaterial color="#6a4a32" roughness={0.8} />
      </mesh>
      <mesh position={[-0.55, 0.18, 0]}>
        <boxGeometry args={[0.08, 0.36, 0.4]} />
        <meshStandardMaterial color="#4a382c" />
      </mesh>
      <mesh position={[0.55, 0.18, 0]}>
        <boxGeometry args={[0.08, 0.36, 0.4]} />
        <meshStandardMaterial color="#4a382c" />
      </mesh>
    </group>
  )
}

export const BUILDINGS = [
  { minX: -7, maxX: 7, minZ: -29, maxZ: -17 },
  { minX: 17, maxX: 29, minZ: -7, maxZ: 7 },
  { minX: -7, maxX: 7, minZ: 17, maxZ: 29 },
  { minX: -29, maxX: -17, minZ: -7, maxZ: 7 }
]

export default function Plaza() {
  return (
    <group>
      <Sky sunPosition={[18, 12, 8]} turbidity={6} rayleigh={1.1} mieCoefficient={0.004} azimuth={0.22} />
      <fog attach="fog" args={['#c7bda8', 28, 78]} />
      <hemisphereLight args={['#f0e6c8', '#6a7a4a', 0.55]} />
      <directionalLight position={[16, 22, 10]} intensity={1.15} castShadow color="#ffe6bf" shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[48, 64]} />
        <meshStandardMaterial color="#6f7d4e" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[13, 48]} />
        <meshStandardMaterial color="#9a8a72" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[5.2, 48]} />
        <meshStandardMaterial color="#8d7d66" roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[48, 5.2]} />
        <meshStandardMaterial color="#8d7d66" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.35, 0]} receiveShadow>
        <cylinderGeometry args={[1.7, 2, 0.7, 24]} />
        <meshStandardMaterial color="#8a8070" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 0.25, 24]} />
        <meshStandardMaterial color="#7ea0b4" transparent opacity={0.55} roughness={0.2} />
      </mesh>
      <House position={[0, 0, -23]} brick="#8d6248" roof="#4e3228" label="READING ROOM" />
      <House position={[23, 0, 0]} rotation={[0, -Math.PI / 2, 0]} brick="#a56b48" roof="#5a3828" label="MARKET" />
      <House position={[0, 0, 23]} rotation={[0, Math.PI, 0]} brick="#7d6a58" roof="#433328" label="WORKSHOP" />
      <House position={[-23, 0, 0]} rotation={[0, Math.PI / 2, 0]} brick="#6e5850" roof="#3a3028" label="ARCHIVE" />
      <Tree position={[8.5, 0, 8.5]} />
      <Tree position={[-9, 0, 8]} scale={1.15} />
      <Tree position={[9.2, 0, -8.2]} scale={0.9} />
      <Tree position={[-8.4, 0, -8.8]} />
      <Tree position={[14, 0, 14]} scale={1.2} />
      <Tree position={[-13, 0, 13.5]} />
      <Lamp position={[6.5, 0, 6.5]} />
      <Lamp position={[-6.5, 0, 6.5]} />
      <Lamp position={[6.5, 0, -6.5]} />
      <Lamp position={[-6.5, 0, -6.5]} />
      <Bench position={[4.2, 0, 3.4]} rotation={[0, 0.4, 0]} />
      <Bench position={[-4.4, 0, 3.2]} rotation={[0, -0.5, 0]} />
    </group>
  )
}
