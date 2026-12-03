import { NextResponse, connection } from "next/server";
import { getTerminalStats, isDatabaseConfigured } from "@/db";

export async function GET() {
  await connection();
  const configured = isDatabaseConfigured();
  if (!configured) {
    return NextResponse.json({
      ok: true,
      dbConnected: false,
      provider: "local-fallback",
      message: "Set DATABASE_URL in .env.local to connect Neon PostgreSQL",
      stats: {
        totalCommands: 0,
        totalMessages: 0,
        totalGuestbook: 0,
        topCommands: [],
      },
    });
  }

  try {
    const stats = await getTerminalStats();
    return NextResponse.json({
      ok: true,
      dbConnected: true,
      provider: "neon",
      message: "Connected to Neon PostgreSQL",
      stats,
    });
  } catch (error) {
    console.error("Neon health check failed:", error);
    return NextResponse.json(
      {
        ok: false,
        dbConnected: false,
        provider: "neon-error",
        message: "Failed to connect to Neon PostgreSQL",
      },
      { status: 500 }
    );
  }
}
