# Taistock Frontend (範例)

這是一個簡單的 React + Vite 範例，模擬你提供畫面風格的側邊選單與清單，並支援在 textbox 輸入股票代號後新增到列表。

快速啟動：

```bash
cd frontend
npm install
npm run dev
```

開啟 `http://127.0.0.1:5173`（Vite 預設）即可看到頁面。若要打包：`npm run build`。

檔案：
- `src/`：React 原始碼
- `index.html`：入口

備註：此為前端示範，不會自動呼叫後端 API。你可以在 `StockList` 或新增元件時把資料與 `main.py` 的 API 串接。
