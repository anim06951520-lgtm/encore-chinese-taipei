export type ChannelKind = 'internal-stage' | 'iframe' | 'youtube' | 'signal-wanted'

export type ChannelStatus = 'published' | 'draft' | 'pending'

/**
 * Shared channel schema designed to work seamlessly with:
 * 1) Static JSON (current lightweight edition)
 * 2) GitHub Issues / PR automation
 * 3) Supabase public RPC (`encore_public_channels`)
 */
export interface Channel {
  id: string
  number: number
  title: string
  subtitle: string
  kind: ChannelKind
  /** Relative path (e.g. "./stage/"), external HTTPS URL, or YouTube URL/ID */
  url: string
  author: string
  description: string
  tags: string[]
  status: ChannelStatus
  /** Accent color used in Channel Wall cards & OSD badge */
  accentColor: string
  /** Whether the target stage implements the Encore postMessage remote protocol */
  supportsRemoteProtocol?: boolean
  thumbnail?: string
  sourceUrl?: string
  createdAt: string
}

export interface StageHighlight {
  id: string
  category: string
  title: string
  summary: string
  year: string
  sourceLabel?: string
  sourceUrl?: string
}

export interface StageContentData {
  stageTitle: string
  stageSubtitle: string
  disclaimer: string
  bpm: number
  arenaSlogans: string[]
  crowdCheers: string[]
  highlights: StageHighlight[]
}
