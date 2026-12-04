import { Canvas } from '@react-three/fiber'
import {
  Camera,
  Flag,
  Landmark,
  Play,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { synthEngine } from '../audio/synthEngine'
import rawContent from '../data/stageContent.json'
import { ConfettiCanvasController } from '../lib/confetti'
import { isHostMessage, postToHost } from '../protocol/remoteProtocol'
import type { StageContentData } from '../types/channel'
import { ArenaStageScene } from './scene/ArenaStageScene'
import { RostrumStageScene } from './scene/RostrumStageScene'
import { useStageStore } from './stageStore'

const stageContent = rawContent as StageContentData

// Arena stadium flag card stunt schedule: every 2 minutes (120s), hold for 30 seconds
const FLAG_STUNT_INTERVAL_SEC = 120
const FLAG_STUNT_DURATION_SEC = 30

const CAMERA_LABEL = {
  wide: '全景視角',
  close: '舞台特寫',
  aerial: '高空俯瞰',
} as const

const TROUPE_LABEL = {
  solo: '獨舞模式',
  mascots: '吉祥物上台',
  all: '全員大舞團',
} as const

const SCENE_LABEL = {
  arena: '場景：巨蛋派對',
  rostrum: '場景：復古司令台',
} as const

export function StageApp() {
  const {
    started,
    embedded,
    sceneTheme,
    cameraPreset,
    troupeMode,
    muted,
    volume,
    beatStep,
    activeCheer,
    flagStuntActive,
    flagStuntRemainingSec,
    setStarted,
    setSceneTheme,
    cycleSceneTheme,
    setCameraPreset,
    cycleCameraPreset,
    cycleTroupeMode,
    setMuted,
    toggleMuted,
    setVolume,
    setBeatStep,
    setActiveCheer,
    setFlagStuntState,
  } = useStageStore()

  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const confettiRef = useRef<ConfettiCanvasController | null>(null)
  const cheerTimerRef = useRef<number | null>(null)
  const stuntSecondsRef = useRef({ elapsedIdle: 0, remainingActive: 0 })

  const showCheerToast = useCallback(
    (message: string, durationMs = 2800) => {
      setActiveCheer(message)
      if (cheerTimerRef.current !== null) {
        window.clearTimeout(cheerTimerRef.current)
      }
      cheerTimerRef.current = window.setTimeout(() => setActiveCheer(null), durationMs)
    },
    [setActiveCheer],
  )

  const triggerEncoreConfetti = useCallback(() => {
    confettiRef.current?.burst(125)
    synthEngine.playConfettiPop()
    const cheers = stageContent.crowdCheers
    const nextCheer = cheers[Math.floor(Math.random() * cheers.length)]
    showCheerToast(nextCheer, 2600)
  }, [showCheerToast])

  const triggerManualFlagStunt = useCallback(() => {
    synthEngine.playTvPowerOn()
    stuntSecondsRef.current = {
      elapsedIdle: 0,
      remainingActive: FLAG_STUNT_DURATION_SEC,
    }
    setFlagStuntState(true, FLAG_STUNT_DURATION_SEC)
    showCheerToast('全場舉牌應援！拼出青天白日滿地紅大國旗！（維持 30 秒）', 4000)
  }, [setFlagStuntState, showCheerToast])

  // Automatic 2-minute interval stadium flag card stunt (holds for 30s) in Arena mode
  useEffect(() => {
    if (!started || sceneTheme !== 'arena') {
      stuntSecondsRef.current = { elapsedIdle: 0, remainingActive: 0 }
      setFlagStuntState(false, 0)
      return
    }

    const timer = window.setInterval(() => {
      const state = stuntSecondsRef.current
      if (state.remainingActive > 0) {
        state.remainingActive -= 1
        if (state.remainingActive <= 0) {
          state.remainingActive = 0
          state.elapsedIdle = 0
          setFlagStuntState(false, 0)
        } else {
          setFlagStuntState(true, state.remainingActive)
        }
      } else {
        state.elapsedIdle += 1
        if (state.elapsedIdle >= FLAG_STUNT_INTERVAL_SEC) {
          state.elapsedIdle = 0
          state.remainingActive = FLAG_STUNT_DURATION_SEC
          setFlagStuntState(true, FLAG_STUNT_DURATION_SEC)
          synthEngine.playTvPowerOn()
          showCheerToast('全場舉牌應援！拼出青天白日滿地紅大國旗！（維持 30 秒）', 4000)
        }
      }
    }, 1000)

    return () => window.clearInterval(timer)
  }, [started, sceneTheme, setFlagStuntState, showCheerToast])

  // Initialize 2D Canvas confetti controller & window resize handler
  useEffect(() => {
    if (!confettiCanvasRef.current) return
    const controller = new ConfettiCanvasController(confettiCanvasRef.current)
    confettiRef.current = controller
    const onResize = () => controller.resize()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      controller.destroy()
      confettiRef.current = null
    }
  }, [])

  // Start beat synth when stage is active
  useEffect(() => {
    if (!started) return
    synthEngine.startStageBeat(stageContent.bpm, (step) => {
      setBeatStep(step)
    })
    return () => {
      synthEngine.stopStageBeat()
    }
  }, [started, setBeatStep])

  // Keep synth audio state in sync
  useEffect(() => {
    synthEngine.setVolume(volume)
    synthEngine.setMuted(muted)
  }, [volume, muted])

  // Standard postMessage protocol handshake with TV Lounge host
  useEffect(() => {
    postToHost({
      source: 'encore-stage-client',
      type: 'encore:ready',
      capabilities: ['audio', 'camera', 'troupe', 'scene', 'confetti'],
    })

    const onMessage = (event: MessageEvent) => {
      if (!isHostMessage(event.data)) return
      switch (event.data.type) {
        case 'encore:set-volume':
          setVolume(event.data.volume)
          break
        case 'encore:set-muted':
          setMuted(event.data.muted)
          break
        case 'encore:set-camera':
          setCameraPreset(event.data.preset)
          break
        case 'encore:cycle-camera':
          cycleCameraPreset()
          break
        case 'encore:cycle-troupe':
          cycleTroupeMode()
          break
        case 'encore:set-scene':
          setSceneTheme(event.data.scene)
          break
        case 'encore:cycle-scene':
          cycleSceneTheme()
          break
        case 'encore:trigger-confetti':
          triggerEncoreConfetti()
          break
      }
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [
    setVolume,
    setMuted,
    setCameraPreset,
    cycleCameraPreset,
    cycleTroupeMode,
    setSceneTheme,
    cycleSceneTheme,
    triggerEncoreConfetti,
  ])

  // Notify host whenever stage state changes
  useEffect(() => {
    postToHost({
      source: 'encore-stage-client',
      type: 'encore:state',
      camera: cameraPreset,
      troupe: troupeMode,
      scene: sceneTheme,
      muted,
    })
  }, [cameraPreset, troupeMode, sceneTheme, muted])

  return (
    <div
      className="stage-root"
      style={{ backgroundColor: sceneTheme === 'rostrum' ? '#BEE0FA' : '#071122' }}
    >
      <div className="stage-canvas-wrap">
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 6.8, 16.8], fov: 46 }}>
          {sceneTheme === 'rostrum' ? (
            <RostrumStageScene cameraPreset={cameraPreset} troupeMode={troupeMode} />
          ) : (
            <ArenaStageScene
              cameraPreset={cameraPreset}
              troupeMode={troupeMode}
              slogans={stageContent.arenaSlogans}
              beatStep={beatStep}
              flagStuntActive={flagStuntActive}
            />
          )}
        </Canvas>
      </div>

      <canvas ref={confettiCanvasRef} className="stage-confetti-canvas" aria-hidden="true" />

      {!started && (
        <div className="stage-start-overlay">
          <span className="tv-intro-kicker">ENCORE · 3D INTERACTIVE STAGE</span>
          <h1>{stageContent.stageTitle}</h1>
          <p>{stageContent.stageSubtitle}</p>
          <button
            id="btn-stage-enter"
            type="button"
            className="stage-pill-btn is-accent"
            style={{ padding: '14px 26px', fontSize: 15 }}
            onClick={() => setStarted(true)}
          >
            <Play size={16} fill="currentColor" />
            進入 3D 舞台（開啟節拍音效）
          </button>
        </div>
      )}

      {started && (
        <>
          {!embedded && (
            <header className="stage-hud-top">
              <div className="stage-title-block">
                <h1>
                  {sceneTheme === 'rostrum' ? '第五屆華仁尾牙｜復古司令台' : stageContent.stageTitle}
                </h1>
                <span>
                  {sceneTheme === 'rostrum'
                    ? '解嚴前公共集會司令台 × 深紅垂簾、大國旗與全場國旗海'
                    : stageContent.stageSubtitle}
                </span>
              </div>
              <a
                href="../"
                className="stage-pill-btn"
                style={{ pointerEvents: 'auto', textDecoration: 'none' }}
              >
                回到電視大廳
              </a>
            </header>
          )}

          {activeCheer && <div className="stage-cheer-toast">{activeCheer}</div>}

          <div className="stage-controls-bar" role="toolbar" aria-label="舞台互動控制">
            <button
              id="btn-stage-scene-toggle"
              type="button"
              className="stage-pill-btn is-accent"
              onClick={() => {
                synthEngine.playClick()
                cycleSceneTheme()
              }}
            >
              <Landmark size={15} />
              {SCENE_LABEL[sceneTheme]}
            </button>

            <button
              id="btn-stage-encore-confetti"
              type="button"
              className="stage-pill-btn is-gold"
              onClick={triggerEncoreConfetti}
            >
              <Sparkles size={15} />
              安可彩帶
            </button>

            {sceneTheme === 'arena' && (
              <button
                id="btn-stage-flag-stunt"
                type="button"
                className={`stage-pill-btn ${flagStuntActive ? 'is-accent' : ''}`}
                onClick={triggerManualFlagStunt}
                title="每 2 分鐘自動舉牌拼國旗並維持 30 秒，也可點此立即預覽"
              >
                <Flag size={15} />
                {flagStuntActive ? `舉牌拼國旗 (${flagStuntRemainingSec}s)` : '舉牌拼國旗'}
              </button>
            )}

            <button
              id="btn-stage-troupe-toggle"
              type="button"
              className="stage-pill-btn"
              onClick={cycleTroupeMode}
            >
              <Users size={15} />
              {TROUPE_LABEL[troupeMode]}
            </button>

            <button
              id="btn-stage-camera-cycle"
              type="button"
              className="stage-pill-btn"
              onClick={cycleCameraPreset}
            >
              <Camera size={15} />
              {CAMERA_LABEL[cameraPreset]}
            </button>

            {!embedded && (
              <button
                id="btn-stage-mute-toggle"
                type="button"
                className="stage-pill-btn"
                onClick={toggleMuted}
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                {muted ? '靜音' : '節拍音效'}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
