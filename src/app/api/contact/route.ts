import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, saveContactMessage } from "@/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const message = String(body?.message ?? "").trim();

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please provide your name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!message || message.length < 5) {
      return NextResponse.json(
        { error: "Please enter a message (at least 5 characters)." },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          saved: false,
          mode: "local-fallback",
          message:
            "Message validated! Configure DATABASE_URL in .env.local to persist contact messages to Neon DB.",
        },
        { status: 200 }
      );
    }

    const row = await saveContactMessage({ name, email, message });
    return NextResponse.json(
      {
        saved: true,
        mode: "neon",
        entry: row,
        message: "Message delivered and saved to Neon PostgreSQL!",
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
