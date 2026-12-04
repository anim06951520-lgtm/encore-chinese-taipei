import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

/**
 * Generates a crisp ROC National Flag (青天白日滿地紅) texture with the 12-ray white sun.
 * Used for the giant backdrop flag, outdoor flagpole, and handheld crowd flags.
 */
export function createRocFlagTexture(width = 960, height = 640): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  // Crimson field
  ctx.fillStyle = '#D41E18'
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

  // Subtle fabric drapery lighting
  const sheen = ctx.createLinearGradient(0, 0, width, height * 0.25)
  sheen.addColorStop(0, 'rgba(255,255,255,0.08)')
  sheen.addColorStop(0.5, 'rgba(0,0,0,0.06)')
  sheen.addColorStop(1, 'rgba(255,255,255,0.05)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, width, height)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * Generates a single seamless 360-degree vertically draped ceremonial ROC flag texture
 * so the standing flag wraps continuously with ZERO seam and strictly ONE white sun on the front.
 */
export function createSeamlessDrapedFlagTexture(): CanvasTexture {
  const width = 640
  const height = 840
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  // Continuous deep crimson silk ground across full 360° wrap
  ctx.fillStyle = '#CE1C16'
  ctx.fillRect(0, 0, width, height)

  // Single upper blue canton positioned strictly on the front-facing sector (center u = 0.5)
  const cantonW = width * 0.28
  const cantonH = height * 0.32
  const cantonX = width * 0.36
  ctx.fillStyle = '#00008B'
  ctx.fillRect(cantonX, 0, cantonW, cantonH)

  // Single 12-ray white sun centered inside the front blue canton
  const cx = cantonX + cantonW / 2
  const cy = cantonH * 0.5
  const outerR = 44
  const innerR = 23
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

  ctx.beginPath()
  ctx.arc(cx, cy, outerR * 0.56, 0, Math.PI * 2)
  ctx.fillStyle = '#00008B'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(cx, cy, outerR * 0.48, 0, Math.PI * 2)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()

  // Periodic vertical silk fold shading (matches seamlessly at u = 0 and u = 1)
  const foldCount = 6
  const foldWidth = width / foldCount
  for (let i = 0; i < foldCount; i++) {
    const x0 = i * foldWidth
    const grad = ctx.createLinearGradient(x0, 0, x0 + foldWidth, 0)
    grad.addColorStop(0.0, 'rgba(0,0,0,0.22)')
    grad.addColorStop(0.35, 'rgba(255,255,255,0.08)')
    grad.addColorStop(0.7, 'rgba(0,0,0,0.16)')
    grad.addColorStop(1.0, 'rgba(0,0,0,0.22)')
    ctx.fillStyle = grad
    ctx.fillRect(x0, 0, foldWidth, height)
  }

  // Continuous golden ceremonial fringe hem along the bottom
  ctx.fillStyle = '#E0AE42'
  ctx.fillRect(0, height - 22, width, 22)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  return texture
}

/**
 * Generates a crisp circular Blue Sky with 12-Ray White Sun National Emblem (國徽)
 * for the vintage military cap.
 */
export function createNationalEmblemTexture(): CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const cx = size / 2
  const cy = size / 2

  // Gold outer bezel ring
  ctx.beginPath()
  ctx.arc(cx, cy, 122, 0, Math.PI * 2)
  ctx.fillStyle = '#DFB145'
  ctx.fill()

  // Deep navy blue circular ground
  ctx.beginPath()
  ctx.arc(cx, cy, 110, 0, Math.PI * 2)
  ctx.fillStyle = '#00008B'
  ctx.fill()

  // 12-pointed white sun
  const outerR = 94
  const innerR = 49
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

  ctx.beginPath()
  ctx.arc(cx, cy, outerR * 0.56, 0, Math.PI * 2)
  ctx.fillStyle = '#00008B'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(cx, cy, outerR * 0.48, 0, Math.PI * 2)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * Generates the iconic National-Assembly-style crimson overhead valance banner (垂簾橫幅)
 * reading right-to-left (由右至左): "第五屆華仁尾牙" (visually left→right: 牙尾仁華屆五第).
 */
export function createValanceBannerTexture(title = '第五屆華仁尾牙'): CanvasTexture {
  const width = 1536
  const height = 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  const draw = () => {
    const bg = ctx.createLinearGradient(0, 0, 0, height)
    bg.addColorStop(0, '#6E0C14')
    bg.addColorStop(0.45, '#8F131D')
    bg.addColorStop(0.88, '#6B0C14')
    bg.addColorStop(1, '#4C070D')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)

    // Subtle vertical curtain-fold shading
    for (let x = 0; x < width; x += 64) {
      const fold = ctx.createLinearGradient(x, 0, x + 64, 0)
      fold.addColorStop(0, 'rgba(0,0,0,0.14)')
      fold.addColorStop(0.5, 'rgba(255,255,255,0.05)')
      fold.addColorStop(1, 'rgba(0,0,0,0.14)')
      ctx.fillStyle = fold
      ctx.fillRect(x, 0, 64, height - 28)
    }

    // Ornate gold trim lines
    ctx.fillStyle = '#E0AF45'
    ctx.fillRect(0, 14, width, 8)
    ctx.fillRect(0, height - 34, width, 10)

    // Gold tassel fringe along the bottom edge
    for (let x = 4; x < width; x += 12) {
      ctx.fillStyle = x % 24 === 4 ? '#E8BD5A' : '#C99332'
      ctx.fillRect(x, height - 24, 7, 24)
    }

    // Traditional right-to-left character order (由右至左)
    const chars = Array.from(title).reverse()
    const totalSpan = Math.min(width - 280, chars.length * 148)
    const startX = (width - totalSpan) / 2 + totalSpan / (chars.length * 2)
    const stepX = totalSpan / chars.length

    ctx.font = '900 112px "Noto Serif TC", "DFKai-SB", "BiauKai", "Noto Sans TC", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    chars.forEach((ch, idx) => {
      const cx = startX + idx * stepX
      const cy = height / 2 - 4
      ctx.fillStyle = 'rgba(28, 4, 6, 0.55)'
      ctx.fillText(ch, cx + 4, cy + 5)
      ctx.fillStyle = '#FAF6EB'
      ctx.fillText(ch, cx, cy)
    })
  }

  draw()
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace

  if (typeof document !== 'undefined' && 'fonts' in document) {
    void document.fonts.ready.then(() => {
      draw()
      texture.needsUpdate = true
    })
  }

  return texture
}

