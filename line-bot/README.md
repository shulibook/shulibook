# 嘎逼 🐾 惠姐的 LINE 小管家

嘎逼住在 LINE 官方帳號裡，會自動幫客人：

| 客人傳 | 嘎逼回 |
|---|---|
| 加入好友 | 自我介紹＋三個快速按鈕（算我的數字／預約諮詢／認識惠姐） |
| 國曆生日（19780712、1978/7/12、1978年7月12日…） | 數字基因密碼＋今年和明年的流年＋算法 |
| 預約、諮詢、解讀 | 請客人留下生日、想問的方向、方便的時間，由惠姐親自回覆 |
| 算數字、流年、數字基因 | 請客人傳生日 |
| 認識惠姐 | 惠姐介紹＋IG＋網站連結 |
| 嘎逼、你好、哈囉、選單 | 自我介紹和選單 |
| 其他一般聊天 | **不回**，留給惠姐自己回，避免打擾 |

算法跟網站完全一樣。要改文字，改 `lib/gabi.js`；要改名字或連結，改 `lib/config.js`。

---

## 上線步驟（第一次設定，用電腦比較方便，約 20 分鐘）

### 一、打開 LINE 官方帳號的 Messaging API
1. 打開 [LINE Official Account Manager](https://manager.line.biz)，選你的官方帳號
2. 右上角「設定」→ 左邊「Messaging API」→「啟用 Messaging API」
3. 第一次會要你建立「服務提供者」，名稱填「惠姐」就可以
4. 到 [LINE Developers](https://developers.line.biz/console/) 登入，點進剛剛的服務提供者和官方帳號頻道，抄下兩個資料：
   - **Basic settings** 分頁 →「Channel secret」
   - **Messaging API** 分頁 → 最下面「Channel access token」→ 按「Issue」產生

> 這兩串是密碼，不要貼到聊天室或公開的地方。

### 二、把嘎逼放到 Vercel（免費）
1. 打開 [vercel.com](https://vercel.com)，選「Sign Up」→「Continue with GitHub」（選免費的 Hobby 方案）
2. 按「Add New…」→「Project」→ 找到 `shulibook/shulibook` 按「Import」
   （找不到的話，按「Adjust GitHub App Permissions」允許 Vercel 讀這個儲存庫）
3. 設定畫面：
   - **Root Directory**：按「Edit」選 `line-bot`
   - **Framework Preset**：Other
   - **Environment Variables** 加兩個：
     - `LINE_CHANNEL_SECRET` ＝ 剛剛的 Channel secret
     - `LINE_CHANNEL_ACCESS_TOKEN` ＝ 剛剛的 Channel access token
4. 按「Deploy」
5. 專案的 **Settings → Git → Production Branch** 改成 `claude/pensive-darwin-27z23r`，存檔後到「Deployments」按「Redeploy」
6. 用瀏覽器打開 `https://你的專案名稱.vercel.app/api/webhook`，看到「**嘎逼上班中 🐾**」就成功了

### 三、把 LINE 接到嘎逼
1. 回到 LINE Developers →「Messaging API」分頁
2. **Webhook URL** 填 `https://你的專案名稱.vercel.app/api/webhook` → 按「Update」→ 按「Verify」，出現「Success」
3. 打開「**Use webhook**」
4. 回到 LINE Official Account Manager →「設定」→「回應設定」：
   - **聊天**：開（惠姐才能自己回客人）
   - **Webhook**：開
   - **自動回應訊息**：關（不然客人會同時收到兩則回覆）
   - **加入好友的歡迎訊息**：關（嘎逼會自己打招呼）

### 四、測試
用手機加你的官方帳號好友，傳 `19780712`，嘎逼回數字就完成了 🎉

---

## 開發者用
```bash
cd line-bot
npm test   # 不用網路、不用 LINE 帳號就能測
```
