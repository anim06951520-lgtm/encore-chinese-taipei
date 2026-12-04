import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, DoubleSide, InstancedMesh, Object3D } from 'three'
import type { SceneTheme } from '../../protocol/remoteProtocol'
import { createRocFlagTexture } from './rostrumTextures'

const CROWD_COUNT = 260
const STICK_PALETTE = ['#1B76E3', '#D92B3A', '#F5A623', '#3CE3B4', '#F8F6F0']
const DAYTIME_SHIRT_PALETTE = ['#2A4B7C', '#B83232', '#3F6E58', '#C88D32', '#4D5C75', '#E8E3D8']

interface SpectatorSeed {
  x: number
  z: number
  y: number
  phase: number
  scale: number
  stickColor: string
  dayShirtColor: string
}

export function CrowdWave({ sceneTheme = 'arena' }: { sceneTheme?: SceneTheme }) {
  const bodiesRef = useRef<InstancedMesh | null>(null)
  const sticksRef = useRef<InstancedMesh | null>(null)
  const flagsRef = useRef<InstancedMesh | null>(null)
  const dummy = useMemo(() => new Object3D(), [])
  const flagTexture = useMemo(() => createRocFlagTexture(256, 170), [])

  useEffect(() => {
    return () => flagTexture.dispose()
  }, [flagTexture])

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
        stickColor: STICK_PALETTE[i % STICK_PALETTE.length],
        dayShirtColor: DAYTIME_SHIRT_PALETTE[i % DAYTIME_SHIRT_PALETTE.length],
      })
    }
    return items
  }, [])

  const isRostrum = sceneTheme === 'rostrum'

  useEffect(() => {
    const color = new Color()
    const bodies = bodiesRef.current
    if (bodies) {
      seeds.forEach((seed, idx) => {
        color.set(isRostrum ? seed.dayShirtColor : '#152542')
        bodies.setColorAt(idx, color)
      })
      if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true
    }

    const sticks = sticksRef.current
    if (sticks) {
      seeds.forEach((seed, idx) => {
        color.set(isRostrum ? '#F2EFE9' : seed.stickColor)
        sticks.setColorAt(idx, color)
      })
      if (sticks.instanceColor) sticks.instanceColor.needsUpdate = true
    }
  }, [seeds, isRostrum])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 3.8
    const bodies = bodiesRef.current
    const sticks = sticksRef.current
    const flags = flagsRef.current
    if (!bodies || !sticks) return

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i]
      const hop = Math.abs(Math.sin(t + s.phase)) * 0.22
      const groundY = isRostrum ? 0 : s.y

      // Spectator body
      dummy.position.set(s.x, groundY + 0.55 + hop, s.z)
      dummy.rotation.set(0, Math.atan2(-s.x, -s.z), 0)
      dummy.scale.set(s.scale, s.scale, s.scale)
      dummy.updateMatrix()
      bodies.setMatrixAt(i, dummy.matrix)

      // Glowstick (Arena) or Flagpole (Rostrum)
      const waveTilt = Math.sin(t * 1.3 + s.phase) * 0.52
      const poleX = s.x + 0.24
      const poleY = groundY + (isRostrum ? 1.38 : 1.25) + hop
      const poleZ = s.z - 0.1

      dummy.position.set(poleX, poleY, poleZ)
      dummy.rotation.set(0.12, 0, waveTilt)
      dummy.scale.set(isRostrum ? 0.45 : 1, isRostrum ? 1.45 : 1, isRostrum ? 0.45 : 1)
      dummy.updateMatrix()
      sticks.setMatrixAt(i, dummy.matrix)

      // Waving ROC Flag cloth attached to the upper tip of the flagpole
      if (flags && isRostrum) {
        const tipOffsetX = -Math.sin(waveTilt) * 0.28 + 0.22
        const tipOffsetY = Math.cos(waveTilt) * 0.24
        dummy.position.set(poleX + tipOffsetX, poleY + tipOffsetY, poleZ)
        dummy.rotation.set(0.08, Math.sin(t * 2.1 + s.phase) * 0.35, waveTilt * 0.85)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        flags.setMatrixAt(i, dummy.matrix)
      }
    }

    bodies.instanceMatrix.needsUpdate = true
    sticks.instanceMatrix.needsUpdate = true
    if (flags && isRostrum) {
      flags.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group>
      <instancedMesh ref={bodiesRef} args={[undefined, undefined, CROWD_COUNT]} castShadow={isRostrum}>
        <capsuleGeometry args={[0.24, 0.52, 5, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={0.82} />
      </instancedMesh>

      <instancedMesh ref={sticksRef} args={[undefined, undefined, CROWD_COUNT]}>
        <cylinderGeometry args={[0.04, 0.04, 0.52, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={isRostrum ? '#000000' : '#ffffff'}
          emissiveIntensity={isRostrum ? 0 : 1.15}
          toneMapped={isRostrum}
        />
      </instancedMesh>

      {isRostrum && (
        <instancedMesh ref={flagsRef} args={[undefined, undefined, CROWD_COUNT]}>
          <planeGeometry args={[0.44, 0.3]} />
          <meshStandardMaterial map={flagTexture} side={DoubleSide} roughness={0.55} />
        </instancedMesh>
      )}
    </group>
  )
}
