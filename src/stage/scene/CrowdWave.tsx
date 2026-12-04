import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  Color,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
} from 'three'
import type { SceneTheme } from '../../protocol/remoteProtocol'
import { createRocFlagTexture } from './rostrumTextures'

const ROWS = 10
const COLS = 36
const CROWD_COUNT = ROWS * COLS
const STICK_PALETTE = ['#D92B3A', '#FFFFFF', '#0052B4', '#1B76E3']
const DAYTIME_SHIRT_PALETTE = ['#2A4B7C', '#B83232', '#3F6E58', '#C88D32', '#4D5C75', '#E8E3D8']

interface SpectatorSeed {
  row: number
  col: number
  x: number
  z: number
  y: number
  u0: number
  v0: number
  uSize: number
  vSize: number
  phase: number
  scale: number
  stickColor: string
  dayShirtColor: string
  tiltJitter: number
}

const CARD_VERTEX_SHADER = /* glsl */ `
  attribute vec4 aTileUv;
  varying vec2 vTileUv;
  varying vec2 vLocalUv;
  void main() {
    vLocalUv = uv;
    vTileUv = aTileUv.xy + uv * aTileUv.zw;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`

const CARD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uFlagMap;
  uniform float uOpacity;
  varying vec2 vTileUv;
  varying vec2 vLocalUv;
  void main() {
    vec4 tex = texture2D(uFlagMap, vTileUv);
    float edge = min(min(vLocalUv.x, 1.0 - vLocalUv.x), min(vLocalUv.y, 1.0 - vLocalUv.y));
    float borderMask = smoothstep(0.035, 0.08, edge);
    vec3 cardColor = mix(tex.rgb * 0.58, tex.rgb * 1.18, borderMask);
    gl_FragColor = vec4(cardColor, uOpacity);
  }
