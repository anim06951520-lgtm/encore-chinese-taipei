# 中華台北安可大舞台｜ENCORE CHINESE TAIPEI

復古電視轉台 × 3D 巨蛋互動派對舞台展示平台（預留完整共創擴充架構），自動部署於 GitHub Pages。

- **線上預覽（GitHub Pages）**：`https://hh81478072.github.io/encore-chinese-taipei/`
- **3D 獨立舞台入口**：`https://hh81478072.github.io/encore-chinese-taipei/stage/`

---

## 專案特色

- **電視轉台大廳（`/`）**：復古開機畫面、漂浮實體感遙控器、鍵盤快捷鍵（`←` `→` 轉台、`G` 頻道總覽、`I` 節目資訊、`M` 靜音、`R` 收合遙控器）、轉台雜訊與關機彩蛋。
- **3D 互動主舞台（`/stage/`）**：基於 Three.js + React Three Fiber 打造的巨蛋舞台，支援全景／特寫／高空三種視角、召喚吉祥物與應援團全員上台、260 位 InstancedMesh 觀眾應援燈海、Web Audio 即時合成 124 BPM 派對節拍與 2D Canvas 安可彩帶噴發。
- **預留共創擴充架構**：
  - 統一 `Channel` 資料模型與 `channelService` 抽離層（目前讀 `channels.json`，已內建 `supabaseProvider` 介面）。
  - 標準 `postMessage` 遙控器 ↔ 舞台通訊協定，未來外部投稿作品也能直接連動遙控器。
  - CH 2099「訊號徵求中」頻道內建一鍵複製 AI 舞台創作 Prompt。

---

## 本機開發

需要 Node.js 20 以上：

```bash
npm install
npm run dev      # 啟動本機開發伺服器
npm run build    # TypeScript 檢查並建置 MPA 到 dist/
npm run preview  # 預覽建置結果
```

---

## 如何快速客製內容

1. **新增或修改頻道**：編輯 [`src/data/channels.json`](src/data/channels.json)（支援內建 3D 舞台、外部 HTTPS 網頁 `iframe`、以及 YouTube 影片連結）。
2. **修改 3D 舞台標語、應援詞與側欄亮點**：編輯 [`src/data/stageContent.json`](src/data/stageContent.json)。
3. **升級為完整共創版（Supabase / 投稿頁 / 管理後台）**：請參閱 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)。

---

## 技術架構

- **Frontend**：Vite（MPA）· React 19 · TypeScript · Zustand · Vanilla CSS
- **3D & Audio**：Three.js · `@react-three/fiber` · `@react-three/drei` · Web Audio API
- **Deploy**：GitHub Actions + GitHub Pages（`.github/workflows/deploy-pages.yml`）

---

## 授權

本專案程式碼採 [MIT License](LICENSE) 開源；設計靈感與第三方套件致謝見 [CREDITS.md](CREDITS.md)。
