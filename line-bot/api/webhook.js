import { handleEvent } from "../lib/gabi.js";
import { reply, verifySignature } from "../lib/line.js";

// 用瀏覽器打開這個網址，看到這行字就代表嘎逼有在運作
export function GET() {
  return new Response("嘎逼上班中 🐾", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export async function POST(request) {
  const secret = process.env.LINE_CHANNEL_SECRET;
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!secret || !token) return new Response("Missing LINE settings", { status: 500 });

  const raw = await request.text();
  if (!verifySignature(raw, request.headers.get("x-line-signature"), secret)) {
    return new Response("Bad signature", { status: 401 });
  }

  let body;
  try { body = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }

  await Promise.all(
    (body.events || []).map(async (event) => {
      const messages = handleEvent(event);
      if (messages && event.replyToken) await reply(event.replyToken, messages, token);
    })
  );
  return new Response("OK");
}
