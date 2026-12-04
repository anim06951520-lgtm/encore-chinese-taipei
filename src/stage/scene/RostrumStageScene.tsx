import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { type CanvasTexture, CylinderGeometry, DoubleSide, type Group, type Mesh, Vector3 } from 'three'
import type { CameraPreset, TroupeMode } from '../../protocol/remoteProtocol'
import { CrowdWave } from './CrowdWave'
import { Performers } from './Performers'
import {
  createPlazaGroundTexture,
  createRocFlagTexture,
  createSeamlessDrapedFlagTexture,
  createSunYatSenPortraitTexture,
  createValanceBannerTexture,
  createWillPlaqueTexture,
} from './rostrumTextures'

interface RostrumStageSceneProps {
  cameraPreset: CameraPreset
  troupeMode: TroupeMode
}

const CAMERA_TARGETS: Record<CameraPreset, { pos: [number, number, number]; look: [number, number, number] }> = {
  wide: { pos: [0, 5.2, 15.2], look: [0, 3.4, -1.2] },
  close: { pos: [0.25, 3.8, 8.4], look: [0, 3.9, -2.6] },
  aerial: { pos: [10.5, 11.8, 15.6], look: [0, 2.4, -0.8] },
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
      { pos: [-15, 13.5, -19] as [number, number, number], scale: 1.4 },
      { pos: [-4, 15.2, -23] as [number, number, number], scale: 1.75 },
      { pos: [11, 13.8, -20] as [number, number, number], scale: 1.55 },
      { pos: [20, 12.0, -17] as [number, number, number], scale: 1.2 },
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

/**
 * Vintage PA horn speaker oriented with its wide bell mouth opening toward +Z (the crowd)
 * and tilted slightly downward toward the assembly plaza.
 */
function VintageHornSpeaker({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation={[0.24, rotationY, 0]}>
      {/* Mounting stem up to canopy */}
      <mesh position={[0, 0.24, -0.1]}>
        <cylinderGeometry args={[0.04, 0.04, 0.42, 8]} />
        <meshStandardMaterial color="#585D60" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Rear driver housing aligned along Z */}
      <mesh position={[0, 0, -0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.15, 0.28, 14]} />
        <meshStandardMaterial color="#7C8185" roughness={0.48} metalness={0.45} />
      </mesh>
      {/* Flared trumpet bell opening toward +Z (cone base is -Y, so -PI/2 around X points base to +Z) */}
      <mesh position={[0, 0, 0.14]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.34, 0.6, 18, 1, true]} />
        <meshStandardMaterial color="#E0DFD8" roughness={0.42} metalness={0.28} side={DoubleSide} />
      </mesh>
      {/* Center acoustic phase plug inside the bell */}
      <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.075, 0.26, 12]} />
        <meshStandardMaterial color="#676C70" roughness={0.5} metalness={0.4} />
      </mesh>
    </group>
  )
}

function PottedPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.18, 0.36, 12]} />
        <meshStandardMaterial color="#A8573B" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow>
        <dodecahedronGeometry args={[0.3, 0]} />
        <meshToonMaterial color="#2F6E3E" />
      </mesh>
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
 * Builds a single seamless 360-degree sculpted pleated silk drapery geometry
 * (gathered snugly near the top collar, flaring into soft natural fabric ripples below).
 */
function createSeamlessPleatedFlagGeometry(): CylinderGeometry {
  const geo = new CylinderGeometry(0.11, 0.34, 3.42, 48, 14, true)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const angle = Math.atan2(x, z)
    // t = 0 at top collar, t = 1 at bottom hem
    const t = (1.71 - y) / 3.42
    const ripple = 1 + Math.sin(angle * 6) * 0.14 * (0.25 + 0.75 * t)
    // Gently shift lower hem forward after rotation-y=PI (+z toward crowd)
    pos.setXYZ(i, x * ripple, y, z * ripple - t * 0.08)
  }
  geo.computeVertexNormals()
  return geo
}

/**
 * Ceremonial standing floor flagpole with ONE continuous seamless 360-degree pleated ROC flag
 * and neatly aligned vertical golden cord & tassel suspended from the pole collar.
 */
