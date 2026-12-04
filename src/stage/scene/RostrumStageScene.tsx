import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, type Group, type Mesh, Vector3 } from 'three'
import type { CameraPreset, TroupeMode } from '../../protocol/remoteProtocol'
import { CrowdWave } from './CrowdWave'
import { Performers } from './Performers'
import {
  createPlazaGroundTexture,
  createRocFlagTexture,
  createSunYatSenPortraitTexture,
  createWillPlaqueTexture,
} from './rostrumTextures'

interface RostrumStageSceneProps {
  cameraPreset: CameraPreset
  troupeMode: TroupeMode
}

const CAMERA_TARGETS: Record<CameraPreset, { pos: [number, number, number]; look: [number, number, number] }> = {
  wide: { pos: [0, 4.9, 13.8], look: [0, 2.7, -1.0] },
  close: { pos: [0.3, 3.1, 6.8], look: [0, 2.8, -2.0] },
  aerial: { pos: [9.5, 11.2, 14.5], look: [0, 1.8, -0.5] },
}

function RostrumCameraRig({ preset }: { preset: CameraPreset }) {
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

function DriftingClouds() {
  const groupRef = useRef<Group | null>(null)
  const clouds = useMemo(
    () => [
      { pos: [-14, 12.5, -18] as [number, number, number], scale: 1.4 },
      { pos: [-4, 14.2, -22] as [number, number, number], scale: 1.75 },
      { pos: [11, 13.0, -19] as [number, number, number], scale: 1.55 },
      { pos: [19, 11.2, -16] as [number, number, number], scale: 1.2 },
    ],
    [],
  )

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    groupRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.06) * 2.4
  })

  return (
    <group ref={groupRef}>
      {clouds.map((cloud, idx) => (
        <group key={idx} position={cloud.pos} scale={cloud.scale}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[1.5, 14, 12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
          </mesh>
          <mesh position={[-1.3, -0.25, 0.2]}>
            <sphereGeometry args={[1.1, 12, 10]} />
            <meshStandardMaterial color="#F7FBFF" roughness={0.95} />
          </mesh>
          <mesh position={[1.35, -0.2, 0.1]}>
            <sphereGeometry args={[1.18, 12, 10]} />
            <meshStandardMaterial color="#F7FBFF" roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function VintageHornSpeaker({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation={[0.18, rotationY, 0]}>
      <mesh position={[0, 0, -0.18]}>
        <cylinderGeometry args={[0.11, 0.14, 0.26, 12]} />
        <meshStandardMaterial color="#8A8E8C" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.32, 0.56, 16, 1, true]} />
        <meshStandardMaterial color="#D6D5CE" roughness={0.45} metalness={0.3} side={DoubleSide} />
      </mesh>
    </group>
  )
}

function PottedPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Terracotta pot */}
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.18, 0.36, 12]} />
        <meshStandardMaterial color="#A8573B" roughness={0.85} />
      </mesh>
      {/* Green foliage */}
      <mesh position={[0, 0.48, 0]} castShadow>
        <dodecahedronGeometry args={[0.3, 0]} />
        <meshToonMaterial color="#2F6E3E" />
      </mesh>
      {/* Red festive blossoms */}
      <mesh position={[-0.1, 0.64, 0.12]}>
        <sphereGeometry args={[0.075, 8, 8]} />
        <meshToonMaterial color="#D62828" />
      </mesh>
      <mesh position={[0.11, 0.62, 0.08]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshToonMaterial color="#E03E3E" />
      </mesh>
    </group>
  )
}

/**
 * Classic pre-1987 Taiwan public assembly rostrum (解嚴前台灣公共集會司令台):
 * Bright sunlit plaza, washed-concrete canopy & symmetrical staircases,
 * deep crimson pleated velvet curtain displaying the ROC National Flag,
 * framed portrait of Dr. Sun Yat-sen, and symbolic ink-block Sun Yat-sen's Will plaque.
 */
