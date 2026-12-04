import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, type Group } from 'three'
import type { SceneTheme, TroupeMode } from '../../protocol/remoteProtocol'
import { createRocFlagTexture } from './rostrumTextures'

interface PerformerConfig {
  id: string
  position: [number, number, number]
  bodyColor: string
  accentColor: string
  headColor: string
  kind: 'lead' | 'bear' | 'deer' | 'shiba' | 'fan'
  phase: number
  scale?: number
}

const LEAD_PERFORMER: PerformerConfig = {
  id: 'lead-captain',
  position: [0, 0.72, 0],
  bodyColor: '#0052B4',
  accentColor: '#D92B3A',
  headColor: '#FAD7B8',
  kind: 'lead',
  phase: 0,
  scale: 1.15,
}

const MASCOT_TROUPE: PerformerConfig[] = [
  {
    id: 'taiwan-bear',
    position: [-2.4, 0.72, 0.7],
    bodyColor: '#1E222B',
    accentColor: '#F8F6F0',
    headColor: '#1E222B',
    kind: 'bear',
    phase: 0.7,
    scale: 1.05,
  },
  {
    id: 'formosan-deer',
    position: [2.4, 0.72, 0.7],
    bodyColor: '#C57B42',
    accentColor: '#F5E4C8',
    headColor: '#D28B54',
    kind: 'deer',
    phase: 1.4,
    scale: 1.0,
  },
  {
    id: 'shiba-cheer',
    position: [-1.45, 0.72, -1.5],
    bodyColor: '#E09B4B',
    accentColor: '#FAF3E6',
    headColor: '#E5A456',
    kind: 'shiba',
    phase: 2.1,
    scale: 0.94,
  },
]

const CITIZEN_TROUPE: PerformerConfig[] = [
  {
    id: 'fan-east',
    position: [1.45, 0.72, -1.5],
    bodyColor: '#D92B3A',
    accentColor: '#F8F6F0',
    headColor: '#F6CCA8',
    kind: 'fan',
    phase: 2.8,
    scale: 0.95,
  },
  {
    id: 'fan-west',
    position: [-3.35, 0.72, -0.55],
    bodyColor: '#F5A623',
    accentColor: '#0052B4',
    headColor: '#F6CCA8',
    kind: 'fan',
    phase: 3.4,
    scale: 0.95,
  },
  {
    id: 'fan-south',
    position: [3.35, 0.72, -0.55],
    bodyColor: '#1B76E3',
    accentColor: '#F5A623',
    headColor: '#F6CCA8',
    kind: 'fan',
    phase: 4.1,
    scale: 0.95,
  },
]

