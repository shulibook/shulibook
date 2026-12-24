import { createHmac, timingSafeEqual } from "node:crypto";

/** 確認訊息真的是 LINE 傳來的 */
export function verifySignature(rawBody, signature, channelSecret) {
  if (!signature || !channelSecret) return false;
  const expected = createHmac("sha256", channelSecret).update(rawBody).digest();
  let given;
  try { given = Buffer.from(signature, "base64"); } catch { return false; }
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function reply(replyToken, messages, accessToken) {
  const res = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ replyToken, messages })
  });
  if (!res.ok) console.error("LINE reply failed", res.status, await res.text());
  return res.ok;
}
