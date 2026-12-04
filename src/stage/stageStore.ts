import { create } from 'zustand'
import type { CameraPreset, SceneTheme, TroupeMode } from '../protocol/remoteProtocol'

interface StageStoreState {
  started: boolean
  embedded: boolean
  sceneTheme: SceneTheme
  cameraPreset: CameraPreset
  troupeMode: TroupeMode
  muted: boolean
  volume: number
  beatStep: number
  infoOpen: boolean
  activeCheer: string | null
  flagStuntActive: boolean
  flagStuntRemainingSec: number
  setStarted: (started: boolean) => void
  setSceneTheme: (scene: SceneTheme) => void
  cycleSceneTheme: () => void
  setCameraPreset: (preset: CameraPreset) => void
  cycleCameraPreset: () => void
  setTroupeMode: (mode: TroupeMode) => void
  cycleTroupeMode: () => void
  setMuted: (muted: boolean) => void
  toggleMuted: () => void
  setVolume: (volume: number) => void
  setBeatStep: (step: number) => void
  setInfoOpen: (open: boolean) => void
  setActiveCheer: (cheer: string | null) => void
  setFlagStuntState: (active: boolean, remainingSec: number) => void
}

function getSearchParams() {
  if (typeof window === 'undefined') return new URLSearchParams()
  return new URLSearchParams(window.location.search)
}

const params = getSearchParams()
const embeddedParam = params.get('embedded') === '1'
const autostartParam = params.get('autostart') === '1' || embeddedParam

const initialSceneParam = params.get('scene')
const initialScene: SceneTheme = initialSceneParam === 'rostrum' ? 'rostrum' : 'arena'

const initialViewParam = params.get('view')
const initialCamera: CameraPreset =
  initialViewParam === 'close' || initialViewParam === 'aerial' ? initialViewParam : 'wide'

const initialTroupeParam = params.get('troupe')
const initialTroupe: TroupeMode =
  initialTroupeParam === 'all' || initialTroupeParam === 'mascots' ? initialTroupeParam : 'solo'

const CAMERA_ORDER: CameraPreset[] = ['wide', 'close', 'aerial']
const TROUPE_ORDER: TroupeMode[] = ['solo', 'mascots', 'all']
const SCENE_ORDER: SceneTheme[] = ['arena', 'rostrum']

export const useStageStore = create<StageStoreState>((set) => ({
  started: autostartParam,
  embedded: embeddedParam,
  sceneTheme: initialScene,
  cameraPreset: initialCamera,
  troupeMode: initialTroupe,
  muted: false,
  volume: 0.65,
  beatStep: 0,
  infoOpen: false,
  activeCheer: null,
  flagStuntActive: false,
  flagStuntRemainingSec: 0,

  setStarted: (started) => set({ started }),
  setSceneTheme: (sceneTheme) => set({ sceneTheme }),
  cycleSceneTheme: () =>
    set((state) => {
      const idx = SCENE_ORDER.indexOf(state.sceneTheme)
      return { sceneTheme: SCENE_ORDER[(idx + 1) % SCENE_ORDER.length] }
    }),
  setCameraPreset: (cameraPreset) => set({ cameraPreset }),
  cycleCameraPreset: () =>
    set((state) => {
      const idx = CAMERA_ORDER.indexOf(state.cameraPreset)
      return { cameraPreset: CAMERA_ORDER[(idx + 1) % CAMERA_ORDER.length] }
    }),
  setTroupeMode: (troupeMode) => set({ troupeMode }),
  cycleTroupeMode: () =>
    set((state) => {
      const idx = TROUPE_ORDER.indexOf(state.troupeMode)
      return { troupeMode: TROUPE_ORDER[(idx + 1) % TROUPE_ORDER.length] }
    }),
  setMuted: (muted) => set({ muted }),
  toggleMuted: () => set((state) => ({ muted: !state.muted })),
  setVolume: (volume) => set({ volume }),
  setBeatStep: (beatStep) => set({ beatStep }),
  setInfoOpen: (infoOpen) => set({ infoOpen }),
  setActiveCheer: (activeCheer) => set({ activeCheer }),
  setFlagStuntState: (flagStuntActive, flagStuntRemainingSec) =>
    set({ flagStuntActive, flagStuntRemainingSec }),
}))
