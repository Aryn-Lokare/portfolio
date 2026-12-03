import { NextRequest, NextResponse } from "next/server";
import {
  addGuestbookEntry,
  getGuestbookEntries,
  isDatabaseConfigured,
} from "@/db";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      persisted: false,
      entries: [
        {
          id: 1,
          author: "aryan",
          note: "Welcome to my terminal portfolio! Type /help or ? to explore.",
          created_at: new Date().toISOString(),
        },
      ],
    });
  }

  try {
    const entries = await getGuestbookEntries(12);
    return NextResponse.json({ persisted: true, entries });
  } catch (error) {
    console.error("Guestbook GET error:", error);
    return NextResponse.json(
      { error: "Failed to load guestbook entries." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const author = String(body?.author ?? "visitor").trim().slice(0, 80) || "visitor";
    const note = String(body?.note ?? "").trim();

    if (!note || note.length < 2 || note.length > 280) {
      return NextResponse.json(
        { error: "Note must be between 2 and 280 characters." },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        persisted: false,
        entry: {
          id: Date.now(),
          author,
          note,
          created_at: new Date().toISOString(),
        },
        message:
          "Preview mode: configure DATABASE_URL in .env.local to persist guestbook notes in Neon DB.",
      });
    }

    const entry = await addGuestbookEntry(author, note);
    return NextResponse.json({ persisted: true, entry }, { status: 201 });
  } catch (error) {
    console.error("Guestbook POST error:", error);
    return NextResponse.json(
      { error: "Failed to save guestbook note." },
      { status: 500 }
    );
  }
}
