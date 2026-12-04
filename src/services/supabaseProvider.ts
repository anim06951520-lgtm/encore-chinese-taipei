import type { Channel } from '../types/channel'

export interface SupabaseConfig {
  url: string
  anonKey: string
}

/**
 * Future upgrade adapter for the full co-creation edition.
 * When migrating from static JSON to Supabase:
 * 1. Set VITE_DATA_PROVIDER=supabase, VITE_SUPABASE_URL, and VITE_SUPABASE_ANON_KEY.
 * 2. Create the `encore_public_channels()` RPC function in Supabase (see docs/ARCHITECTURE.md).
 * 3. No UI component changes are required because `channelService.getChannels()` normalizes both sources.
 */
export async function fetchSupabaseChannels(config: SupabaseConfig): Promise<Channel[]> {
  const endpoint = `${config.url.replace(/\/+$/, '')}/rest/v1/rpc/encore_public_channels`
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
    },
    body: JSON.stringify({}),
  })

  if (!response.ok) {
    throw new Error(`Supabase channel fetch failed (${response.status})`)
  }

  const rows = (await response.json()) as Partial<Channel>[]
  return rows
    .filter((row): row is Channel => typeof row.number === 'number' && typeof row.url === 'string')
    .sort((a, b) => a.number - b.number)
}
