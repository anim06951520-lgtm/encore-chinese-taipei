import { ExternalLink, X } from 'lucide-react'
import { getDataProviderMode } from '../../services/channelService'
import type { Channel } from '../../types/channel'

interface ChannelInfoDrawerProps {
  channel: Channel
  onClose: () => void
}

export function ChannelInfoDrawer({ channel, onClose }: ChannelInfoDrawerProps) {
  const providerMode = getDataProviderMode()

  return (
    <div className="tv-drawer-backdrop" role="dialog" aria-modal="true" aria-label="節目資訊" onClick={onClose}>
      <aside className="tv-drawer" onClick={(e) => e.stopPropagation()}>
        <header className="tv-panel-header">
          <h2>
            CH {channel.number} · {channel.title}
          </h2>
          <button id="btn-close-info" type="button" className="tv-close-btn" onClick={onClose} aria-label="關閉">
            <X size={18} />
          </button>
        </header>

        <div className="tv-drawer-body">
          <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600 }}>{channel.subtitle}</p>
          <p style={{ margin: 0 }}>{channel.description}</p>

          <div>
            <div className="tv-meta-row">
              <span className="tv-meta-label">創作者</span>
              <span>{channel.author}</span>
            </div>
            <div className="tv-meta-row">
              <span className="tv-meta-label">頻道型態</span>
              <span>{channel.kind}</span>
            </div>
            <div className="tv-meta-row">
              <span className="tv-meta-label">遙控協定支援</span>
              <span>{channel.supportsRemoteProtocol ? '已連線（postMessage）' : '標準嵌入'}</span>
            </div>
            <div className="tv-meta-row">
              <span className="tv-meta-label">資料來源模式</span>
              <span>{providerMode === 'supabase' ? 'Supabase 共創模式' : 'Static JSON（精簡版）'}</span>
            </div>
          </div>

          <div className="tv-card-tags">
            {channel.tags.map((tag) => (
              <span key={tag} className="tv-tag">
                {tag}
              </span>
            ))}
          </div>

          {channel.sourceUrl && (
            <a
              href={channel.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="tv-btn-secondary"
              style={{ justifyContent: 'center', textDecoration: 'none' }}
            >
              <ExternalLink size={15} />
              查看 GitHub 原始碼與資料出處
            </a>
          )}
        </div>
      </aside>
    </div>
  )
}
