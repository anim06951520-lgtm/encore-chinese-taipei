# 架構與擴充指南（Architecture & Upgrade Path）

本專案從「**精簡展示版（Static-First）**」出發，所有核心介面均預先對齊未來的「**完整共創版**」，升級時無需重寫電視大廳與 3D 舞台。

---

## 1. Vite 多頁架構（MPA）

目前於 `vite.config.ts` 註冊兩個入口：
- `/`（`index.html` → `src/tv/main.tsx`）：電視轉台大廳、漂浮遙控器、頻道總覽、節目資訊側欄。
- `/stage/`（`stage/index.html` → `src/stage/main.tsx`）：3D 互動派對主舞台（Three.js + React Three Fiber）。

### 未來新增頁面
要擴充 `/submit/`（投稿頁）、`/admin/`（審核後台）或 `/tower/`（3D 大樓漫遊）時，只需建立對應的 `*.html` 並在 `vite.config.ts` 的 `rollupOptions.input` 加上入口即可，不會增加首頁的 JS 體積。

---

## 2. 資料層抽離（Static JSON → Supabase / GitHub Issues）

所有畫面一律透過 `src/services/channelService.ts` 的 `getChannels()` 取得頻道清單：
- **目前（精簡版）**：讀取 `src/data/channels.json`。
- **升級路線 A（Supabase 共創版）**：
  1. 在 Supabase 建立 `channels` 資料表與公開唯讀 RPC `encore_public_channels()`（回傳符合 `src/types/channel.ts` 的欄位）。
  2. 在 GitHub Repo 的 **Settings → Variables** 設定：
     - `VITE_DATA_PROVIDER=supabase`
     - `VITE_SUPABASE_URL=<your-project-url>`
     - `VITE_SUPABASE_ANON_KEY=<your-anon-key>`
  3. 重新觸發部署後，前端會自動改從 Supabase 讀取頻道（若連線異常則自動退回靜態 JSON）。
- **升級路線 B（免資料庫 GitHub Issues 共創）**：
  - 建立 Issue 表單讓訪客投稿 → 維護者審核加上 `approved` 標籤 → 用 GitHub Actions 將新頻道附加至 `src/data/channels.json` 並自動部署。

---

## 3. 遙控器 ↔ 舞台標準通訊協定（`postMessage`）

定義於 `src/protocol/remoteProtocol.ts`。任何外部創作者製作的 HTML / 3D 舞台，只要監聽 `message` 事件並檢查 `event.data?.source === 'encore-tv-host'`，即可與電視遙控器連動：

```ts
window.addEventListener('message', (event) => {
  const msg = event.data
  if (!msg || msg.source !== 'encore-tv-host') return

  switch (msg.type) {
    case 'encore:set-volume':
      // msg.volume: 0.0 ~ 1.0
      break
    case 'encore:set-muted':
      // msg.muted: boolean
      break
    case 'encore:cycle-camera':
      // 切換舞台鏡頭視角
      break
    case 'encore:cycle-troupe':
      // 切換表演陣容
      break
    case 'encore:trigger-confetti':
      // 觸發安可彩帶特效
      break
  }
})
```

舞台初始化完成後，可回傳就緒事件讓電視同步目前音量與靜音狀態：

```ts
window.parent.postMessage(
  {
    source: 'encore-stage-client',
    type: 'encore:ready',
    capabilities: ['audio', 'camera', 'troupe', 'confetti'],
  },
  '*',
)
```
