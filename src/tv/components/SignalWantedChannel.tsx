import { Check, Copy, ExternalLink } from 'lucide-react'
import { useState } from 'react'

const AI_CREATOR_PROMPT = `請幫我製作一個可嵌入「中華台北安可大舞台（encore-chinese-taipei）」的 3D / 互動網頁頻道：
1. 主題與風格：（填入你的主題、場景地點與美術風格，例如：台北夜市派對、3D 棒球場、像素風舞台）
2. 互動要求：手機與電腦都能順暢瀏覽，允許被其他網站透過 iframe 嵌入。
3. 遙控器連動（選用）：監聽 window.addEventListener('message', ...)，當 event.data?.source === 'encore-tv-host' 時，處理 encore:set-volume、encore:set-muted、encore:trigger-confetti 等指令。
4. 完成後請輸出為可部署到 GitHub Pages 的靜態網頁，並將網址加入 src/data/channels.json。`

const SMPTE_COLORS = ['#d8d8d8', '#e5c92b', '#27b8c9', '#31b353', '#b8429e', '#d92b3a', '#0052b4']

export function SignalWantedChannel() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(AI_CREATOR_PROMPT)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="signal-wanted">
      <div className="smpte-bars" aria-hidden="true">
        {SMPTE_COLORS.map((color) => (
          <div key={color} style={{ backgroundColor: color }} />
        ))}
      </div>

      <main className="signal-content">
        <span className="signal-badge">CH 2099 · NO SIGNAL · CO-CREATION SLOT</span>
        <h1>訊號徵求中｜預留你的共創舞台</h1>
        <p className="signal-lead">
          目前為<strong>精簡展示版</strong>，所有頻道都透過 <code>src/data/channels.json</code> 管理；架構已完整預留
          <code>postMessage</code> 遙控協定與 <code>Supabase</code> 資料接口，隨時可以升級為開放線上投稿與審核後台的完整共創平台。
        </p>

        <div className="signal-steps">
          <article className="signal-step">
            <span className="signal-step-num">STEP 01</span>
            <h3>複製 Prompt 做一座舞台</h3>
            <p>把下方提示詞貼給你的 AI 助手，或直接複製內建 /stage/ 改造成你的專屬 3D 場景。</p>
          </article>
          <article className="signal-step">
            <span className="signal-step-num">STEP 02</span>
            <h3>部署公開 HTTPS 網址</h3>
            <p>支援 GitHub Pages、Vercel、Cloudflare Pages 或 YouTube 影片連結。</p>
          </article>
          <article className="signal-step">
            <span className="signal-step-num">STEP 03</span>
            <h3>新增頻道或開啟共創版</h3>
            <p>現在可直接開 PR 修改 channels.json；未來接上 Supabase 即可在網頁上直接投稿審核。</p>
          </article>
        </div>

        <section className="signal-prompt-box" aria-label="AI 創作提示詞">
          <div className="signal-prompt-head">
            <strong>一鍵複製 AI 舞台創作 Prompt</strong>
            <div style={{ display: 'flex', gap: 8 }}>
              <button id="btn-copy-prompt" type="button" className="tv-btn-secondary" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? '已複製' : '複製 Prompt'}
              </button>
              <a
                href="https://github.com/hh81478072/encore-chinese-taipei"
                target="_blank"
                rel="noreferrer"
                className="tv-btn-secondary"
                style={{ textDecoration: 'none' }}
              >
                <ExternalLink size={14} />
                GitHub Repo
              </a>
            </div>
          </div>
          <pre className="signal-prompt-pre">{AI_CREATOR_PROMPT}</pre>
        </section>
      </main>
    </div>
  )
}
