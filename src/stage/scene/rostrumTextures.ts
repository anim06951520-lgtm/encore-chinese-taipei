import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

/**
 * Generates a crisp ROC National Flag (青天白日滿地紅) texture with the 12-ray white sun.
 * Used both on the crimson rostrum backdrop and on the crowd's handheld flags.
 */
export function createRocFlagTexture(width = 768, height = 512): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  // Crimson field
  ctx.fillStyle = '#D62018'
  ctx.fillRect(0, 0, width, height)

  // Upper-left navy blue canton (1/4 area: half width, half height)
  const cantonW = width / 2
  const cantonH = height / 2
  ctx.fillStyle = '#00008B'
  ctx.fillRect(0, 0, cantonW, cantonH)

  // 12-pointed white sun centered in the canton
  const cx = cantonW / 2
  const cy = cantonH / 2
  const outerR = cantonH * 0.375
  const innerR = outerR * 0.52

  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI) / 12 - Math.PI / 2
    const r = i % 2 === 0 ? outerR : innerR
    const x = cx + Math.cos(angle) * r
    const y = cy + Math.sin(angle) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fill()

  // Blue ring around sun center disk
  ctx.beginPath()
  ctx.arc(cx, cy, outerR * 0.56, 0, Math.PI * 2)
  ctx.fillStyle = '#00008B'
  ctx.fill()

  // White inner sun disk
  ctx.beginPath()
  ctx.arc(cx, cy, outerR * 0.48, 0, Math.PI * 2)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()

  // Subtle fabric fold shading
  const sheen = ctx.createLinearGradient(0, 0, width, height * 0.3)
  sheen.addColorStop(0, 'rgba(255,255,255,0.08)')
  sheen.addColorStop(0.5, 'rgba(0,0,0,0.05)')
  sheen.addColorStop(1, 'rgba(255,255,255,0.06)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, width, height)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * Generates a dignified vintage archival monochrome/sepia portrait illustration
 * representing the framed portrait of Dr. Sun Yat-sen (國父遺像) on historic civic rostrums.
 */
export function createSunYatSenPortraitTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 640
  const ctx = canvas.getContext('2d')!

  // Archival parchment / warm silver-gelatin photo background
  const bg = ctx.createRadialGradient(256, 250, 40, 256, 300, 340)
  bg.addColorStop(0, '#EBE3D2')
  bg.addColorStop(0.65, '#CFC5B1')
  bg.addColorStop(1, '#9E9480')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 512, 640)

  // Inner classic mount border
  ctx.strokeStyle = '#7A7060'
  ctx.lineWidth = 6
  ctx.strokeRect(20, 20, 472, 600)

  // Zhongshan suit (中山裝) shoulders & high stand collar
  ctx.fillStyle = '#2B2926'
  ctx.beginPath()
  ctx.moveTo(64, 620)
  ctx.quadraticCurveTo(96, 468, 198, 434)
  ctx.lineTo(314, 434)
  ctx.quadraticCurveTo(416, 468, 448, 620)
  ctx.closePath()
  ctx.fill()

  // High collar & front placket seam
  ctx.fillStyle = '#3A3733'
  ctx.beginPath()
  ctx.roundRect(198, 392, 116, 60, 14)
  ctx.fill()

  // White inner collar glimpse
  ctx.fillStyle = '#E6DEC8'
  ctx.fillRect(222, 386, 68, 16)

  // Placket & classic brass/dark buttons
  ctx.strokeStyle = '#191715'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(256, 446)
  ctx.lineTo(256, 620)
  ctx.stroke()

  ctx.fillStyle = '#4B4742'
  ;[474, 526, 578].forEach((y) => {
    ctx.beginPath()
    ctx.arc(256, y, 7, 0, Math.PI * 2)
    ctx.fill()
  })

  // Neck
  ctx.fillStyle = '#BFA98E'
  ctx.fillRect(222, 336, 68, 56)

  // Ears
  ctx.fillStyle = '#C7B298'
  ctx.beginPath()
  ctx.ellipse(166, 260, 16, 30, 0, 0, Math.PI * 2)
  ctx.ellipse(346, 260, 16, 30, 0, 0, Math.PI * 2)
  ctx.fill()

  // Head / Face oval with gentle studio lighting
  const faceGrad = ctx.createRadialGradient(242, 232, 18, 256, 256, 118)
  faceGrad.addColorStop(0, '#E8DCC6')
  faceGrad.addColorStop(0.7, '#CAB89F')
  faceGrad.addColorStop(1, '#A6947C')
  ctx.fillStyle = faceGrad
  ctx.beginPath()
  ctx.ellipse(256, 252, 88, 112, 0, 0, Math.PI * 2)
  ctx.fill()

  // Neatly combed back archival hair
  ctx.fillStyle = '#2E2C29'
  ctx.beginPath()
  ctx.ellipse(256, 174, 92, 58, 0, Math.PI, Math.PI * 2)
  ctx.fill()
  // Side temples
  ctx.beginPath()
  ctx.ellipse(172, 206, 16, 42, 0.12, 0, Math.PI * 2)
  ctx.ellipse(340, 206, 16, 42, -0.12, 0, Math.PI * 2)
  ctx.fill()
  // Soft silver-gray highlight strokes on hair
  ctx.strokeStyle = 'rgba(225, 218, 205, 0.35)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(256, 178, 72, Math.PI * 1.15, Math.PI * 1.85)
  ctx.stroke()

  // Dignified eyebrows
  ctx.strokeStyle = '#2A2724'
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(198, 230)
  ctx.quadraticCurveTo(218, 222, 238, 229)
  ctx.moveTo(274, 229)
  ctx.quadraticCurveTo(294, 222, 314, 230)
  ctx.stroke()

  // Calm eyes
  ctx.fillStyle = '#262320'
  ctx.beginPath()
  ctx.ellipse(218, 248, 11, 7, 0, 0, Math.PI * 2)
  ctx.ellipse(294, 248, 11, 7, 0, 0, Math.PI * 2)
  ctx.fill()

  // Nose bridge & shadow
  ctx.strokeStyle = '#8F7E68'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(256, 246)
  ctx.lineTo(252, 286)
  ctx.quadraticCurveTo(256, 294, 266, 286)
  ctx.stroke()

  // Characteristic neat mustache
  ctx.fillStyle = '#2C2926'
  ctx.beginPath()
  ctx.moveTo(256, 299)
  ctx.quadraticCurveTo(232, 296, 214, 312)
  ctx.quadraticCurveTo(236, 316, 256, 309)
  ctx.quadraticCurveTo(276, 316, 298, 312)
  ctx.quadraticCurveTo(280, 296, 256, 299)
  ctx.closePath()
  ctx.fill()

  // Mouth line under mustache
  ctx.strokeStyle = '#6D5C4B'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(236, 326)
  ctx.quadraticCurveTo(256, 330, 276, 326)
  ctx.stroke()

  // Subtle vintage vignette overlay
  const vig = ctx.createRadialGradient(256, 290, 140, 256, 320, 380)
  vig.addColorStop(0, 'rgba(0,0,0,0)')
  vig.addColorStop(1, 'rgba(35,28,20,0.28)')
  ctx.fillStyle = vig
  ctx.fillRect(0, 0, 512, 640)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * Generates the symbolic Sun Yat-sen's Will plaque (國父遺囑示意框):
 * Uses neat vertical columns of dark ink square blocks / dots (no literal text)
 * arranged right-to-left on warm cream parchment, complete with a vermilion seal mark.
 */
