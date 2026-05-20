# PTT Email Mode 📧

把 [PTT 網頁版](https://www.ptt.cc/bbs/) 偽裝成 Gmail 信箱介面的瀏覽器擴充功能。

> 上班偷看 PTT 的安心神器。老闆走過來？看起來只是在收信。😏

![screenshot placeholder](docs/screenshot.png)

---

## 功能

- **信件列表** — 文章列表變成 Gmail 收件匣，作者、標題、日期一目了然
- **推文 badge** — 爆文顯示 🔥，推/噓用顏色區分
- **文章內頁** — 文章變成一封郵件，推文變成回覆討論串，作者顯示為 `user@ptt.cc`
- **夜間模式** — 深色介面，加班護眼
- **外掛開關** — 一鍵切換回原始 PTT，不留痕跡

---

## 安裝（開發者模式）

1. 下載或 clone 這個 repo

```bash
git clone https://github.com/your-username/ptt-email-disguise.git
```

2. 開啟 Chrome，前往 `chrome://extensions/`
3. 右上角開啟**開發人員模式**
4. 點擊**載入未封裝項目**，選擇 `ptt-email-disguise` 資料夾
5. 前往任意 PTT 看板頁面，例如：
   - https://www.ptt.cc/bbs/Stock/index.html
   - https://www.ptt.cc/bbs/Gossiping/index.html

---

## 使用方式

點擊瀏覽器右上角的 **✉️ PTT Email Mode** 圖示，可以：

| 選項 | 說明 |
|------|------|
| 外掛開關 | 關閉後 PTT 恢復原始樣式，重新整理後生效 |
| 夜間模式 | 切換深色介面，重新整理後生效 |

---

## 檔案結構

```
ptt-email-disguise/
├── manifest.json   # 擴充功能設定（Manifest V3）
├── content.js      # 主邏輯：解析 PTT DOM，產生 Email UI
├── style.css       # Email 介面樣式
├── popup.html      # 點擊圖示後的控制面板 UI
└── popup.js        # 控制面板邏輯（讀寫 chrome.storage）
```

---

## 支援頁面

| URL 格式 | 說明 |
|----------|------|
| `/bbs/*/index*.html` | 看板文章列表 |
| `/bbs/*/M.*.html` | 文章內頁 |

---

## 技術細節

- Manifest V3
- 使用 `chrome.storage.sync` 儲存設定（開關狀態、夜間模式）
- 不收集任何使用者資料，不對外發送任何請求
- 所有樣式動態注入，外掛關閉時完全不影響原始頁面

---

## 已知限制

- 切換開關或夜間模式後需要**重新整理頁面**才會生效
- 僅支援 `www.ptt.cc` 網頁版，不支援 Telnet 模式
- 目前僅測試於 Chrome；Edge 應可正常使用

---

## 授權

MIT License
