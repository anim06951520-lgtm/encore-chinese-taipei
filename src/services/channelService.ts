import staticChannels from '../data/channels.json'
import type { Channel } from '../types/channel'
import { fetchSupabaseChannels } from './supabaseProvider'

declare const __APP_BUILD_ID__: string

export type DataProviderMode = 'static' | 'supabase'

const DEFAULT_CHANNELS: Channel[] = (staticChannels as Channel[])
  .filter((channel) => channel.status === 'published')
  .sort((a, b) => a.number - b.number)

export function getDataProviderMode(): DataProviderMode {
  return import.meta.env.VITE_DATA_PROVIDER === 'supabase' ? 'supabase' : 'static'
}

/**
 * Unified channel loader.
 * Currently serves static JSON with zero backend overhead; automatically switches to
 * Supabase when environment variables are configured, falling back safely to static data.
 */
export async function getChannels(): Promise<Channel[]> {
  const mode = getDataProviderMode()
  if (mode === 'supabase') {
    const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
    if (url && anonKey) {
      try {
        const remoteChannels = await fetchSupabaseChannels({ url, anonKey })
        if (remoteChannels.length > 0) {
          return remoteChannels
        }
      } catch (error) {
        console.warn('[channelService] Falling back to static channels:', error)
      }
    }
  }
  return DEFAULT_CHANNELS
}

export function getStaticChannelsSync(): Channel[] {
  return DEFAULT_CHANNELS
}

/**
 * Convert common YouTube URLs into privacy-enhanced embed URLs,
 * and normalize internal stage URLs with BASE_URL + build cache-buster.
 */
export function resolveChannelEmbedUrl(channel: Channel): string {
  if (channel.kind === 'youtube') {
    const match = channel.url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/,
    )
    const videoId = match?.[1] ?? channel.url
    return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`
  }

  if (channel.kind === 'internal-stage' || channel.url.startsWith('./')) {
    const base = import.meta.env.BASE_URL || './'
    const normalizedPath = channel.url.startsWith('./')
      ? `${base}${channel.url.slice(2)}`
      : channel.url
    const separator = normalizedPath.includes('?') ? '&' : '?'
    const buildId = typeof __APP_BUILD_ID__ === 'string' ? __APP_BUILD_ID__ : 'dev'
    return `${normalizedPath}${separator}embedded=1&autostart=1&v=${buildId}`
  }

  return channel.url
}
