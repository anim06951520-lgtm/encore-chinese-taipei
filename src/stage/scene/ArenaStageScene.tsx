import { OrbitControls, Stars } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, DoubleSide, type Group, SRGBColorSpace, Vector3 } from 'three'
import type { CameraPreset, TroupeMode } from '../../protocol/remoteProtocol'
import { CrowdWave } from './CrowdWave'
import { FloatingBanners } from './FloatingBanners'
import { Performers } from './Performers'

interface ArenaStageSceneProps {
  cameraPreset: CameraPreset
  troupeMode: TroupeMode
  slogans: string[]
  beatStep: number
  flagStuntActive: boolean
}

const CAMERA_TARGETS: Record<CameraPreset, { pos: [number, number, number]; look: [number, number, number] }> = {
  wide: { pos: [0, 6.8, 16.8], look: [0, 2.0, 1.0] },
  close: { pos: [0.4, 2.8, 6.2], look: [0, 1.9, 0] },
  aerial: { pos: [8.8, 13.8, 16.5], look: [0, 1.5, 2.8] },
}

function createMainLedTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  grad.addColorStop(0, '#071B3E')
  grad.addColorStop(0.5, '#0052B4')
  grad.addColorStop(1, '#9E1A2A')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Stadium ribbon stripes
  ctx.fillStyle = '#F5A623'
  ctx.fillRect(0, 24, canvas.width, 14)
  ctx.fillRect(0, canvas.height - 38, canvas.width, 14)

  ctx.fillStyle = '#3CE3B4'
  ctx.font = '700 34px "JetBrains Mono", monospace'
  ctx.textAlign = 'center'
  ctx.fillText('CH 2027 · LIVE ARENA STAGE', canvas.width / 2, 126)

  ctx.fillStyle = '#F8F6F0'
  ctx.font = '900 92px "Noto Sans TC", "Space Grotesk", sans-serif'
  ctx.fillText('中華台北安可之夜', canvas.width / 2, 266)

  ctx.fillStyle = '#FFD37E'
  ctx.font = '700 40px "Space Grotesk", sans-serif'
  ctx.fillText('ENCORE CHINESE TAIPEI', canvas.width / 2, 356)

  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree()
  const desiredPos = useMemo(() => new Vector3(), [])
  const desiredLook = useMemo(() => new Vector3(), [])
  const transitionRef = useRef(0)

  useEffect(() => {
    transitionRef.current = 1
  }, [preset])

  useFrame((_, delta) => {
    if (transitionRef.current <= 0.005) return
    const cfg = CAMERA_TARGETS[preset]
    desiredPos.set(...cfg.pos)
    desiredLook.set(...cfg.look)
    const speed = Math.min(1, delta * 3.8)
    camera.position.lerp(desiredPos, speed)
    camera.lookAt(desiredLook)
    transitionRef.current = Math.max(0, transitionRef.current - delta * 0.65)
  })

  return null
}

function SweepingBeams({ beatStep }: { beatStep: number }) {
  const leftBeam = useRef<Group | null>(null)
  const rightBeam = useRef<Group | null>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (leftBeam.current) {
      leftBeam.current.rotation.z = -0.35 + Math.sin(t * 1.1) * 0.35
      leftBeam.current.rotation.x = 0.25 + Math.cos(t * 0.7) * 0.15
    }
    if (rightBeam.current) {
      rightBeam.current.rotation.z = 0.35 - Math.sin(t * 1.1 + 0.6) * 0.35
      rightBeam.current.rotation.x = 0.25 + Math.sin(t * 0.7) * 0.15
    }
  })

  const pulseOpacity = beatStep % 2 === 0 ? 0.18 : 0.11

  return (
    <group>
      <group ref={leftBeam} position={[-6.2, 8.8, -4.5]}>
        <mesh position={[0, -5.2, 0]}>
          <coneGeometry args={[2.5, 11, 20, 1, true]} />
          <meshBasicMaterial
            color="#1B76E3"
            transparent
            opacity={pulseOpacity}
            depthWrite={false}
            side={DoubleSide}
          />
        </mesh>
      </group>

      <group ref={rightBeam} position={[6.2, 8.8, -4.5]}>
        <mesh position={[0, -5.2, 0]}>
          <coneGeometry args={[2.5, 11, 20, 1, true]} />
          <meshBasicMaterial
            color="#D92B3A"
            transparent
            opacity={pulseOpacity}
            depthWrite={false}
            side={DoubleSide}
          />
        </mesh>
      </group>
    </group>
  )
}

