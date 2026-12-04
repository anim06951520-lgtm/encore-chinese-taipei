import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, type Group, SRGBColorSpace } from 'three'

interface FloatingBannersProps {
  slogans: string[]
}

const BANNER_THEMES = [
  { bg: '#0052B4', accent: '#F5A623', text: '#FFFFFF' },
  { bg: '#D92B3A', accent: '#F8F6F0', text: '#FFFFFF' },
  { bg: '#102242', accent: '#3CE3B4', text: '#F8F6F0' },
]

function createSloganTexture(label: string, themeIndex: number): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 192
  const ctx = canvas.getContext('2d')!
  const theme = BANNER_THEMES[themeIndex % BANNER_THEMES.length]

  ctx.fillStyle = theme.bg
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = theme.accent
  ctx.fillRect(0, 0, canvas.width, 16)
  ctx.fillRect(0, canvas.height - 16, canvas.width, 16)

  ctx.fillStyle = theme.text
  ctx.font = '900 54px "Noto Sans TC", "Space Grotesk", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 4, canvas.width - 64)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function FloatingBanners({ slogans }: FloatingBannersProps) {
  const orbitRef = useRef<Group | null>(null)

  const textures = useMemo(
    () => slogans.map((text, idx) => createSloganTexture(text, idx)),
    [slogans],
  )

  useEffect(() => {
    return () => {
      textures.forEach((tex) => tex.dispose())
    }
  }, [textures])

  useFrame(({ clock }) => {
    if (!orbitRef.current) return
    orbitRef.current.rotation.y = clock.getElapsedTime() * 0.14
  })

  const radius = 11.4

  return (
    <group ref={orbitRef} position={[0, 8.2, -0.5]}>
      {textures.map((texture, idx) => {
        const angle = (idx / textures.length) * Math.PI * 2
        const x = Math.sin(angle) * radius
        const z = Math.cos(angle) * radius
        const yOffset = Math.sin(idx * 1.7) * 0.45

        return (
          <group
            key={`${slogans[idx]}-${idx}`}
            position={[x, yOffset, z]}
            rotation={[0, angle, 0]}
          >
            {/* Outward-facing banner (reads left-to-right cleanly from outside/audience view) */}
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[4.2, 1.05]} />
              <meshStandardMaterial
                map={texture}
                emissive="#ffffff"
                emissiveMap={texture}
                emissiveIntensity={0.48}
                roughness={0.38}
              />
            </mesh>
            {/* Inward-facing banner (also reads left-to-right cleanly, never mirrored!) */}
            <mesh position={[0, 0, -0.02]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[4.2, 1.05]} />
              <meshStandardMaterial
                map={texture}
                emissive="#ffffff"
                emissiveMap={texture}
                emissiveIntensity={0.48}
                roughness={0.38}
              />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
