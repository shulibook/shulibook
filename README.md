# 數字基因密碼職場解讀網站

輸入生日，算出數字基因密碼（職場天賦）與流年（職場策略），放在 IG 自介連結使用。

## 修改你的資料
打開 `index.html`，找到最下方的 `CONFIG`：

```js
const CONFIG = {
  igHandle: "your_ig_id",       // 你的 IG 帳號（不含 @）
  brandName: "懂職場的靈數老師",  // 你的品牌名稱
  defaultYear: 2027              // 預設顯示哪一年的流年
};
```

預約按鈕會開啟 IG 私訊，數字的解讀留在一對一諮詢中說明。

## 上線（GitHub Pages，免費）
1. GitHub 儲存庫 → Settings → Pages
2. Source 選「Deploy from a branch」，選這個分支與 `/ (root)`，按 Save
3. 約 1 分鐘後網址會顯示在同一頁，例如 `https://shulibook.github.io/shulibook/`
4. 把網址貼到 IG 自介的連結欄位

## 預約諮詢連結（ask.html）
網址：`https://shulibook.github.io/shulibook/ask.html`
- 先問客戶「想不想做數字基因密碼諮詢」，有 Yes / No 兩個選項
- 選 Yes → 填預約資料 → 自動整理成文字並複製 → 一鍵打開 LINE 貼上傳給你
- 選 No → 引導去免費算數字、追蹤 IG
- 想讓客戶直接跳到填單：`ask.html#yes`
- 費用、LINE ID、諮詢方向等選項，在 `ask.html` 最下方的 `CONFIG` 修改
