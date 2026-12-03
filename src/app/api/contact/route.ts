import { NextRequest, NextResponse, connection } from "next/server";
import { isDatabaseConfigured, saveContactMessage } from "@/db";
import {
  checkRateLimit,
  createChallenge,
  isSpamMessage,
  verifyChallenge,
  verifyEmailDomain,
} from "@/lib/contact-guard";

const ALLOWED_PURPOSES = new Set([
  "Project Collaboration",
  "Hiring / Role",
  "Consulting / Freelance",
  "General Inquiry",
]);

export async function GET() {
  await connection();
  return NextResponse.json(createChallenge());
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 1. Honeypot check (automated bots fill hidden fields)
    const honeypot = String(body?.website ?? "").trim();
    if (honeypot.length > 0) {
      return NextResponse.json(
        { error: "Submission rejected." },
        { status: 400 }
      );
    }

    // 2. Rate limiting per IP
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    if (!checkRateLimit(`ip:${ip}`)) {
      return NextResponse.json(
        { error: "Too many messages sent recently. Please try again later." },
        { status: 429 }
      );
    }

    // 3. Signed human verification challenge + timing check
    const token = String(body?.challengeToken ?? "");
    const answer = String(body?.challengeAnswer ?? "");
    const challengeCheck = verifyChallenge(token, answer);
    if (!challengeCheck.ok) {
      return NextResponse.json(
        { error: challengeCheck.reason },
        { status: 400 }
      );
    }

    // 4. Field validation
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const purposeRaw = String(body?.purpose ?? "General Inquiry").trim();
    const purpose = ALLOWED_PURPOSES.has(purposeRaw)
      ? purposeRaw
      : "General Inquiry";
    const message = String(body?.message ?? "").trim();

    if (!name || name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { error: "Please provide your real name (2–120 characters)." },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // 5. Disposable email block + DNS MX record verification
    const domainCheck = await verifyEmailDomain(email);
    if (!domainCheck.ok) {
      return NextResponse.json(
        { error: domainCheck.reason },
        { status: 400 }
      );
    }

    // 6. Message quality / anti-spam check
    const spamReason = isSpamMessage(message);
    if (spamReason) {
      return NextResponse.json({ error: spamReason }, { status: 400 });
    }

    if (!checkRateLimit(`email:${email}`)) {
      return NextResponse.json(
        { error: "You recently sent a message. Please wait before sending another." },
        { status: 429 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          saved: false,
          mode: "local-fallback",
          message:
            "Verified! Configure DATABASE_URL in .env.local to persist contact messages to Neon DB.",
        },
        { status: 200 }
      );
    }

    const row = await saveContactMessage({ name, email, purpose, message });
    return NextResponse.json(
      {
        saved: true,
        mode: "neon",
        entry: row,
        message: "Verified & delivered to Aryan (saved to Neon PostgreSQL)!",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact POST error:", error);
    return NextResponse.json(
      { error: "Unable to send message right now. Please try again." },
      { status: 500 }
    );
  }
}