function StandingDrapedFlag({
  position,
  rotationY = 0,
  drapedTexture,
  flagGeometry,
}: {
  position: [number, number, number]
  rotationY?: number
  drapedTexture: CanvasTexture
  flagGeometry: CylinderGeometry
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Turned ceremonial floor base */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.34, 0.12, 16]} />
        <meshStandardMaterial color="#5A331C" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.2, 0.1, 14]} />
        <meshStandardMaterial color="#C8983C" metalness={0.6} roughness={0.32} />
      </mesh>

      {/* Polished flagpole */}
      <mesh position={[0, 2.42, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.044, 4.65, 12]} />
        <meshStandardMaterial color="#E6D2A2" metalness={0.35} roughness={0.38} />
      </mesh>

      {/* Golden spear finial */}
      <mesh position={[0, 4.78, 0]}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshStandardMaterial color="#E2B248" metalness={0.72} roughness={0.25} />
      </mesh>
      <mesh position={[0, 4.96, 0]}>
        <coneGeometry args={[0.068, 0.28, 10]} />
        <meshStandardMaterial color="#E8BE5A" metalness={0.75} roughness={0.24} />
      </mesh>

      {/* Golden collar ring tied tightly around the pole + straight vertical cord & aligned tassel */}
      <mesh position={[0, 4.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.062, 0.018, 8, 16]} />
        <meshStandardMaterial color="#E3B346" metalness={0.55} roughness={0.35} />
      </mesh>
      {/* Short horizontal cord loop out to front-right of collar */}
      <mesh position={[0.05, 4.62, 0.05]} rotation={[0, -Math.PI / 4, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.11, 6]} />
        <meshStandardMaterial color="#E3B346" roughness={0.4} />
      </mesh>
      {/* Straight vertical hanging cord (y = 4.62 -> 3.92) */}
      <mesh position={[0.09, 4.27, 0.09]}>
        <cylinderGeometry args={[0.012, 0.012, 0.7, 6]} />
        <meshStandardMaterial color="#E3B346" roughness={0.4} />
      </mesh>
      {/* Golden knot bead + vertically aligned tassel cone hanging directly beneath the cord tip */}
      <mesh position={[0.09, 3.92, 0.09]}>
        <sphereGeometry args={[0.026, 8, 8]} />
        <meshStandardMaterial color="#E8BD5A" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0.09, 3.83, 0.09]}>
        <coneGeometry args={[0.044, 0.16, 10]} />
        <meshStandardMaterial color="#E8BD5A" roughness={0.4} />
      </mesh>

      {/* Single seamless 360° pleated hanging flag cloth (rotation-y=PI faces u=0.5 front canton toward +Z) */}
      <mesh geometry={flagGeometry} position={[0, 2.9, 0.02]} rotation={[0, Math.PI, 0]} castShadow>
        <meshStandardMaterial map={drapedTexture} side={DoubleSide} roughness={0.66} />
      </mesh>
    </group>
  )
}

