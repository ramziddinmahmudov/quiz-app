import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  try {
    const { score, total } = await req.json();

    if (typeof score !== "number" || typeof total !== "number") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID; // could be group or user id
    const jwtSecret = process.env.JWT_SECRET;

    if (!botToken || !chatId) {
      return NextResponse.json({ error: "Telegram is not configured" }, { status: 500 });
    }
    if (!jwtSecret) {
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    let username: string | undefined = undefined;
    let role: string | undefined = undefined;

    if (token) {
      try {
        const decoded = jwt.verify(token, jwtSecret) as { username?: string; role?: string };
        username = decoded.username;
        role = decoded.role;
      } catch {
        // ignore invalid token; still send generic message
      }
    }

    const name = username ? `@${username}` : "Unknown user";
    const roleSuffix = role ? ` (role: ${role})` : "";
    const text = `Quiz finished\nUser: ${name}${roleSuffix}\nScore: ${score} / ${total} (${Math.round((score/total)*100)}%)`;

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });

    if (!tgRes.ok) {
      const errText = await tgRes.text();
      return NextResponse.json({ error: "Failed to send to Telegram", details: errText }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
