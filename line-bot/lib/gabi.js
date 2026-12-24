import { CONFIG } from "./config.js";

const { botName: BOT, ownerName: OWNER } = CONFIG;

/* ---------- 數字計算（跟網站一樣的算法） ---------- */
const digits = (s) => String(s).split("").map(Number);

function reduce(n) {
  const steps = [];
  while (n > 9) {
    const ds = digits(n);
    n = ds.reduce((a, b) => a + b, 0);
    steps.push(ds.join("+") + " = " + n);
  }
  return { n, steps };
}

export function calc(parts) {
  const ds = parts.flatMap(digits);
  const sum = ds.reduce((a, b) => a + b, 0);
  const r = reduce(sum);
  const text = ds.join("+") + " = " + sum + (r.steps.length ? " → " + r.steps.join(" → ") : "");
  return { n: r.n, text };
}

/* ---------- 生日辨識 ---------- */
const toHalfWidth = (s) =>
  s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));

export function currentYear(now = new Date()) {
  return Number(new Intl.DateTimeFormat("en", { timeZone: CONFIG.timeZone, year: "numeric" }).format(now));
}

/** 從訊息找出國曆生日，例如 19780712、1978/7/12、1978-07-12、1978年7月12日 */
export function parseBirthday(text, now = new Date()) {
  const t = toHalfWidth(String(text)).trim();
  let m = t.match(/(?:^|\D)(19\d{2}|20\d{2})(\d{2})(\d{2})(?:\D|$)/);
  if (!m) m = t.match(/(19\d{2}|20\d{2})\s*[\/\-.年\s]\s*(\d{1,2})\s*[\/\-.月\s]\s*(\d{1,2})\s*日?/);
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > new Date(y, mo, 0).getDate()) return { invalid: true };
  if (y > currentYear(now)) return { invalid: true };
  return { y, m: mo, d };
}

/* ---------- 回覆內容 ---------- */
const quickReply = {
  items: [
    { type: "action", action: { type: "message", label: "🔢 算我的數字", text: "算數字" } },
    { type: "action", action: { type: "message", label: "💛 預約諮詢", text: "預約諮詢" } },
    { type: "action", action: { type: "message", label: "🙋 認識惠姐", text: "認識惠姐" } }
  ]
};
const msg = (text, withMenu = false) => (withMenu ? { type: "text", text, quickReply } : { type: "text", text });

export function welcomeMessages() {
  return [
    msg(
      `哈囉～我是${BOT} 🐾\n${OWNER}的 LINE 小管家！\n\n` +
        `把你的國曆生日傳給我（例如 19780712），${BOT}馬上幫你算出「數字基因密碼」和「流年」✨\n\n` +
        `想預約${OWNER}一對一解讀，點下面的「預約諮詢」就可以囉！`,
      true
    )
  ];
}

export function birthdayResult({ y, m, d }, now = new Date()) {
  const lp = calc([y, m, d]);
  const thisYear = currentYear(now);
  const years = [thisYear, thisYear + 1];
  const lines = years.map((yr) => {
    const py = calc([m, d, yr]);
    return `📅 ${yr} 流年：${py.n}\n　${py.text}`;
  });
  return [
    msg(
      `✨ ${BOT}幫你算好囉！\n生日：${y}/${m}/${d}\n\n` +
        `🔢 數字基因密碼：${lp.n}\n　${lp.text}\n\n` +
        lines.join("\n\n") +
        `\n\n想知道這些數字對你的職場代表什麼？該衝還是該蹲？\n點「預約諮詢」，讓${OWNER}一對一幫你解讀 💛`,
      true
    )
  ];
}

function bookingMessages() {
  return [
    msg(
      `好的！${BOT}幫你轉告${OWNER} 💛\n\n請直接在這裡留下：\n` +
        `1️⃣ 你的國曆生日\n2️⃣ 想問的方向（轉職、升遷、創業、人際…）\n3️⃣ 方便聯絡的時間\n\n` +
        `${OWNER}看到會親自回覆你喔！`
    )
  ];
}

function aboutMessages() {
  return [
    msg(
      `${OWNER}是 30 年資深業務主管，每月達標千萬業績，已協助 100+ 學員找到人生下一步。\n\n` +
        `現在用「數字基因密碼」幫職場人看懂自己、抓準時機，不要再把人生交給別人 ✨\n\n` +
        `📷 IG：https://www.instagram.com/${CONFIG.igHandle}/\n🔢 免費算數字：${CONFIG.website}`,
      true
    )
  ];
}

const ASK_BIRTHDAY = () => [msg(`請傳你的國曆生日給${BOT}，例如：\n19780712\n或 1978/7/12 🎂`)];

/**
 * 依照收到的文字決定回覆；回傳 null 代表嘎逼不出聲，
 * 讓惠姐自己在 LINE 官方帳號後台回覆（避免打擾正常聊天）。
 */
export function replyForText(text, now = new Date()) {
  const t = toHalfWidth(String(text)).trim();
  const bd = parseBirthday(t, now);
  if (bd && bd.invalid) return [msg(`嗯…${BOT}看不懂這個日期 🤔\n請再傳一次國曆生日，例如：19780712`)];
  if (bd) return birthdayResult(bd, now);

  if (/預約|諮詢|解讀|約時間/.test(t)) return bookingMessages();
  if (/算數字|算我的|數字基因|流年|生命靈數|靈數/.test(t)) return ASK_BIRTHDAY();
  if (/認識惠姐|關於惠姐|惠姐是誰|老師是誰/.test(t)) return aboutMessages();
  if (new RegExp(`^(${BOT}|你是誰)[?？!！]*$`).test(t)) {
    return [msg(`我是${BOT} 🐾 ${OWNER}的 LINE 小管家！\n可以幫你算數字基因密碼、帶你預約諮詢喔～`, true)];
  }
  if (/^(你好|您好|哈囉|哈啰|嗨|hi|hello|hey|選單|menu|help|幫助|開始)[!！~～。.]*$/i.test(t)) {
    return welcomeMessages();
  }
  return null;
}

/** 處理一個 LINE webhook event，回傳要回覆的訊息（或 null） */
export function handleEvent(event, now = new Date()) {
  if (event.type === "follow") return welcomeMessages();
  if (event.type === "message" && event.message?.type === "text") return replyForText(event.message.text, now);
  return null;
}