`

export function CrowdWave({
  sceneTheme = 'arena',
  flagStuntActive = false,
}: {
  sceneTheme?: SceneTheme
  flagStuntActive?: boolean
}) {
  const bodiesRef = useRef<InstancedMesh | null>(null)
  const sticksRef = useRef<InstancedMesh | null>(null)
  const flagsRef = useRef<InstancedMesh | null>(null)
  const cardsRef = useRef<InstancedMesh | null>(null)
  const stuntProgressRef = useRef(0)
  const dummy = useMemo(() => new Object3D(), [])

  const flagTexture = useMemo(() => createRocFlagTexture(960, 640), [])

  const seeds = useMemo<SpectatorSeed[]>(() => {
    const items: SpectatorSeed[] = []
    const uStep = 1 / COLS
    const vStep = 1 / ROWS

    for (let row = 0; row < ROWS; row++) {
      // Sweeping front-facing stadium grandstand bowl:
      // row 0 = closest to stage (top of flag on screen, v -> 1)
      // row ROWS-1 = closest to viewer (bottom of flag on screen, v -> 0)
      const radius = 6.3 + row * 0.78
      const y = row * 0.22
      for (let col = 0; col < COLS; col++) {
        const idx = row * COLS + col
        // Map col 0 -> left (-X), col COLS-1 -> right (+X) across a clean 136-degree stadium arc
        const tCol = col / (COLS - 1)
        const angle = (tCol - 0.5) * Math.PI * 0.78
        const x = Math.sin(angle) * radius
        const z = Math.cos(angle) * radius + 0.5

        items.push({
          row,
          col,
          x,
          z,
          y,
          // Viewed from the stage looking out (+Z):
          // +X (col = COLS - 1) is LEFT (u = 0), -X (col = 0) is RIGHT (u = 1)
          u0: (COLS - 1 - col) * uStep,
          // Back/highest row (row = ROWS - 1) is TOP (v -> 1, blue canton), front/lowest row is BOTTOM (v -> 0)
          v0: row * vStep,
          uSize: uStep,
          vSize: vStep,
          phase: angle * 2.4 + row * 0.45,
          scale: 0.84 + ((idx * 7) % 10) * 0.024,
          stickColor: STICK_PALETTE[idx % STICK_PALETTE.length],
          dayShirtColor: DAYTIME_SHIRT_PALETTE[idx % DAYTIME_SHIRT_PALETTE.length],
          tiltJitter: (((idx * 13) % 11) - 5) * 0.012,
        })
      }
    }
    return items
  }, [])

  // Build instanced card geometry with per-spectator flag UV slice attribute (aTileUv)
  const cardGeometry = useMemo(() => {
    const geo = new PlaneGeometry(0.74, 0.72)
    const tileUvs = new Float32Array(CROWD_COUNT * 4)
    seeds.forEach((s, idx) => {
      tileUvs[idx * 4 + 0] = s.u0
      tileUvs[idx * 4 + 1] = s.v0
      tileUvs[idx * 4 + 2] = s.uSize
      tileUvs[idx * 4 + 3] = s.vSize
    })
    geo.setAttribute('aTileUv', new InstancedBufferAttribute(tileUvs, 4))
    return geo
  }, [seeds])

  const cardMaterial = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uFlagMap: { value: flagTexture },
          uOpacity: { value: 0 },
        },
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        side: DoubleSide,
        transparent: true,
      }),
    [flagTexture],
  )

  useEffect(() => {
    return () => {
      flagTexture.dispose()
      cardGeometry.dispose()
      cardMaterial.dispose()
    }
  }, [flagTexture, cardGeometry, cardMaterial])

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

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime() * 3.8
    const bodies = bodiesRef.current
    const sticks = sticksRef.current
    const flags = flagsRef.current
    const cards = cardsRef.current
    if (!bodies || !sticks) return

    // Smoothly ramp overall stadium card-stunt lift in Arena mode
    const targetStunt = !isRostrum && flagStuntActive ? 1 : 0
    const stepSpeed = Math.min(1, delta * 1.65)
    stuntProgressRef.current += (targetStunt - stuntProgressRef.current) * stepSpeed
    const globalLift = stuntProgressRef.current

    if (cards && cards.material instanceof ShaderMaterial) {
      cards.material.uniforms.uOpacity.value = Math.min(1, globalLift * 1.45)
    }

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i]
      const hop = Math.abs(Math.sin(t + s.phase)) * (0.22 * (1 - globalLift * 0.65))
      const groundY = isRostrum ? 0 : s.y

      // Spectator body
      dummy.position.set(s.x, groundY + 0.55 + hop, s.z)
      dummy.rotation.set(0, Math.atan2(-s.x, -s.z), 0)
      dummy.scale.set(s.scale, s.scale, s.scale)
      dummy.updateMatrix()
      bodies.setMatrixAt(i, dummy.matrix)

      // Glowstick (Arena) or Flagpole (Rostrum) — tuck away smoothly while raising flag cards
      const stickVisibility = isRostrum ? 1 : Math.max(0.001, 1 - globalLift * 1.35)
      const waveTilt = Math.sin(t * 1.3 + s.phase) * 0.52
      const poleX = s.x + 0.24
      const poleY = groundY + (isRostrum ? 1.38 : 1.25) + hop
      const poleZ = s.z - 0.1

      dummy.position.set(poleX, poleY, poleZ)
      dummy.rotation.set(0.12, 0, waveTilt)
      dummy.scale.set(
        (isRostrum ? 0.45 : 1) * stickVisibility,
        (isRostrum ? 1.45 : 1) * stickVisibility,
        (isRostrum ? 0.45 : 1) * stickVisibility,
      )
      dummy.updateMatrix()
      sticks.setMatrixAt(i, dummy.matrix)

      // Waving ROC Flag cloth on pole (Rostrum only)
      if (flags && isRostrum) {
        const tipOffsetX = -Math.sin(waveTilt) * 0.28 + 0.22
        const tipOffsetY = Math.cos(waveTilt) * 0.24
        dummy.position.set(poleX + tipOffsetX, poleY + tipOffsetY, poleZ)
        dummy.rotation.set(0.08, Math.sin(t * 2.1 + s.phase) * 0.35, waveTilt * 0.85)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        flags.setMatrixAt(i, dummy.matrix)
      }

      // Arena Stadium Card Stunt: 360 spectators raise placards overhead in a wave to assemble a giant ROC flag
      if (cards && !isRostrum) {
        // Subtle left-to-right wave offset so cards rise organically across the stadium
        const waveBias = s.col / COLS
        const localLift = Math.max(0, Math.min(1, globalLift * 1.35 - waveBias * 0.35))
        if (localLift <= 0.01) {
          dummy.position.set(s.x, groundY + 0.5, s.z)
          dummy.scale.set(0.001, 0.001, 0.001)
          dummy.updateMatrix()
          cards.setMatrixAt(i, dummy.matrix)
        } else {
          // Scale card width slightly with row radius so outer rows stay tightly tiled without wide gaps
          const rowWidthScale = 0.72 + s.row * 0.082
          const cardLiftY = groundY + 1.15 + localLift * 0.58 + Math.sin(t * 0.9 + s.phase) * 0.045
          dummy.position.set(s.x, cardLiftY, s.z)
          // Face cards toward the stage (-Z) and tilted slightly upward so the giant flag reads right-side up from the stage
          dummy.rotation.set(0.62 + s.tiltJitter, Math.PI, s.tiltJitter * 0.6)
          dummy.scale.set(rowWidthScale * localLift, 1.08 * localLift, 1)
          dummy.updateMatrix()
          cards.setMatrixAt(i, dummy.matrix)
        }
      }
    }

    bodies.instanceMatrix.needsUpdate = true
    sticks.instanceMatrix.needsUpdate = true
    if (flags && isRostrum) {
      flags.instanceMatrix.needsUpdate = true
    }
    if (cards && !isRostrum) {
      cards.visible = globalLift > 0.008
      cards.instanceMatrix.needsUpdate = true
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
        {isRostrum ? (
          <meshStandardMaterial color="#ffffff" roughness={0.65} />
        ) : (
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        )}
      </instancedMesh>

      {isRostrum && (
        <instancedMesh ref={flagsRef} args={[undefined, undefined, CROWD_COUNT]}>
          <planeGeometry args={[0.44, 0.3]} />
          <meshStandardMaterial map={flagTexture} side={DoubleSide} roughness={0.55} />
        </instancedMesh>
      )}

      {!isRostrum && (
        <instancedMesh
          ref={cardsRef}
          args={[cardGeometry, cardMaterial, CROWD_COUNT]}
          visible={false}
        />
      )}
    </group>
  )
}
