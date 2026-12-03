import { NextRequest, NextResponse } from "next/server";
import { getTerminalStats, isDatabaseConfigured, logCommand } from "@/db";

export async function GET() {
  try {
    const stats = await getTerminalStats();
    return NextResponse.json({
      dbConnected: isDatabaseConfigured(),
      stats,
    });
  } catch (error) {
    console.error("Telemetry GET error:", error);
    return NextResponse.json({ dbConnected: false, stats: null }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const command = String(body?.command ?? "").trim();
    if (!command) {
      return NextResponse.json({ logged: false }, { status: 400 });
    }
    await logCommand(command);
    return NextResponse.json({ logged: isDatabaseConfigured() });
  } catch {
    return NextResponse.json({ logged: false });
  }
}