export function RostrumStageScene({ cameraPreset, troupeMode }: RostrumStageSceneProps) {
  const flagTexture = useMemo(() => createRocFlagTexture(768, 512), [])
  const portraitTexture = useMemo(() => createSunYatSenPortraitTexture(), [])
  const willPlaqueTexture = useMemo(() => createWillPlaqueTexture(), [])
  const plazaTexture = useMemo(() => createPlazaGroundTexture(), [])
  const plazaFlagRef = useRef<Mesh | null>(null)

  useEffect(() => {
    return () => {
      flagTexture.dispose()
      portraitTexture.dispose()
      willPlaqueTexture.dispose()
      plazaTexture.dispose()
    }
  }, [flagTexture, portraitTexture, willPlaqueTexture, plazaTexture])

  useFrame(({ clock }) => {
    if (plazaFlagRef.current) {
      plazaFlagRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 2.4) * 0.16
    }
  })

  // 23 vertical pleats across the back curtain (-5.5 to +5.5)
  const curtainPleats = useMemo(
    () => Array.from({ length: 23 }, (_, idx) => -5.5 + idx * 0.5),
    [],
  )

  const plantPositions = [-4.8, -3.2, -1.6, 1.6, 3.2, 4.8]

  return (
    <>
      {/* Bright sunny Taiwan daytime sky */}
      <color attach="background" args={['#BEE0FA']} />
      <fog attach="fog" args={['#D7ECFC', 26, 58]} />

      <hemisphereLight args={['#F5FAFF', '#C7BFA9', 1.1]} />
      <directionalLight
        position={[11, 18, 12]}
        intensity={1.75}
        color="#FFF9EB"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-10, 9, 6]} intensity={0.45} color="#DCEEFF" />

      <DriftingClouds />

      {/* Bright Sunlit Assembly Plaza Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[38, 48]} />
        <meshStandardMaterial map={plazaTexture} roughness={0.9} />
      </mesh>

      {/* Distant Civic / School Campus Low Wall & Trees (framing the bright daytime background) */}
      <group position={[0, 0, -16]}>
        <mesh position={[0, 1.4, 0]}>
          <boxGeometry args={[48, 2.8, 0.6]} />
          <meshStandardMaterial color="#E5DFD2" roughness={0.92} />
        </mesh>
        <mesh position={[0, 2.86, 0]}>
          <boxGeometry args={[48, 0.18, 0.72]} />
          <meshStandardMaterial color="#A34438" roughness={0.85} />
        </mesh>
        {[-16, -11.5, -7.2, 7.2, 11.5, 16].map((xPos) => (
          <group key={xPos} position={[xPos, 0, -1.6]}>
            <mesh position={[0, 2.2, 0]}>
              <cylinderGeometry args={[0.24, 0.34, 4.4, 8]} />
              <meshStandardMaterial color="#6B513E" roughness={0.9} />
            </mesh>
            <mesh position={[0, 5.2, 0]}>
              <dodecahedronGeometry args={[2.1, 1]} />
              <meshToonMaterial color="#487A4E" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Tall Ceremonial Plaza Flagpole on the Left Flank */}
      <group position={[-9.2, 0, -2.6]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.78, 0.7, 16]} />
          <meshStandardMaterial color="#CFC9BC" roughness={0.85} />
        </mesh>
        <mesh position={[0, 5.2, 0]}>
          <cylinderGeometry args={[0.075, 0.11, 9.8, 12]} />
          <meshStandardMaterial color="#EAE8E0" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0, 10.18, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#D9A441" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh ref={plazaFlagRef} position={[1.38, 9.15, 0]}>
          <planeGeometry args={[2.6, 1.72]} />
          <meshStandardMaterial map={flagTexture} side={DoubleSide} roughness={0.55} />
        </mesh>
      </group>

      {/* ==================== CLASSIC PRE-1987 ROSTRUM STRUCTURE ==================== */}
      <group position={[0, 0, -0.4]}>
        {/* Main Elevated Washed-Concrete Platform (Top sits exactly at y = 0.72) */}
        <mesh position={[0, 0.36, 0]} receiveShadow castShadow>
          <boxGeometry args={[12.2, 0.72, 6.6]} />
          <meshStandardMaterial color="#CFC9BC" roughness={0.86} />
        </mesh>
        {/* Cream Painted Upper Deck Trim */}
        <mesh position={[0, 0.67, 0]} receiveShadow>
          <boxGeometry args={[12.4, 0.1, 6.76]} />
          <meshStandardMaterial color="#F2EEE6" roughness={0.78} />
        </mesh>
        {/* Iconic Deep Red Decorative Apron Stripe on Front Fascia */}
        <mesh position={[0, 0.42, 3.31]}>
          <boxGeometry args={[11.8, 0.14, 0.04]} />
          <meshStandardMaterial color="#8E1C22" roughness={0.7} />
        </mesh>

        {/* Front Row of Traditional Potted Plants & Red Flowers */}
        {plantPositions.map((xPos) => (
          <PottedPlant key={xPos} position={[xPos, 0, 3.62]} />
        ))}

        {/* Symmetrical Left & Right Concrete Staircases + Dark Green Railings */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 6.95, 0, 0.3]}>
            {[0, 1, 2, 3].map((step) => (
              <mesh
                key={step}
                position={[-side * (0.45 - step * 0.34), 0.1 + step * 0.16, 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.38, 0.2 + step * 0.32, 2.2]} />
                <meshStandardMaterial color="#CBC5B8" roughness={0.88} />
              </mesh>
            ))}
            {/* Classic Dark-Green Painted Metal Handrails */}
            <mesh position={[0, 0.86, 1.04]} rotation={[0, 0, side * -0.42]}>
              <cylinderGeometry args={[0.032, 0.032, 1.75, 8]} />
              <meshStandardMaterial color="#27543E" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.86, -1.04]} rotation={[0, 0, side * -0.42]}>
              <cylinderGeometry args={[0.032, 0.032, 1.75, 8]} />
              <meshStandardMaterial color="#27543E" roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Back Concrete Wall Behind the Crimson Curtain */}
        <mesh position={[0, 3.6, -3.28]} castShadow receiveShadow>
          <boxGeometry args={[12.4, 5.9, 0.45]} />
          <meshStandardMaterial color="#DFDAD0" roughness={0.86} />
        </mesh>

        {/* Left & Right Architectural Pillars with Terracotta Mosaic Accent Stripes */}
        {[-5.95, 5.95].map((xPos) => (
          <group key={xPos} position={[xPos, 3.55, -2.55]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.82, 5.8, 1.25]} />
              <meshStandardMaterial color="#ECE7DC" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0, 0.64]}>
              <boxGeometry args={[0.24, 5.3, 0.04]} />
              <meshStandardMaterial color="#9E2B25" roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Broad Cantilevered Concrete Canopy Roof (經典水平挑高司令台遮雨棚) */}
        <group position={[0, 6.65, -0.55]}>
          {/* Main roof slab */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[14.4, 0.52, 7.6]} />
            <meshStandardMaterial color="#EAE5DA" roughness={0.82} />
          </mesh>
          {/* Classic stepped roof fascia border */}
          <mesh position={[0, 0.16, 3.82]}>
            <boxGeometry args={[14.45, 0.14, 0.08]} />
            <meshStandardMaterial color="#8E1C22" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.14, 3.82]}>
            <boxGeometry args={[14.45, 0.1, 0.08]} />
            <meshStandardMaterial color="#B99249" roughness={0.65} />
          </mesh>
          {/* Side Vintage PA Horn Speakers */}
          <VintageHornSpeaker position={[-6.4, -0.55, 3.1]} rotationY={-0.35} />
          <VintageHornSpeaker position={[6.4, -0.55, 3.1]} rotationY={0.35} />
        </group>

        {/* Classic Mahogany Wooden Lectern (木製講台) Offset on Stage Right */}
        <group position={[4.1, 0.72, 1.95]} rotation={[0, -0.28, 0]}>
          <mesh position={[0, 0.56, 0]} castShadow>
            <boxGeometry args={[0.92, 1.12, 0.62]} />
            <meshStandardMaterial color="#592E1B" roughness={0.72} />
          </mesh>
          {/* Red velvet lectern drape & gold trim */}
          <mesh position={[0, 0.68, 0.32]}>
            <boxGeometry args={[0.68, 0.62, 0.03]} />
            <meshStandardMaterial color="#8A141C" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.4, 0.33]}>
            <boxGeometry args={[0.68, 0.05, 0.03]} />
            <meshStandardMaterial color="#D9A441" roughness={0.45} />
          </mesh>
          {/* Slanted desktop & vintage microphone */}
          <mesh position={[0, 1.16, 0.02]} rotation={[0.16, 0, 0]} castShadow>
            <boxGeometry args={[1.04, 0.08, 0.74]} />
            <meshStandardMaterial color="#4A2414" roughness={0.68} />
          </mesh>
          <mesh position={[0.14, 1.36, 0.06]} rotation={[0.25, 0, -0.1]}>
            <cylinderGeometry args={[0.015, 0.015, 0.36, 8]} />
            <meshStandardMaterial color="#26282B" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0.12, 1.54, 0.12]}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color="#8F9499" metalness={0.6} roughness={0.35} />
          </mesh>
        </group>

        {/* ==================== DEEP CRIMSON PLEATED VELVET CURTAIN ==================== */}
        <group position={[0, 0, -2.96]}>
          {/* Solid deep crimson velvet backing */}
          <mesh position={[0, 3.55, -0.06]}>
            <planeGeometry args={[11.2, 5.66]} />
            <meshStandardMaterial color="#590B12" roughness={0.94} />
          </mesh>

          {/* Vertical gathered velvet pleats */}
          {curtainPleats.map((xPos, idx) => (
            <mesh key={xPos} position={[xPos, 3.55, 0]} receiveShadow>
              <cylinderGeometry args={[0.22, 0.25, 5.66, 12, 1, false, -Math.PI / 2, Math.PI]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#78111A' : '#650D15'}
                roughness={0.9}
              />
            </mesh>
          ))}

          {/* Top Valance Pelmet & Gold Tassel Trim (上方深紅垂幔與金色流蘇邊) */}
          <mesh position={[0, 6.18, 0.24]}>
            <boxGeometry args={[11.4, 0.42, 0.22]} />
            <meshStandardMaterial color="#610B13" roughness={0.88} />
          </mesh>
          <mesh position={[0, 5.95, 0.35]}>
            <boxGeometry args={[11.4, 0.075, 0.06]} />
            <meshStandardMaterial color="#D9A441" metalness={0.45} roughness={0.4} />
          </mesh>

          {/* ---------- 1. LEFT: ROC NATIONAL FLAG (國旗) ---------- */}
          <group position={[-3.25, 4.18, 0.28]}>
            {/* Brass hanging bar & finials */}
            <mesh position={[0, 0.96, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.032, 0.032, 2.75, 10]} />
              <meshStandardMaterial color="#D9A441" metalness={0.65} roughness={0.32} />
            </mesh>
            <mesh position={[-1.4, 0.96, 0]}>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshStandardMaterial color="#E5B958" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[1.4, 0.96, 0]}>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshStandardMaterial color="#E5B958" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Flag cloth */}
            <mesh position={[0, 0.05, 0.02]}>
              <planeGeometry args={[2.55, 1.7]} />
              <meshStandardMaterial map={flagTexture} roughness={0.62} />
            </mesh>
          </group>

          {/* ---------- 2. CENTER: FRAMED SUN YAT-SEN PORTRAIT (國父像) ---------- */}
          <group position={[0, 4.24, 0.28]}>
            {/* Crossed mini ceremonial flags crowning the portrait */}
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.48, 1.24, -0.02]} rotation={[0, 0, side * -0.45]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 1.1, 8]} />
                  <meshStandardMaterial color="#D9A441" metalness={0.6} roughness={0.35} />
                </mesh>
                <mesh position={[side * 0.34, 0.28, 0.02]}>
                  <planeGeometry args={[0.64, 0.42]} />
                  <meshStandardMaterial map={flagTexture} side={DoubleSide} roughness={0.6} />
                </mesh>
              </group>
            ))}

            {/* Dark Mahogany Outer Frame */}
            <mesh position={[0, 0, 0]} castShadow>
              <boxGeometry args={[1.76, 2.18, 0.1]} />
              <meshStandardMaterial color="#3B2112" roughness={0.62} />
            </mesh>
            {/* Inner Gold Fillet */}
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[1.56, 1.98, 0.04]} />
              <meshStandardMaterial color="#D6A442" metalness={0.55} roughness={0.36} />
            </mesh>
            {/* Archival Stylized Portrait */}
            <mesh position={[0, 0, 0.072]}>
              <planeGeometry args={[1.44, 1.84]} />
              <meshStandardMaterial map={portraitTexture} roughness={0.5} />
            </mesh>
          </group>

          {/* ---------- 3. RIGHT: SYMBOLIC SUN YAT-SEN'S WILL PLAQUE (國父遺囑示意：黑色方塊點點) ---------- */}
          <group position={[3.25, 4.18, 0.28]}>
            {/* Matching Dark Mahogany Frame */}
            <mesh position={[0, 0.05, 0]} castShadow>
              <boxGeometry args={[2.72, 1.88, 0.1]} />
              <meshStandardMaterial color="#3B2112" roughness={0.62} />
            </mesh>
            {/* Inner Gold Trim */}
            <mesh position={[0, 0.05, 0.045]}>
              <boxGeometry args={[2.56, 1.72, 0.04]} />
              <meshStandardMaterial color="#D6A442" metalness={0.55} roughness={0.36} />
            </mesh>
            {/* Parchment Plaque with Vertical Ink-Block Dots */}
            <mesh position={[0, 0.05, 0.072]}>
              <planeGeometry args={[2.46, 1.62]} />
              <meshStandardMaterial map={willPlaqueTexture} roughness={0.6} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Dancing Performers on the Rostrum & Crowd Waving ROC Flags */}
      <Performers troupeMode={troupeMode} sceneTheme="rostrum" />
      <CrowdWave sceneTheme="rostrum" />

      <RostrumCameraRig preset={cameraPreset} />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={4.8}
        maxDistance={24}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI / 2 - 0.06}
        target={[0, 2.4, -0.8]}
      />
    </>
  )
}
