import { X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Channel } from '../../types/channel'

interface ChannelWallProps {
  channels: Channel[]
  currentNumber: number
  onSelect: (index: number) => void
  onClose: () => void
}

export function ChannelWall({ channels, currentNumber, onSelect, onClose }: ChannelWallProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return channels.map((channel, index) => ({ channel, index }))
    return channels
      .map((channel, index) => ({ channel, index }))
      .filter(({ channel }) => {
        const haystack = [
          String(channel.number),
          channel.title,
          channel.subtitle,
          channel.author,
          ...channel.tags,
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(q)
      })
  }, [channels, query])

  return (
    <div className="tv-modal-backdrop" role="dialog" aria-modal="true" aria-label="頻道總覽" onClick={onClose}>
      <div className="tv-wall-panel" onClick={(e) => e.stopPropagation()}>
        <header className="tv-panel-header">
          <h2>頻道總覽（共 {channels.length} 台）</h2>
          <button id="btn-close-wall" type="button" className="tv-close-btn" onClick={onClose} aria-label="關閉">
            <X size={18} />
          </button>
        </header>

        <div className="tv-wall-toolbar">
          <input
            id="input-channel-search"
            type="search"
            className="tv-search-input"
            placeholder="搜尋台號、節目名稱、標籤或作者..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>

        <div className="tv-wall-grid">
          {filtered.map(({ channel, index }) => {
            const isCurrent = channel.number === currentNumber
            return (
              <button
                key={channel.id}
                type="button"
                className={`tv-channel-card ${isCurrent ? 'is-current' : ''}`}
                onClick={() => onSelect(index)}
              >
                <div className="tv-card-head">
                  <span className="tv-card-ch" style={{ backgroundColor: channel.accentColor }}>
                    CH {channel.number}
                  </span>
                  <span>{isCurrent ? '正在播放' : channel.author}</span>
                </div>
                <div className="tv-card-title">{channel.title}</div>
                <div className="tv-card-desc">{channel.subtitle}</div>
                <div className="tv-card-tags">
                  {channel.tags.map((tag) => (
                    <span key={tag} className="tv-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
