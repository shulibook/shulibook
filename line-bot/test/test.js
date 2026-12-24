import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { calc, parseBirthday, replyForText, handleEvent } from "../lib/gabi.js";

const now = new Date("2026-12-24T10:00:00+08:00");
let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("✓", name); };

await test("數字基因密碼跟網站算法一樣", () => {
  assert.equal(calc([1978, 7, 12]).n, 8);
  assert.equal(calc([1978, 7, 12]).text, "1+9+7+8+7+1+2 = 35 → 3+5 = 8");
  assert.equal(calc([7, 12, 2027]).n, 3);
  assert.equal(calc([7, 12, 2026]).n, 2);
});

await test("看得懂各種生日寫法", () => {
  for (const s of ["19780712", "1978/7/12", "1978-07-12", "1978.7.12", "1978年7月12日", "１９７８０７１２", "我的生日是 1978/07/12 喔"]) {
    assert.deepEqual(parseBirthday(s, now), { y: 1978, m: 7, d: 12 }, s);
  }
  assert.deepEqual(parseBirthday("19780231", now), { invalid: true });
  assert.deepEqual(parseBirthday("2030/1/1", now), { invalid: true });
  assert.equal(parseBirthday("0912345678", now), null);
  assert.equal(parseBirthday("你好", now), null);
});

await test("傳生日會回數字和兩年流年", () => {
  const [m] = replyForText("19780712", now);
  assert.match(m.text, /數字基因密碼：8/);
  assert.match(m.text, /2026 流年：2/);
  assert.match(m.text, /2027 流年：3/);
  assert.ok(m.quickReply.items.length === 3);
  console.log("\n" + m.text + "\n");
});

await test("關鍵字回覆", () => {
  assert.match(replyForText("預約諮詢", now)[0].text, /親自回覆/);
  assert.match(replyForText("算數字", now)[0].text, /19780712/);
  assert.match(replyForText("認識惠姐", now)[0].text, /instagram\.com\/shulibook/);
  assert.match(replyForText("嘎逼", now)[0].text, /小管家/);
  assert.match(replyForText("你好", now)[0].text, /我是嘎逼/);
  assert.match(replyForText("19780231", now)[0].text, /看不懂/);
});

await test("一般聊天嘎逼不插嘴，留給惠姐回", () => {
  assert.equal(replyForText("惠姐我下週二可以嗎", now), null);
  assert.equal(replyForText("謝謝", now), null);
});

await test("加好友會收到歡迎訊息", () => {
  assert.match(handleEvent({ type: "follow" }, now)[0].text, /我是嘎逼/);
  assert.equal(handleEvent({ type: "message", message: { type: "sticker" } }, now), null);
});

await test("webhook：驗證簽章並回覆 LINE", async () => {
  process.env.LINE_CHANNEL_SECRET = "test-secret";
  process.env.LINE_CHANNEL_ACCESS_TOKEN = "test-token";
  const calls = [];
  globalThis.fetch = async (url, opts) => { calls.push({ url, opts }); return new Response("{}"); };
  const { POST, GET } = await import("../api/webhook.js");

  const body = JSON.stringify({ events: [{ type: "message", replyToken: "r1", message: { type: "text", text: "1978/7/12" } }] });
  const sig = createHmac("sha256", "test-secret").update(body).digest("base64");
  const ok = await POST(new Request("https://x/api/webhook", { method: "POST", body, headers: { "x-line-signature": sig } }));
  assert.equal(ok.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.line.me/v2/bot/message/reply");
  assert.equal(calls[0].opts.headers.Authorization, "Bearer test-token");
  const sent = JSON.parse(calls[0].opts.body);
  assert.equal(sent.replyToken, "r1");
  assert.match(sent.messages[0].text, /數字基因密碼：8/);

  const bad = await POST(new Request("https://x/api/webhook", { method: "POST", body, headers: { "x-line-signature": "nope" } }));
  assert.equal(bad.status, 401);
  assert.equal(calls.length, 1);

  // LINE 後台按「驗證」時會送空的 events
  const empty = JSON.stringify({ events: [] });
  const vsig = createHmac("sha256", "test-secret").update(empty).digest("base64");
  assert.equal((await POST(new Request("https://x", { method: "POST", body: empty, headers: { "x-line-signature": vsig } }))).status, 200);
  assert.match(await GET().text(), /嘎逼上班中/);
});

console.log(`\n全部 ${passed} 項測試通過`);
