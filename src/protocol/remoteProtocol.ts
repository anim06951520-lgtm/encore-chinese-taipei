export type CameraPreset = 'wide' | 'close' | 'aerial'
export type TroupeMode = 'solo' | 'all' | 'mascots'
export type SceneTheme = 'arena' | 'rostrum'

/**
 * Standard postMessage protocol between the TV Lounge host and embedded stage iframes.
 * External community stages can listen to `window.addEventListener('message', ...)`
 * and handle messages whose `source === 'encore-tv-host'` to sync with the remote control.
 */
export const PROTOCOL_SOURCE_HOST = 'encore-tv-host' as const
export const PROTOCOL_SOURCE_STAGE = 'encore-stage-client' as const

export type HostToStageMessage =
  | { source: typeof PROTOCOL_SOURCE_HOST; type: 'encore:set-volume'; volume: number }
  | { source: typeof PROTOCOL_SOURCE_HOST; type: 'encore:set-muted'; muted: boolean }
  | { source: typeof PROTOCOL_SOURCE_HOST; type: 'encore:set-camera'; preset: CameraPreset }
  | { source: typeof PROTOCOL_SOURCE_HOST; type: 'encore:cycle-camera' }
  | { source: typeof PROTOCOL_SOURCE_HOST; type: 'encore:cycle-troupe' }
  | { source: typeof PROTOCOL_SOURCE_HOST; type: 'encore:set-scene'; scene: SceneTheme }
  | { source: typeof PROTOCOL_SOURCE_HOST; type: 'encore:cycle-scene' }
  | { source: typeof PROTOCOL_SOURCE_HOST; type: 'encore:trigger-confetti' }

export type StageToHostMessage =
  | {
      source: typeof PROTOCOL_SOURCE_STAGE
      type: 'encore:ready'
      capabilities: Array<'audio' | 'camera' | 'troupe' | 'scene' | 'confetti'>
    }
  | {
      source: typeof PROTOCOL_SOURCE_STAGE
      type: 'encore:state'
      camera: CameraPreset
      troupe: TroupeMode
      scene: SceneTheme
      muted: boolean
    }

export function postToStage(iframe: HTMLIFrameElement | null, message: HostToStageMessage): void {
  if (!iframe?.contentWindow) return
  iframe.contentWindow.postMessage(message, '*')
}

export function postToHost(message: StageToHostMessage): void {
  if (typeof window === 'undefined' || window.parent === window) return
  window.parent.postMessage(message, '*')
}

export function isHostMessage(data: unknown): data is HostToStageMessage {
  return (
    typeof data === 'object' &&
    data !== null &&
    'source' in data &&
    (data as { source?: unknown }).source === PROTOCOL_SOURCE_HOST &&
    'type' in data
  )
}

export function isStageMessage(data: unknown): data is StageToHostMessage {
  return (
    typeof data === 'object' &&
    data !== null &&
    'source' in data &&
    (data as { source?: unknown }).source === PROTOCOL_SOURCE_STAGE &&
    'type' in data
  )
}
