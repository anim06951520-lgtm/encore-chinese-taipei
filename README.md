# 中華台北安可大舞台｜ENCORE CHINESE TAIPEI

復古電視轉台 × 3D 互動派對舞台展示平台（預留完整共創擴充架構），自動部署於 GitHub Pages。

### 立即線上體驗
- 📺 **[打開中華台北安可大舞台（首頁電視大廳 · 預設 CH 2027 巨蛋派對）](https://anim06951520-lgtm.github.io/encore-chinese-taipei/)**
- 🏛️ **[獨立開啟：第五屆華仁尾牙・復古司令台場景](https://anim06951520-lgtm.github.io/encore-chinese-taipei/stage/?scene=rostrum&troupe=all)**
- 🏟️ **[獨立開啟：3D 巨蛋派對主舞台](https://anim06951520-lgtm.github.io/encore-chinese-taipei/stage/)**

---

## 專案特色

- **電視轉台大廳（`/`）**：復古走廊開場過場（支援「打開電視」快速推鏡，以及「從頭看開場」看木頭電視 → 映像管 → 液晶電視一路進化推進滿版）、漂浮實體感遙控器、鍵盤快捷鍵（`←` `→` 轉台、`G` 頻道總覽、`I` 節目資訊、`M` 靜音、`R` 收合遙控器）、轉台雜訊與關機彩蛋。
- **雙場景 3D 互動舞台（`/stage/`）**：
  - **巨蛋派對**：3D 巨蛋舞台、LED 巨幕、掃描光束、五彩應援燈海、召喚吉祥物與全員大舞團、Web Audio 即時合成 124 BPM 節拍與安可彩帶噴發。
  - **第五屆華仁尾牙・復古司令台**：亮色晴空下的解嚴前經典公共集會司令台，含由右至左「第五屆華仁尾牙」深紅金流蘇垂簾、布幕前中央大國旗與等寬國父遺像／遺囑示意匾額、兩旁 6 面立式下垂國旗，以及台下 260 支青天白日滿地紅手搖旗海。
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
npm run lint     # oxlint 程式碼檢查
npm run build    # TypeScript 檢查並建置 MPA 到 dist/
npm run preview  # 預覽建置結果
```

---

## 如何快速客製內容

1. **新增或修改頻道**：編輯 [`src/data/channels.json`](src/data/channels.json)（支援內建 3D 舞台、外部 HTTPS 網頁 `iframe`、以及 YouTube 影片連結）。
2. **修改開場過場時代文案**：編輯 [`src/data/introMontage.json`](src/data/introMontage.json)。
3. **修改 3D 舞台標語、應援詞與側欄亮點**：編輯 [`src/data/stageContent.json`](src/data/stageContent.json)。
4. **專案完整大綱與升級完整共創版指南**：請參閱 [`AGENTS.md`](AGENTS.md) 與 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)。

---

## 技術架構

- **Frontend**：Vite（MPA）· React 19 · TypeScript · Zustand · Vanilla CSS
- **3D & Audio**：Three.js · `@react-three/fiber` · `@react-three/drei` · Web Audio API
- **Deploy**：GitHub Actions + GitHub Pages（`.github/workflows/deploy-pages.yml`）

---

## 授權

本專案程式碼採 [MIT License](LICENSE) 開源；設計靈感與第三方套件致謝見 [CREDITS.md](CREDITS.md)。
