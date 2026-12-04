import { Film, Grid, Play, Volume2 } from 'lucide-react'
import type { Channel } from '../../types/channel'

interface TvIntroProps {
  initialChannel: Channel
  channelCount: number
  onTurnOnQuick: () => void
  onTurnOnFull: () => void
  onOpenWall: () => void
}

export function TvIntro({
  initialChannel,
  channelCount,
  onTurnOnQuick,
  onTurnOnFull,
  onOpenWall,
}: TvIntroProps) {
  return (
    <main className="tv-intro">
      {/* Subtle receding corridor backdrop behind the standby television */}
      <div className="corridor-room is-standby" aria-hidden="true">
        <div className="corridor-ceiling">
          <span className="corridor-lamp lamp-1" />
          <span className="corridor-lamp lamp-2" />
          <span className="corridor-lamp lamp-3" />
        </div>
        <div className="corridor-wall corridor-wall-left" />
        <div className="corridor-wall corridor-wall-right" />
        <div className="corridor-floor" />
      </div>

      <div className="tv-intro-cabinet">
        <section className="tv-intro-screen" aria-label="電視開機畫面">
          <span className="tv-intro-kicker">ENCORE CHINESE TAIPEI · BROADCAST SYSTEM</span>
          <h1 className="tv-intro-title">中華台北安可大舞台</h1>
          <p className="tv-intro-subtitle">
            打開走廊盡頭這台復古電視，直達第 {initialChannel.number} 台 3D 互動派對主舞台；也可以從頭觀賞「時代回顧開場」，看老電視一路進化推進到滿版現場。
          </p>

          <div className="tv-intro-actions">
            <button
              id="btn-power-on-tv"
              type="button"
              className="tv-btn-primary"
              onClick={onTurnOnQuick}
            >
              <Play size={18} fill="currentColor" />
              打開電視 · 第 {initialChannel.number} 台
            </button>
            <button
              id="btn-watch-full-intro"
              type="button"
              className="tv-btn-accent"
              onClick={onTurnOnFull}
            >
              <Film size={16} />
              從頭看開場 · 時代特輯
            </button>
            <button
              id="btn-open-channel-wall-intro"
              type="button"
              className="tv-btn-secondary"
              onClick={onOpenWall}
            >
              <Grid size={16} />
              頻道總覽（{channelCount} 台）
            </button>
          </div>
        </section>

        <div className="tv-intro-bezel-footer">
          <span className="tv-led-status">
            <span className="tv-led-dot" />
            STANDBY · CH {initialChannel.number} READY
          </span>
          <span>STATIC-FIRST · CO-CREATION READY</span>
        </div>
      </div>

      <div className="tv-intro-hints">
        <span>
          <Volume2 size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
          建議開啟聲音獲得最佳派對體驗
        </span>
        <span>鍵盤 ← → 轉台 · G 頻道總覽 · I 節目資訊</span>
      </div>
    </main>
  )
}
