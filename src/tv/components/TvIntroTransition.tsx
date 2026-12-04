import { FastForward } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { synthEngine } from '../../audio/synthEngine'
import rawMontage from '../../data/introMontage.json'
import type { Channel } from '../../types/channel'
import { StaticNoiseCanvas } from './StaticNoiseCanvas'

export interface MontageSlide {
  id: string
  year: string
  tag: string
  title: string
  subtitle: string
  tvEra: 'wood' | 'crt' | 'lcd'
  screenBg: string
  accent: string
  filter: 'sepia' | 'vhs' | 'hd'
}

const MONTAGE_SLIDES = rawMontage as MontageSlide[]

interface TvIntroTransitionProps {
  mode: 'quick' | 'full'
  targetChannel: Channel
  onComplete: () => void
}

export function TvIntroTransition({ mode, targetChannel, onComplete }: TvIntroTransitionProps) {
  const [slideIdx, setSlideIdx] = useState(0)
  const [beamIgnited, setBeamIgnited] = useState(false)
  const [staticFlashKey, setStaticFlashKey] = useState(0)
  const [zooming, setZooming] = useState(false)

  const triggerFinalZoom = useCallback(() => {
    setZooming((prev) => {
      if (prev) return prev
      synthEngine.playTvPowerOn()
      return true
    })
  }, [])

  // Complete transition right after the zoom-in animation fills the viewport
  useEffect(() => {
    if (!zooming) return
    const doneTimer = window.setTimeout(() => {
      onComplete()
    }, 920)
    return () => window.clearTimeout(doneTimer)
  }, [zooming, onComplete])

  // Orchestrate quick vs. full evolving-TV corridor sequence
  useEffect(() => {
    const timers: number[] = []

    if (mode === 'quick') {
      synthEngine.playCrtSnap()
      timers.push(window.setTimeout(() => setBeamIgnited(true), 60))
      timers.push(window.setTimeout(() => setStaticFlashKey((k) => k + 1), 160))
      timers.push(window.setTimeout(() => triggerFinalZoom(), 440))
    } else {
      synthEngine.playCrtSnap()
      timers.push(window.setTimeout(() => setBeamIgnited(true), 120))
      timers.push(
        window.setTimeout(() => {
          setStaticFlashKey((k) => k + 1)
          synthEngine.playBroadcastPip(0)
        }, 280),
      )

      const slideDurationMs = 2350
      MONTAGE_SLIDES.forEach((_, idx) => {
        if (idx === 0) return
        timers.push(
          window.setTimeout(() => {
            setSlideIdx(idx)
            setStaticFlashKey((k) => k + 1)
            synthEngine.playChannelStatic(0.14)
            synthEngine.playBroadcastPip(idx)
          }, 300 + idx * slideDurationMs),
        )
      })

      timers.push(
        window.setTimeout(
          () => triggerFinalZoom(),
          300 + MONTAGE_SLIDES.length * slideDurationMs - 150,
        ),
      )
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [mode, triggerFinalZoom])

  // Allow Space / Enter / Esc to skip directly into the final zoom
  useEffect(() => {
    if (mode !== 'full') return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter') {
        event.preventDefault()
        triggerFinalZoom()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode, triggerFinalZoom])

  const currentSlide = MONTAGE_SLIDES[slideIdx] ?? MONTAGE_SLIDES[0]
  const tvEra = mode === 'quick' ? 'lcd' : currentSlide.tvEra
  const progressStep = mode === 'quick' ? 3 : slideIdx

  // Corridor camera slowly pushes closer across each era before the final zoom into fullscreen
  const approachScale =
    mode === 'quick' ? 1.16 : 0.84 + slideIdx * 0.14

  return (
    <div
      className={`corridor-transition is-era-${tvEra} is-step-${progressStep} ${zooming ? 'is-zooming' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="正在開啟電視進入大舞台"
    >
      {/* 3D Perspective Retro Corridor Architecture */}
      <div className="corridor-room" aria-hidden="true">
        <div className="corridor-ceiling">
          <span className="corridor-lamp lamp-1" />
          <span className="corridor-lamp lamp-2" />
          <span className="corridor-lamp lamp-3" />
        </div>
        <div className="corridor-wall corridor-wall-left" />
        <div className="corridor-wall corridor-wall-right" />
        <div className="corridor-floor" />
      </div>

      {/* Evolving Television Hardware + Screen */}
      <div
        className="corridor-stage-rig"
        style={{
          transform: zooming ? 'scale(4.6)' : `scale(${approachScale})`,
        }}
      >
        <div className={`evolving-tv is-tv-${tvEra}`}>
          {/* Rabbit-ear antenna (visible on 1970s Wood TV) */}
          <div className="tv-antennas" aria-hidden="true">
            <span className="tv-antenna-rod left" />
            <span className="tv-antenna-rod right" />
          </div>

          <div className="evolving-tv-chassis">
            {/* Screen Viewport */}
            <div
              className={`evolving-tv-screen is-filter-${mode === 'quick' ? 'hd' : currentSlide.filter} ${beamIgnited ? 'is-lit' : ''}`}
              style={{
                backgroundColor: mode === 'quick' ? '#092552' : currentSlide.screenBg,
              }}
            >
              {/* CRT Power-On White Beam Flash */}
              <div className={`crt-ignite-beam ${beamIgnited ? 'is-expanded' : ''}`} aria-hidden="true" />

              {staticFlashKey > 0 && (
                <StaticNoiseCanvas key={staticFlashKey} burstDurationMs={340} />
              )}

              {mode === 'quick' ? (
                <div className="evolving-screen-content is-quick">
                  <span className="evolving-screen-tag">TUNING · SIGNAL LOCKED</span>
                  <div className="evolving-screen-ch">CH {targetChannel.number}</div>
                  <div className="evolving-screen-title">{targetChannel.title}</div>
                </div>
              ) : (
                <div key={currentSlide.id} className="evolving-screen-content">
                  <div className="evolving-screen-topbar">
                    <span className="evolving-screen-tag">{currentSlide.tag}</span>
                    <span className="evolving-screen-year" style={{ color: currentSlide.accent }}>
                      {currentSlide.year}
                    </span>
                  </div>

                  <div className="evolving-screen-center">
                    <h2 className="evolving-screen-title">{currentSlide.title}</h2>
                    <p className="evolving-screen-subtitle">{currentSlide.subtitle}</p>
                  </div>

                  <div className="evolving-screen-chyron">
                    <span className="chyron-badge" style={{ backgroundColor: currentSlide.accent }}>
                      特輯
                    </span>
                    <span className="chyron-text">
                      即將進入第 {targetChannel.number} 台 · {targetChannel.title}
                    </span>
                  </div>
                </div>
              )}

              <div className="evolving-scanlines" aria-hidden="true" />
            </div>

            {/* Right-hand Vintage Rotary Control Panel (Wood TV & CRT TV) */}
            <div className="evolving-tv-controls" aria-hidden="true">
              <div className="tv-dial" />
              <div className="tv-dial" />
              <div className="tv-speaker-grille">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="tv-power-indicator" />
            </div>
          </div>

          <div className="evolving-tv-stand" aria-hidden="true" />
        </div>
      </div>

      {/* Progress dots & Skip button for Full Opening Montage */}
      {mode === 'full' && !zooming && (
        <div className="corridor-hud">
          <div className="corridor-dots" aria-hidden="true">
            {MONTAGE_SLIDES.map((slide, idx) => (
              <span
                key={slide.id}
                className={`corridor-dot ${idx === slideIdx ? 'is-active' : idx < slideIdx ? 'is-done' : ''}`}
              />
            ))}
          </div>

          <button
            id="btn-skip-intro-transition"
            type="button"
            className="corridor-skip-btn"
            onClick={triggerFinalZoom}
          >
            略過開場直接進入
            <FastForward size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