export function RostrumStageScene({ cameraPreset, troupeMode }: RostrumStageSceneProps) {
  const flagTexture = useMemo(() => createRocFlagTexture(960, 640), [])
  const drapedFlagTexture = useMemo(() => createSeamlessDrapedFlagTexture(), [])
  const pleatedFlagGeometry = useMemo(() => createSeamlessPleatedFlagGeometry(), [])
  const valanceBannerTexture = useMemo(() => createValanceBannerTexture('第五屆華仁尾牙'), [])
  const portraitTexture = useMemo(() => createSunYatSenPortraitTexture(), [])
  const willPlaqueTexture = useMemo(() => createWillPlaqueTexture(), [])
  const plazaTexture = useMemo(() => createPlazaGroundTexture(), [])
  const plazaFlagRef = useRef<Mesh | null>(null)

  useEffect(() => {
    return () => {
      flagTexture.dispose()
      drapedFlagTexture.dispose()
      pleatedFlagGeometry.dispose()
      valanceBannerTexture.dispose()
      portraitTexture.dispose()
      willPlaqueTexture.dispose()
      plazaTexture.dispose()
    }
  }, [
    flagTexture,
    drapedFlagTexture,
    pleatedFlagGeometry,
    valanceBannerTexture,
    portraitTexture,
    willPlaqueTexture,
    plazaTexture,
  ])

  useFrame(({ clock }) => {
    if (plazaFlagRef.current) {
      plazaFlagRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 2.4) * 0.16
    }
  })

  const curtainPleats = useMemo(
    () => Array.from({ length: 25 }, (_, idx) => -6.0 + idx * 0.5),
    [],
  )

  // Standing ceremonial draped flags lining left & right flanks outside the 6.6-wide giant flag
  const standingFlagPlacements: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [-5.3, 0.72, -1.72], rotY: 0.42 },
    { pos: [-4.6, 0.72, -2.14], rotY: 0.28 },
    { pos: [-3.9, 0.72, -2.48], rotY: 0.15 },
    { pos: [3.9, 0.72, -2.48], rotY: -0.15 },
    { pos: [4.6, 0.72, -2.14], rotY: -0.28 },
    { pos: [5.3, 0.72, -1.72], rotY: -0.42 },
  ]

  const plantPositions = [-5.2, -3.5, -1.8, 1.8, 3.5, 5.2]

  // Equal outer frame width for Portrait & Will Plaque (1.58) centered inside the 6.6 x 4.4 ROC flag
  const CENTER_FRAME_WIDTH = 1.58

  return (
    <>
      <color attach="background" args={['#BEE0FA']} />
      <fog attach="fog" args={['#D7ECFC', 28, 62]} />

      <hemisphereLight args={['#F5FAFF', '#C7BFA9', 1.12]} />
      <directionalLight
        position={[11, 19, 13]}
        intensity={1.75}
        color="#FFF9EB"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0006}
      />
      <directionalLight position={[-10, 9, 6]} intensity={0.48} color="#DCEEFF" />

      <DriftingClouds />

      {/* Bright Sunlit Assembly Plaza Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]} receiveShadow>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial map={plazaTexture} roughness={0.9} />
      </mesh>

      {/* Distant Civic / School Campus Low Wall & Trees */}
      <group position={[0, 0, -17]}>
        <mesh position={[0, 1.4, 0]}>
          <boxGeometry args={[52, 2.8, 0.6]} />
          <meshStandardMaterial color="#E5DFD2" roughness={0.92} />
        </mesh>
        <mesh position={[0, 2.86, 0]}>
          <boxGeometry args={[52, 0.18, 0.72]} />
          <meshStandardMaterial color="#A34438" roughness={0.85} />
        </mesh>
        {[-17, -12, -7.8, 7.8, 12, 17].map((xPos) => (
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

      {/* Tall Ceremonial Plaza Flagpole on the Far Left Flank */}
      <group position={[-10.4, 0, -2.8]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.78, 0.7, 16]} />
          <meshStandardMaterial color="#CFC9BC" roughness={0.85} />
        </mesh>
        <mesh position={[0, 5.5, 0]}>
          <cylinderGeometry args={[0.075, 0.11, 10.4, 12]} />
          <meshStandardMaterial color="#EAE8E0" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0, 10.78, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#D9A441" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh ref={plazaFlagRef} position={[1.38, 9.75, 0]}>
          <planeGeometry args={[2.6, 1.72]} />
          <meshStandardMaterial map={flagTexture} side={DoubleSide} roughness={0.55} />
        </mesh>
      </group>

      {/* ==================== CLASSIC PRE-1987 ROSTRUM STRUCTURE ==================== */}
      <group position={[0, 0, -0.4]}>
        {/* Lower Washed-Concrete Base (y = 0.00 -> 0.62, strictly below the top cream deck so zero Z-fighting) */}
        <mesh position={[0, 0.31, 0]} receiveShadow castShadow>
          <boxGeometry args={[13.2, 0.62, 6.8]} />
          <meshStandardMaterial color="#CFC9BC" roughness={0.86} />
        </mesh>
        {/* Upper Cream Concrete Stage Deck (y = 0.62 -> 0.72, width 13.4 => edges at x = ±6.7) */}
        <mesh position={[0, 0.67, 0]} receiveShadow castShadow>
          <boxGeometry args={[13.4, 0.1, 6.96]} />
          <meshStandardMaterial color="#F2EEE6" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.38, 3.42]}>
          <boxGeometry args={[12.8, 0.14, 0.04]} />
          <meshStandardMaterial color="#8E1C22" roughness={0.7} />
        </mesh>

        {/* Front Row of Traditional Potted Plants & Red Flowers */}
        {plantPositions.map((xPos) => (
          <PottedPlant key={xPos} position={[xPos, 0, 3.72]} />
        ))}

        {/* Symmetrical Left & Right Concrete Staircases: flush at x = ±6.70 with y = 0.72 deck, descending outward */}
        {[-1, 1].map((side) => (
          <group key={side} position={[0, 0, 0.4]}>
            {[0, 1, 2, 3].map((step) => {
              const stepHeight = (step + 1) * 0.18
              const centerX = side * (6.7 + (3 - step) * 0.38 + 0.19)
              return (
                <mesh
                  key={step}
                  position={[centerX, stepHeight / 2, 0]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[0.38, stepHeight, 2.2]} />
                  <meshStandardMaterial color="#CBC5B8" roughness={0.88} />
                </mesh>
              )
            })}

            {/* Matching Dark-Green Painted Metal Handrails (front & back of stairs) */}
            {[-1.04, 1.04].map((zOffset) => (
              <group key={zOffset} position={[0, 0, zOffset]}>
                <mesh position={[side * 6.82, 1.1, 0]}>
                  <cylinderGeometry args={[0.028, 0.028, 0.76, 8]} />
                  <meshStandardMaterial color="#27543E" roughness={0.5} />
                </mesh>
                <mesh position={[side * 8.12, 0.56, 0]}>
                  <cylinderGeometry args={[0.028, 0.028, 0.76, 8]} />
                  <meshStandardMaterial color="#27543E" roughness={0.5} />
                </mesh>
                <mesh
                  position={[side * 7.47, 1.21, 0]}
                  rotation={[0, 0, side * -Math.atan2(0.54, 1.3)]}
                >
                  <boxGeometry args={[1.44, 0.055, 0.055]} />
                  <meshStandardMaterial color="#27543E" roughness={0.5} />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* Back Concrete Wall Behind the Crimson Curtain */}
        <mesh position={[0, 4.15, -3.45]} castShadow receiveShadow>
          <boxGeometry args={[13.4, 7.0, 0.45]} />
          <meshStandardMaterial color="#DFDAD0" roughness={0.86} />
        </mesh>

        {/* Left & Right Architectural Pillars */}
        {[-6.45, 6.45].map((xPos) => (
          <group key={xPos} position={[xPos, 4.1, -2.65]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.84, 6.9, 1.3]} />
              <meshStandardMaterial color="#ECE7DC" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0, 0.66]}>
              <boxGeometry args={[0.24, 6.3, 0.04]} />
              <meshStandardMaterial color="#9E2B25" roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Broad Cantilevered Concrete Canopy Roof */}
        <group position={[0, 7.72, -0.55]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[15.4, 0.54, 7.8]} />
            <meshStandardMaterial color="#EAE5DA" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.16, 3.92]}>
            <boxGeometry args={[15.45, 0.14, 0.08]} />
            <meshStandardMaterial color="#8E1C22" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.14, 3.92]}>
            <boxGeometry args={[15.45, 0.1, 0.08]} />
            <meshStandardMaterial color="#B99249" roughness={0.65} />
          </mesh>
          {/* Side Vintage PA Horn Speakers pointing toward the crowd (+Z, angled slightly inward) */}
          <VintageHornSpeaker position={[-6.9, -0.62, 3.45]} rotationY={0.22} />
          <VintageHornSpeaker position={[6.9, -0.62, 3.45]} rotationY={-0.22} />
        </group>

        {/* ==================== TOP CEREMONIAL VALANCE BANNER (右至左): 第五屆華仁尾牙 ==================== */}
        <group position={[0, 6.82, 2.75]}>
          <mesh castShadow>
            <boxGeometry args={[12.8, 1.32, 0.08]} />
            <meshStandardMaterial color="#650B13" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[12.6, 1.28]} />
            <meshStandardMaterial map={valanceBannerTexture} roughness={0.75} />
          </mesh>
        </group>

        {/* Classic Mahogany Wooden Lectern Offset on Stage Right */}
        <group position={[4.5, 0.72, 2.05]} rotation={[0, -0.32, 0]}>
          <mesh position={[0, 0.56, 0]} castShadow>
            <boxGeometry args={[0.92, 1.12, 0.62]} />
            <meshStandardMaterial color="#592E1B" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.68, 0.32]}>
            <boxGeometry args={[0.68, 0.62, 0.03]} />
            <meshStandardMaterial color="#8A141C" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.4, 0.33]}>
            <boxGeometry args={[0.68, 0.05, 0.03]} />
            <meshStandardMaterial color="#D9A441" roughness={0.45} />
          </mesh>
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

        {/* ==================== LAYERED BACKDROP: CURTAIN -> 3:2 GIANT FLAG -> EQUAL-WIDTH PORTRAIT & WILL ==================== */}
        <group position={[0, 0, -3.12]}>
          {/* Solid deep crimson velvet backing */}
          <mesh position={[0, 4.1, -0.06]}>
            <planeGeometry args={[12.4, 6.76]} />
            <meshStandardMaterial color="#590B12" roughness={0.94} />
          </mesh>

          {/* Vertical gathered crimson velvet pleats */}
          {curtainPleats.map((xPos, idx) => (
            <mesh key={xPos} position={[xPos, 4.1, 0]} receiveShadow>
              <cylinderGeometry args={[0.22, 0.25, 6.76, 12, 1, false, -Math.PI / 2, Math.PI]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#78111A' : '#650D15'}
                roughness={0.9}
              />
            </mesh>
          ))}

          {/* LAYER 1: Official 3:2 Giant ROC National Flag (6.6 x 4.4) Centered in Front of Curtain */}
          <group position={[0, 4.35, 0.26]}>
            <mesh position={[0, 2.24, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.032, 0.032, 6.85, 10]} />
              <meshStandardMaterial color="#D9A441" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.02]} receiveShadow>
              <planeGeometry args={[6.6, 4.4]} />
              <meshStandardMaterial map={flagTexture} roughness={0.64} />
            </mesh>
          </group>

          {/* LAYER 2: Framed Sun Yat-sen Portrait (width = 1.58, height = 1.98) */}
          <group position={[0, 5.1, 0.42]}>
            <mesh castShadow>
              <boxGeometry args={[CENTER_FRAME_WIDTH, 1.98, 0.1]} />
              <meshStandardMaterial color="#3B2112" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[CENTER_FRAME_WIDTH - 0.14, 1.84, 0.04]} />
              <meshStandardMaterial color="#D6A442" metalness={0.55} roughness={0.36} />
            </mesh>
            <mesh position={[0, 0, 0.072]}>
              <planeGeometry args={[CENTER_FRAME_WIDTH - 0.26, 1.7]} />
              <meshStandardMaterial map={portraitTexture} roughness={0.5} />
            </mesh>
          </group>

          {/* LAYER 3: Symbolic Sun Yat-sen's Will Plaque (EXACT SAME WIDTH = 1.58, height = 1.12) Directly Below Portrait */}
          <group position={[0, 3.45, 0.42]}>
            <mesh castShadow>
              <boxGeometry args={[CENTER_FRAME_WIDTH, 1.12, 0.1]} />
              <meshStandardMaterial color="#3B2112" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[CENTER_FRAME_WIDTH - 0.14, 0.98, 0.04]} />
              <meshStandardMaterial color="#D6A442" metalness={0.55} roughness={0.36} />
            </mesh>
            <mesh position={[0, 0, 0.072]}>
              <planeGeometry args={[CENTER_FRAME_WIDTH - 0.24, 0.88]} />
              <meshStandardMaterial map={willPlaqueTexture} roughness={0.6} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Standing Ceremonial Draped ROC Flags Flanking Both Sides (seamless 360° drape, 1 white sun) */}
      {standingFlagPlacements.map((item, idx) => (
        <StandingDrapedFlag
          key={idx}
          position={item.pos}
          rotationY={item.rotY}
          drapedTexture={drapedFlagTexture}
          flagGeometry={pleatedFlagGeometry}
        />
      ))}

      {/* Dancing Performers on the Rostrum & Crowd Waving ROC Flags */}
      <Performers troupeMode={troupeMode} sceneTheme="rostrum" />
      <CrowdWave sceneTheme="rostrum" />

      <RostrumCameraRig preset={cameraPreset} />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={5.2}
        maxDistance={26}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI / 2 - 0.06}
        target={[0, 3.2, -1.0]}
      />
    </>
  )
}