export function ArenaStageScene({
  cameraPreset,
  troupeMode,
  slogans,
  beatStep,
  flagStuntActive,
}: ArenaStageSceneProps) {
  const ledTexture = useMemo(() => createMainLedTexture(), [])

  useEffect(() => {
    return () => ledTexture.dispose()
  }, [ledTexture])

  const ringEmissiveIntensity = beatStep % 2 === 0 ? 1.5 : 0.85

  return (
    <>
      <color attach="background" args={['#071122']} />
      <fog attach="fog" args={['#071122', 18, 46]} />

      <hemisphereLight args={['#a9c8ff', '#162847', 0.85]} />
      <ambientLight intensity={0.65} color="#dbe8ff" />
      <directionalLight position={[6, 12, 8]} intensity={1.55} color="#fff6e5" castShadow />
      <pointLight position={[-5, 6, 3]} intensity={24} color="#1B76E3" distance={22} />
      <pointLight position={[5, 6, 3]} intensity={24} color="#D92B3A" distance={22} />
      <pointLight position={[0, 5.2, 5]} intensity={20} color="#F5A623" distance={18} />

      <Stars radius={42} depth={26} count={1400} factor={3.2} saturation={0.2} fade speed={0.8} />

      {/* Arena Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[26, 48]} />
        <meshStandardMaterial color="#10203d" roughness={0.75} metalness={0.18} />
      </mesh>

      {/* Main Circular Stepped Stage */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.22, 0]} receiveShadow>
          <cylinderGeometry args={[5.4, 5.8, 0.44, 48]} />
          <meshStandardMaterial color="#1d3560" roughness={0.45} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.56, 0]} receiveShadow>
          <cylinderGeometry args={[4.4, 4.65, 0.3, 48]} />
          <meshStandardMaterial color="#182f57" roughness={0.32} metalness={0.35} />
        </mesh>

        {/* Glowing Stage Rim */}
        <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.42, 0.075, 12, 64]} />
          <meshStandardMaterial
            color="#F5A623"
            emissive="#F5A623"
            emissiveIntensity={ringEmissiveIntensity}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.42, 0.06, 12, 64]} />
          <meshStandardMaterial
            color="#3CE3B4"
            emissive="#3CE3B4"
            emissiveIntensity={1.1}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Main LED Backdrop Arch */}
      <group position={[0, 4.2, -5.2]}>
        <mesh>
          <boxGeometry args={[12.4, 6.2, 0.45]} />
          <meshStandardMaterial color="#121d33" roughness={0.5} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.25]}>
          <planeGeometry args={[11.6, 5.5]} />
          <meshStandardMaterial
            map={ledTexture}
            emissive="#ffffff"
            emissiveMap={ledTexture}
            emissiveIntensity={0.62}
            roughness={0.25}
          />
        </mesh>
        {/* Side Speaker Towers */}
        <mesh position={[-7.2, -0.7, 0.4]}>
          <boxGeometry args={[1.5, 7.6, 1.5]} />
          <meshStandardMaterial color="#14223b" roughness={0.6} />
        </mesh>
        <mesh position={[7.2, -0.7, 0.4]}>
          <boxGeometry args={[1.5, 7.6, 1.5]} />
          <meshStandardMaterial color="#14223b" roughness={0.6} />
        </mesh>
      </group>

      {/* Dome Arch Ribs */}
      {[-0.45, 0, 0.45].map((rotY) => (
        <mesh key={rotY} position={[0, 0.2, -0.6]} rotation={[0, rotY, 0]}>
          <torusGeometry args={[15.5, 0.14, 10, 48, Math.PI]} />
          <meshStandardMaterial color="#1d3661" metalness={0.4} roughness={0.5} />
        </mesh>
      ))}

      <SweepingBeams beatStep={beatStep} />
      <Performers troupeMode={troupeMode} />
      <CrowdWave flagStuntActive={flagStuntActive} />
      <FloatingBanners slogans={slogans} />

      <CameraRig preset={cameraPreset} />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={4.8}
        maxDistance={27}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI / 2 - 0.08}
        target={[0, 2, 0.8]}
      />
    </>
  )
}