export function createWillPlaqueTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 512
  const ctx = canvas.getContext('2d')!

  // Cream parchment / rice paper background
  ctx.fillStyle = '#F2E9D6'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Subtle double traditional border
  ctx.strokeStyle = '#8C2D23'
  ctx.lineWidth = 6
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40)
  ctx.strokeStyle = '#B89352'
  ctx.lineWidth = 2
  ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64)

  // Subtle vertical ruling lines (traditional calligraphy paper)
  ctx.strokeStyle = 'rgba(140, 45, 35, 0.14)'
  ctx.lineWidth = 1.5
  const cols = 12
  const startX = 684
  const colGap = 54
  for (let c = 0; c <= cols; c++) {
    const x = startX - c * colGap + colGap / 2
    ctx.beginPath()
    ctx.moveTo(x, 54)
    ctx.lineTo(x, 458)
    ctx.stroke()
  }

  // Rightmost title column: slightly larger bold black squares
  ctx.fillStyle = '#1E1B18'
  const titleX = startX
  for (let r = 0; r < 4; r++) {
    const y = 78 + r * 50
    ctx.beginPath()
    ctx.roundRect(titleX - 13, y, 26, 28, 4)
    ctx.fill()
  }

  // Body columns (right-to-left): rhythmic black square ink blocks representing vertical script
  const columnLengths = [11, 11, 10, 11, 11, 10, 11, 9, 11, 8]
  columnLengths.forEach((count, colOffset) => {
    const x = startX - (colOffset + 1) * colGap
    for (let r = 0; r < count; r++) {
      // Deterministic tiny brush-size variance so it feels organic like calligraphy blocks
      const jitterW = ((colOffset * 7 + r * 5) % 5) - 2
      const jitterH = ((colOffset * 3 + r * 11) % 5) - 2
      const w = 18 + jitterW
      const h = 19 + jitterH
      const y = 70 + r * 34
      ctx.fillStyle = (colOffset + r) % 4 === 0 ? '#161412' : '#26221E'
      ctx.beginPath()
      ctx.roundRect(x - w / 2, y, w, h, 3)
      ctx.fill()
    }
  })

  // Leftmost signature column + classic red vermilion chop seal (印章)
  const sigX = startX - 11 * colGap
  ctx.fillStyle = '#24201C'
  for (let r = 0; r < 4; r++) {
    ctx.beginPath()
    ctx.roundRect(sigX - 9, 200 + r * 34, 18, 18, 3)
    ctx.fill()
  }

  // Red seal stamp
  ctx.fillStyle = '#B8261E'
  ctx.beginPath()
  ctx.roundRect(sigX - 15, 360, 30, 30, 3)
  ctx.fill()
  ctx.strokeStyle = '#F2E9D6'
  ctx.lineWidth = 2
  ctx.strokeRect(sigX - 10, 365, 20, 20)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * Bright sunlit school/civic assembly concrete plaza floor texture with subtle parade lines.
 */
export function createPlazaGroundTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#DCD6CA'
  ctx.fillRect(0, 0, 512, 512)

  // Subtle concrete paving joint lines
  ctx.strokeStyle = 'rgba(130, 122, 108, 0.22)'
  ctx.lineWidth = 2
  for (let p = 0; p < 512; p += 128) {
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, 512)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, p)
    ctx.lineTo(512, p)
    ctx.stroke()
  }

  // Subtle white painted assembly queue dots
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)'
  for (let x = 64; x < 512; x += 128) {
    for (let y = 64; y < 512; y += 128) {
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(10, 10)
  return texture
}