function StylizedPerformer({
  config,
  sceneTheme,
  flagTexture,
}: {
  config: PerformerConfig
  sceneTheme: SceneTheme
  flagTexture: ReturnType<typeof createRocFlagTexture>
}) {
  const rootRef = useRef<Group | null>(null)
  const leftArmRef = useRef<Group | null>(null)
  const rightArmRef = useRef<Group | null>(null)
  const headRef = useRef<Group | null>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 4.2 + config.phase
    if (rootRef.current) {
      const bounce = Math.abs(Math.sin(t)) * 0.24
      rootRef.current.position.y = config.position[1] + bounce
      rootRef.current.rotation.y = Math.sin(t * 0.5) * (config.kind === 'lead' ? 0.55 : 0.35)
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.6 + Math.sin(t * 1.2) * 0.65
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = -0.6 - Math.cos(t * 1.2) * 0.65
    }
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 0.8) * 0.1
    }
  })

  const s = config.scale ?? 1
  const isRostrum = sceneTheme === 'rostrum'

  return (
    <group ref={rootRef} position={config.position} scale={[s, s, s]}>
      {/* Torso */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <capsuleGeometry args={[0.32, 0.56, 8, 16]} />
        <meshToonMaterial color={config.bodyColor} />
      </mesh>

      {/* Jersey Stripe / Taiwan Black Bear V-chest mark */}
      <mesh position={[0, 1.0, 0.28]} rotation={[0, 0, config.kind === 'bear' ? Math.PI : 0]}>
        {config.kind === 'bear' ? (
          <coneGeometry args={[0.18, 0.22, 3]} />
        ) : (
          <boxGeometry args={[0.38, 0.14, 0.08]} />
        )}
        <meshStandardMaterial color={config.accentColor} emissive={config.accentColor} emissiveIntensity={0.18} />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.14, 0.34, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.36, 6, 12]} />
        <meshToonMaterial color="#162134" />
      </mesh>
      <mesh position={[0.14, 0.34, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.36, 6, 12]} />
        <meshToonMaterial color="#162134" />
      </mesh>

      {/* Left Arm + Glowstick (Arena) or Mini ROC Flag (Rostrum) */}
      <group ref={leftArmRef} position={[-0.42, 1.24, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.34, 6, 12]} />
          <meshToonMaterial color={config.bodyColor} />
        </mesh>
        {isRostrum ? (
          <group position={[0, -0.5, 0.08]} rotation={[0.35, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.016, 0.016, 0.52, 8]} />
              <meshStandardMaterial color="#f5f2eb" />
            </mesh>
            <mesh position={[0.16, 0.14, 0]}>
              <planeGeometry args={[0.3, 0.2]} />
              <meshStandardMaterial map={flagTexture} side={DoubleSide} roughness={0.5} />
            </mesh>
          </group>
        ) : (
          <mesh position={[0, -0.52, 0.1]} rotation={[0.4, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.42, 10]} />
            <meshStandardMaterial color="#1B76E3" emissive="#1B76E3" emissiveIntensity={1.5} />
          </mesh>
        )}
      </group>

      {/* Right Arm + Glowstick (Arena) or Mini ROC Flag (Rostrum) */}
      <group ref={rightArmRef} position={[0.42, 1.24, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.34, 6, 12]} />
          <meshToonMaterial color={config.bodyColor} />
        </mesh>
        {isRostrum ? (
          <group position={[0, -0.5, 0.08]} rotation={[0.35, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.016, 0.016, 0.52, 8]} />
              <meshStandardMaterial color="#f5f2eb" />
            </mesh>
            <mesh position={[0.16, 0.14, 0]}>
              <planeGeometry args={[0.3, 0.2]} />
              <meshStandardMaterial map={flagTexture} side={DoubleSide} roughness={0.5} />
            </mesh>
          </group>
        ) : (
          <mesh position={[0, -0.52, 0.1]} rotation={[0.4, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.42, 10]} />
            <meshStandardMaterial
              color={config.kind === 'lead' ? '#FFFFFF' : '#D92B3A'}
              emissive={config.kind === 'lead' ? '#FFFFFF' : '#D92B3A'}
              emissiveIntensity={1.5}
            />
          </mesh>
        )}
      </group>

      {/* Head */}
      <group ref={headRef} position={[0, 1.66, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.31, 20, 20]} />
          <meshToonMaterial color={config.headColor} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.1, 0.04, 0.27]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshBasicMaterial color="#0b1018" />
        </mesh>
        <mesh position={[0.1, 0.04, 0.27]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshBasicMaterial color="#0b1018" />
        </mesh>

        {/* Cap for Lead & Fans */}
        {(config.kind === 'lead' || config.kind === 'fan') && (
          <group position={[0, 0.16, 0]}>
            <mesh>
              <cylinderGeometry args={[0.32, 0.33, 0.18, 18]} />
              <meshToonMaterial color={config.kind === 'lead' ? '#0052B4' : config.bodyColor} />
            </mesh>
            <mesh position={[0, -0.06, 0.22]} rotation={[0.14, 0, 0]}>
              <boxGeometry args={[0.38, 0.05, 0.28]} />
              <meshToonMaterial color={config.accentColor} />
            </mesh>
          </group>
        )}

        {/* Ears / Antlers for Mascots */}
        {config.kind === 'bear' && (
          <>
            <mesh position={[-0.22, 0.24, 0]}>
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshToonMaterial color="#1E222B" />
            </mesh>
            <mesh position={[0.22, 0.24, 0]}>
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshToonMaterial color="#1E222B" />
            </mesh>
          </>
        )}

        {config.kind === 'shiba' && (
          <>
            <mesh position={[-0.2, 0.28, 0]} rotation={[0, 0, 0.22]}>
              <coneGeometry args={[0.1, 0.22, 4]} />
              <meshToonMaterial color="#E5A456" />
            </mesh>
            <mesh position={[0.2, 0.28, 0]} rotation={[0, 0, -0.22]}>
              <coneGeometry args={[0.1, 0.22, 4]} />
              <meshToonMaterial color="#E5A456" />
            </mesh>
          </>
        )}

        {config.kind === 'deer' && (
          <>
            <mesh position={[-0.16, 0.38, 0]} rotation={[0, 0, 0.35]}>
              <cylinderGeometry args={[0.025, 0.035, 0.34, 8]} />
              <meshToonMaterial color="#EFE6D5" />
            </mesh>
            <mesh position={[0.16, 0.38, 0]} rotation={[0, 0, -0.35]}>
              <cylinderGeometry args={[0.025, 0.035, 0.34, 8]} />
              <meshToonMaterial color="#EFE6D5" />
            </mesh>
          </>
        )}
      </group>
    </group>
  )
}

export function Performers({
  troupeMode,
  sceneTheme = 'arena',
}: {
  troupeMode: TroupeMode
  sceneTheme?: SceneTheme
}) {
  const flagTexture = useMemo(() => createRocFlagTexture(256, 170), [])

  useEffect(() => {
    return () => flagTexture.dispose()
  }, [flagTexture])

  const activeList: PerformerConfig[] =
    troupeMode === 'solo'
      ? [LEAD_PERFORMER]
      : troupeMode === 'mascots'
        ? [LEAD_PERFORMER, ...MASCOT_TROUPE]
        : [LEAD_PERFORMER, ...MASCOT_TROUPE, ...CITIZEN_TROUPE]

  return (
    <group>
      {activeList.map((config) => (
        <StylizedPerformer
          key={config.id}
          config={config}
          sceneTheme={sceneTheme}
          flagTexture={flagTexture}
        />
      ))}
    </group>
  )
}
