# AGENTS.md — Encore Chinese Taipei 專案藍圖與開發指引

本文件提供給所有協作開發者與 AI Coding Agents，完整記錄本專案的**企劃大綱、分階段路線圖、架構慣例與共創擴充規範**。

---

## 一、專案定位與演進策略

本專案參考開源互動體驗 [dAAAb/encore-taipei](https://github.com/dAAAb/encore-taipei)（MIT），定位為 **「多入口 3D 互動網頁 × 電視轉台展示平台」**，託管於 GitHub Pages（`https://hh81478072.github.io/encore-chinese-taipei/`）。

採用 **Static-First（精簡展示版起步，無痛升級完整共創版）** 策略：
1. **精簡展示版（目前階段）**：純前端 + GitHub Pages，頻道清單以 `src/data/channels.json` 維護，零後端維運成本。
2. **完整共創版（預留擴充）**：無需重寫電視大廳與 3D 舞台，直接往上疊加 `/submit/` 投稿頁、`/admin/` 審核後台、Supabase（或 GitHub Issues 自動化）與自動化 OG 預覽圖建置。

---

## 二、技術架構選型

- **前端核心**：Vite（多頁入口 MPA）· React 19 · TypeScript · Zustand · Vanilla CSS（設計 token 集中於 `src/styles/tokens.css`）
- **3D 與互動**：Three.js · `@react-three/fiber` · `@react-three/drei` · 2D Canvas 彩帶特效（`src/lib/confetti.ts`）
- **音樂與音效**：純 Web Audio API 即時合成（`src/audio/synthEngine.ts`，無版權音檔依賴）；外部頻道支援 YouTube 內嵌播放器
- **資料層與後端（預留）**：
  - 精簡版：`src/data/channels.json` + `src/data/stageContent.json`
  - 完整共創版：`src/services/supabaseProvider.ts`（透過 `VITE_DATA_PROVIDER=supabase` 無痛切換）或 GitHub Issues/PR 自動化
- **CI/CD 與部署**：GitHub Actions + GitHub Pages（`.github/workflows/deploy-pages.yml`）

---

## 三、功能模組大綱與分階段路線圖

### Phase 1：3D 核心互動主舞台（`/stage/`）— ✅ 基礎版已完成
- **雙場景即時切換（`sceneTheme: 'arena' | 'rostrum'`）**：
  - `arena`（巨蛋派對夜）：3D 巨蛋舞台、LED 巨幕、掃描光束、旋轉標語與 260 位螢光棒觀眾燈海。
  - `rostrum`（復古司令台）：亮色晴空、解嚴前台灣公共集會司令台（對稱水泥階梯、挑高遮雨棚與朝向觀眾之擴音喇叭、紅花盆栽、木製講台）、上方由右至左「第五屆華仁尾牙」深紅金流蘇垂簾、布幕前中央由後至前疊掛 3:2 大國旗／等寬國父遺像與國父遺囑示意匾額（黑方塊點點）、兩旁 6 面單一白日立式下垂大國旗、台下改揮手搖國旗。
- **角色與互動**：主表演者節拍熱舞、切換「獨舞／吉祥物上台／全員大舞團」、全景／特寫／高空鏡頭切換、2D Canvas 安可彩帶噴發、側邊資訊欄。
- **後續優化方向**：卡通平塗粗墨線描邊（Toon Outline）、Bloom 霓虹後製、更多角色動作與自訂 `.glb` 載入器。

### Phase 2：電視大廳與轉台系統（`/`）— ✅ 基礎版已完成
- **開機與轉台**：復古電視機殼開機畫面（點擊解鎖瀏覽器音效）、轉台雜訊動畫與音效、右上角 OSD 台號顯示、`?ch=XXXX` 網址同步。
- **漂浮遙控器與快捷鍵**：支援轉台（`←` `→`）、音量／靜音（`+` `-` `M`）、頻道縮圖總覽牆（`G`）、節目資訊側欄（`I`）、收合遙控器（`R` / `Esc`）、關機彩蛋，以及透過 `postMessage` 直接控制舞台（場景、鏡頭、上台、安可彩帶）。
- **頻道類型支援**：內建 3D 舞台（`internal-stage`）、外部 HTTPS 網頁（`iframe`）、YouTube 影片（`youtube`）、CH 2099 訊號徵求中（`signal-wanted`，內含一鍵複製 AI 創作 Prompt）。

### Phase 3：社群投稿與管理後台（`/submit/`、`/admin/`）— 🔜 預留擴充
- **投稿入口**：貼上公開 HTTPS 網址或上傳單一 `.html` 檔，送出後立即在本機瀏覽器預覽。
- **審核後台**：金鑰驗證、上架／隱藏／調整台號，並透過 `workflow_dispatch` 觸發 GitHub Actions 重建。
- **自動化 OG 分享頁**：建置腳本讀取已上架頻道，為每台產生獨立分享頁與截圖縮圖。

### Phase 4：進階延伸體驗 — 🔜 預留擴充
- **3D 大樓漫遊（`/tower/`）**：每一台化為玻璃大樓的一層樓，支援無人機穿梭、飛進樓層與頂樓聊天室。
- **雙機 Duo 模式**：透過 QR Code／配對碼與 Supabase Realtime，讓手機當遙控器、大螢幕當電視。

---

## 四、專案目錄結構

```text
encore-chinese-taipei/
├── .github/workflows/deploy-pages.yml  # GitHub Actions 自動建置並發布至 GitHub Pages
├── docs/ARCHITECTURE.md                # 架構細節、postMessage 協定與 Supabase 升級步驟
├── index.html                          # 入口 1：電視轉台大廳 (/)
├── stage/index.html                    # 入口 2：3D 互動主舞台 (/stage/)
├── public/                             # 靜態資源（favicon 等；未來可放 models/*.glb）
├── src/
│   ├── types/channel.ts                # 共用 Channel / StageContent 型別定義
│   ├── protocol/remoteProtocol.ts      # 電視 ↔ 舞台標準 postMessage 通訊協定
│   ├── services/                       # channelService.ts（統一讀取層）與 supabaseProvider.ts
│   ├── data/                           # channels.json、stageContent.json
│   ├── audio/synthEngine.ts            # Web Audio 節拍與音效合成器
│   ├── lib/confetti.ts                 # 2D Canvas 安可彩帶物理控制器
│   ├── styles/                         # tokens.css、tv.css、stage.css（Vanilla CSS）
│   ├── tv/                             # 電視大廳、遙控器、頻道總覽牆、資訊側欄、CH 2099
│   └── stage/                          # 3D 舞台入口與場景（ArenaStageScene、RostrumStageScene、Performers、CrowdWave）
├── AGENTS.md                           # 本文件（專案藍圖與 Agent 開發規範）
├── CREDITS.md                          # 開源靈感與素材出處標示
└── vite.config.ts                      # Vite MPA 多頁建置設定
```

---

## 五、給 AI Agent 的開發慣例與上線檢查清單

### 常用指令
```bash
npm run dev                                  # 本機開發伺服器
npm run lint                                 # oxlint 檢查（須 0 errors / 0 warnings）
VITE_BASE=/encore-chinese-taipei/ npm run build  # TypeScript 檢查 + MPA 正式建置
```

### 必須遵守的架構原則（確保未來無痛升級共創版）
1. **不要繞過 `channelService`**：任何讀取頻道清單的元件都應經由 `src/services/channelService.ts`，避免寫死直接 import JSON。
2. **維持 Vite MPA 拆分**：新增 `/submit/`、`/admin/` 或 `/tower/` 時請建立獨立 HTML 入口並註冊在 `vite.config.ts`，不要把 3D 套件打包進首頁電視大廳。
3. **遵守 `remoteProtocol.ts` 協定**：新增舞台互動指令時，先在 `src/protocol/remoteProtocol.ts` 擴充型別，再於 `TvApp` / `StageApp` 雙邊實作。
4. **行動裝置效能與 iOS 音效**：避免同時掛載多個 WebGL Canvas；音效播放須由使用者手勢觸發（如「打開電視」）；若引入中文字型 3D 幾何請先做字型子集化，或優先以高解析 `CanvasTexture` 繪製並搭配 `document.fonts.ready` 重繪。
5. **iframe 安全與素材授權**：外部頻道維持安全 `sandbox` 屬性；新增任何第三方圖片、字型、音樂或 `.glb` 模型時，務必確認授權並登記至 `CREDITS.md`。