/**
 * Generates a dignified vintage archival monochrome/sepia portrait illustration
 * representing the framed portrait of Dr. Sun Yat-sen (國父遺像).
 */
export function createSunYatSenPortraitTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 640
  const ctx = canvas.getContext('2d')!

  const bg = ctx.createRadialGradient(256, 250, 40, 256, 300, 340)
  bg.addColorStop(0, '#EBE3D2')
  bg.addColorStop(0.65, '#CFC5B1')
  bg.addColorStop(1, '#9E9480')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 512, 640)

  ctx.strokeStyle = '#7A7060'
  ctx.lineWidth = 6
  ctx.strokeRect(20, 20, 472, 600)

  // Zhongshan suit (中山裝)
  ctx.fillStyle = '#2B2926'
  ctx.beginPath()
  ctx.moveTo(64, 620)
  ctx.quadraticCurveTo(96, 468, 198, 434)
  ctx.lineTo(314, 434)
  ctx.quadraticCurveTo(416, 468, 448, 620)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#3A3733'
  ctx.beginPath()
  ctx.roundRect(198, 392, 116, 60, 14)
  ctx.fill()

  ctx.fillStyle = '#E6DEC8'
  ctx.fillRect(222, 386, 68, 16)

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

  // Neck & ears
  ctx.fillStyle = '#BFA98E'
  ctx.fillRect(222, 336, 68, 56)
  ctx.fillStyle = '#C7B298'
  ctx.beginPath()
  ctx.ellipse(166, 260, 16, 30, 0, 0, Math.PI * 2)
  ctx.ellipse(346, 260, 16, 30, 0, 0, Math.PI * 2)
  ctx.fill()

  // Face oval
  const faceGrad = ctx.createRadialGradient(242, 232, 18, 256, 256, 118)
  faceGrad.addColorStop(0, '#E8DCC6')
  faceGrad.addColorStop(0.7, '#CAB89F')
  faceGrad.addColorStop(1, '#A6947C')
  ctx.fillStyle = faceGrad
  ctx.beginPath()
  ctx.ellipse(256, 252, 88, 112, 0, 0, Math.PI * 2)
  ctx.fill()

  // Combed hair
  ctx.fillStyle = '#2E2C29'
  ctx.beginPath()
  ctx.ellipse(256, 174, 92, 58, 0, Math.PI, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(172, 206, 16, 42, 0.12, 0, Math.PI * 2)
  ctx.ellipse(340, 206, 16, 42, -0.12, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = 'rgba(225, 218, 205, 0.35)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(256, 178, 72, Math.PI * 1.15, Math.PI * 1.85)
  ctx.stroke()

  // Eyebrows & eyes
  ctx.strokeStyle = '#2A2724'
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(198, 230)
  ctx.quadraticCurveTo(218, 222, 238, 229)
  ctx.moveTo(274, 229)
  ctx.quadraticCurveTo(294, 222, 314, 230)
  ctx.stroke()

  ctx.fillStyle = '#262320'
  ctx.beginPath()
  ctx.ellipse(218, 248, 11, 7, 0, 0, Math.PI * 2)
  ctx.ellipse(294, 248, 11, 7, 0, 0, Math.PI * 2)
  ctx.fill()

  // Nose & mustache
  ctx.strokeStyle = '#8F7E68'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(256, 246)
  ctx.lineTo(252, 286)
  ctx.quadraticCurveTo(256, 294, 266, 286)
  ctx.stroke()

  ctx.fillStyle = '#2C2926'
  ctx.beginPath()
  ctx.moveTo(256, 299)
  ctx.quadraticCurveTo(232, 296, 214, 312)
  ctx.quadraticCurveTo(236, 316, 256, 309)
  ctx.quadraticCurveTo(276, 316, 298, 312)
  ctx.quadraticCurveTo(280, 296, 256, 299)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = '#6D5C4B'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(236, 326)
  ctx.quadraticCurveTo(256, 330, 276, 326)
  ctx.stroke()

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
 * Generates the symbolic Sun Yat-sen's Will plaque (國父遺囑示意框) matching the exact width
 * of the portrait frame above it (aspect ~1.42 : 1).
 * Uses neat right-to-left vertical columns of dark ink square blocks + red seal chop.
 */
export function createWillPlaqueTexture(): CanvasTexture {
  const width = 640
  const height = 450
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#F3EAD7'
  ctx.fillRect(0, 0, width, height)

  // Traditional double border
  ctx.strokeStyle = '#8C2D23'
  ctx.lineWidth = 6
  ctx.strokeRect(16, 16, width - 32, height - 32)
  ctx.strokeStyle = '#B89352'
  ctx.lineWidth = 2
  ctx.strokeRect(28, 28, width - 56, height - 56)

  // Subtle vertical ruling lines
  const cols = 11
  const startX = 568
  const colGap = 48
  ctx.strokeStyle = 'rgba(140, 45, 35, 0.14)'
  ctx.lineWidth = 1.5
  for (let c = 0; c <= cols; c++) {
    const x = startX - c * colGap + colGap / 2
    ctx.beginPath()
    ctx.moveTo(x, 46)
    ctx.lineTo(x, height - 46)
    ctx.stroke()
  }

  // Rightmost title column: 4 bold ink squares
  ctx.fillStyle = '#1C1916'
  for (let r = 0; r < 4; r++) {
    ctx.beginPath()
    ctx.roundRect(startX - 11, 70 + r * 54, 22, 24, 3)
    ctx.fill()
  }

  // Body columns (right-to-left): rhythmic black square dots
  const columnLengths = [9, 9, 8, 9, 9, 8, 9, 8, 7]
  columnLengths.forEach((count, colOffset) => {
    const x = startX - (colOffset + 1) * colGap
    for (let r = 0; r < count; r++) {
      const jitterW = ((colOffset * 7 + r * 5) % 5) - 2
      const jitterH = ((colOffset * 3 + r * 11) % 5) - 2
      const w = 16 + jitterW
      const h = 17 + jitterH
      const y = 62 + r * 36
      ctx.fillStyle = (colOffset + r) % 4 === 0 ? '#151311' : '#27231F'
      ctx.beginPath()
      ctx.roundRect(x - w / 2, y, w, h, 3)
      ctx.fill()
    }
  })

  // Leftmost signature column + red seal chop
  const sigX = startX - 10 * colGap
  ctx.fillStyle = '#24201C'
  for (let r = 0; r < 4; r++) {
    ctx.beginPath()
    ctx.roundRect(sigX - 8, 152 + r * 34, 16, 16, 3)
    ctx.fill()
  }
  ctx.fillStyle = '#B8261E'
  ctx.beginPath()
  ctx.roundRect(sigX - 14, 318, 28, 28, 3)
  ctx.fill()
  ctx.strokeStyle = '#F3EAD7'
  ctx.lineWidth = 2
  ctx.strokeRect(sigX - 9, 323, 18, 18)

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
