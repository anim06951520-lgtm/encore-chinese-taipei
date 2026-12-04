import { Grid, Play, Volume2 } from 'lucide-react'
import type { Channel } from '../../types/channel'

interface TvIntroProps {
  initialChannel: Channel
  channelCount: number
  onTurnOn: () => void
  onOpenWall: () => void
}

export function TvIntro({ initialChannel, channelCount, onTurnOn, onOpenWall }: TvIntroProps) {
  return (
    <main className="tv-intro">
      <div className="tv-intro-cabinet">
        <section className="tv-intro-screen" aria-label="電視開機畫面">
          <span className="tv-intro-kicker">ENCORE CHINESE TAIPEI · BROADCAST SYSTEM</span>
          <h1 className="tv-intro-title">中華台北安可大舞台</h1>
          <p className="tv-intro-subtitle">
            打開這台復古電視，直接進入第 {initialChannel.number} 台 3D 互動派對主舞台；拿起遙控器或按方向鍵，自由轉台探索更多舞台與未來共創頻道。
          </p>

          <div className="tv-intro-actions">
            <button id="btn-power-on-tv" type="button" className="tv-btn-primary" onClick={onTurnOn}>
              <Play size={18} fill="currentColor" />
              打開電視 · 第 {initialChannel.number} 台
            </button>
            <button id="btn-open-channel-wall-intro" type="button" className="tv-btn-secondary" onClick={onOpenWall}>
              <Grid size={16} />
              先看頻道總覽（{channelCount} 台）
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
