import { Power } from 'lucide-react'

interface PowerOffScreenProps {
  onRestart: () => void
}

export function PowerOffScreen({ onRestart }: PowerOffScreenProps) {
  return (
    <main className="power-off-screen">
      <div className="crt-collapse-line" aria-hidden="true" />
      <span className="tv-intro-kicker">BROADCAST SIGNED OFF · ENCORE CHINESE TAIPEI</span>
      <h1 style={{ margin: '6px 0 12px', fontSize: 'clamp(24px, 4vw, 34px)' }}>今晚安可，下次見！</h1>
      <p style={{ margin: '0 0 26px', maxWidth: 460, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
        感謝收看中華台北安可大舞台。本網站採用 Vite MPA × React × Three.js 打造，開源託管於 GitHub Pages。
      </p>
      <button id="btn-power-restart" type="button" className="tv-btn-primary" onClick={onRestart}>
        <Power size={16} />
        重新打開電視
      </button>
    </main>
  )
}
