import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, InstancedMesh, Object3D } from 'three'

const CROWD_COUNT = 260
const STICK_PALETTE = ['#1B76E3', '#D92B3A', '#F5A623', '#3CE3B4', '#F8F6F0']

interface SpectatorSeed {
  x: number
  z: number
  y: number
  phase: number
  scale: number
  colorHex: string
}

export function CrowdWave() {
  const bodiesRef = useRef<InstancedMesh | null>(null)
  const sticksRef = useRef<InstancedMesh | null>(null)
  const dummy = useMemo(() => new Object3D(), [])

  const seeds = useMemo<SpectatorSeed[]>(() => {
    const items: SpectatorSeed[] = []
    for (let i = 0; i < CROWD_COUNT; i++) {
      const ring = Math.floor(i / 44)
      const angle = ((i % 44) / 44) * Math.PI * 1.45 - Math.PI * 0.725
      const radius = 7.4 + ring * 1.55 + ((i * 19) % 10) * 0.06
      const x = Math.sin(angle) * radius
      const z = Math.cos(angle) * radius + 1.2
      const y = ring * 0.28
      items.push({
        x,
        z,
        y,
        phase: angle * 2.2 + ring * 0.55,
        scale: 0.85 + ((i * 7) % 10) * 0.03,
        colorHex: STICK_PALETTE[i % STICK_PALETTE.length],
      })
    }
    return items
  }, [])

  useEffect(() => {
    const sticks = sticksRef.current
    if (!sticks) return
    const color = new Color()
    seeds.forEach((seed, idx) => {
      color.set(seed.colorHex)
      sticks.setColorAt(idx, color)
    })
    if (sticks.instanceColor) {
      sticks.instanceColor.needsUpdate = true
    }
  }, [seeds])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 3.8
    const bodies = bodiesRef.current
    const sticks = sticksRef.current
    if (!bodies || !sticks) return

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i]
      const hop = Math.abs(Math.sin(t + s.phase)) * 0.22

      dummy.position.set(s.x, s.y + 0.55 + hop, s.z)
      dummy.rotation.set(0, Math.atan2(-s.x, -s.z), 0)
      dummy.scale.set(s.scale, s.scale, s.scale)
      dummy.updateMatrix()
      bodies.setMatrixAt(i, dummy.matrix)

      const waveTilt = Math.sin(t * 1.3 + s.phase) * 0.55
      dummy.position.set(s.x + 0.24, s.y + 1.25 + hop, s.z - 0.1)
      dummy.rotation.set(0.15, 0, waveTilt)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      sticks.setMatrixAt(i, dummy.matrix)
    }

    bodies.instanceMatrix.needsUpdate = true
    sticks.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <instancedMesh ref={bodiesRef} args={[undefined, undefined, CROWD_COUNT]}>
        <capsuleGeometry args={[0.24, 0.52, 5, 10]} />
        <meshStandardMaterial color="#152542" roughness={0.85} />
      </instancedMesh>

      <instancedMesh ref={sticksRef} args={[undefined, undefined, CROWD_COUNT]}>
        <cylinderGeometry args={[0.04, 0.04, 0.52, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={1.15}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  )
}
