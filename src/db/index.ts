import { neon } from "@neondatabase/serverless";

let schemaInitialized = false;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  return neon(url);
}

export async function ensureSchema() {
  if (!isDatabaseConfigured() || schemaInitialized) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(255) NOT NULL,
      purpose VARCHAR(60) NOT NULL DEFAULT 'General',
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    ALTER TABLE contact_messages
    ADD COLUMN IF NOT EXISTS purpose VARCHAR(60) NOT NULL DEFAULT 'General'
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS guestbook_entries (
      id SERIAL PRIMARY KEY,
      author VARCHAR(80) NOT NULL,
      note VARCHAR(280) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS command_logs (
      id SERIAL PRIMARY KEY,
      command VARCHAR(100) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  schemaInitialized = true;
}

export async function saveContactMessage(input: {
  name: string;
  email: string;
  purpose: string;
  message: string;
}) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO contact_messages (name, email, purpose, message)
    VALUES (${input.name}, ${input.email}, ${input.purpose}, ${input.message})
    RETURNING id, name, email, purpose, created_at
  `;
  return rows[0];
}

export interface GuestbookEntry {
  id: number;
  author: string;
  note: string;
  created_at: string;
}

export async function getGuestbookEntries(limit = 10): Promise<GuestbookEntry[]> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, author, note, created_at
    FROM guestbook_entries
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
  return rows as GuestbookEntry[];
}

export async function addGuestbookEntry(author: string, note: string): Promise<GuestbookEntry> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO guestbook_entries (author, note)
    VALUES (${author}, ${note})
    RETURNING id, author, note, created_at
  `;
  return rows[0] as GuestbookEntry;
}

export async function logCommand(command: string) {
  if (!isDatabaseConfigured()) return;
  await ensureSchema();
  const sql = getSql();
  await sql`
    INSERT INTO command_logs (command)
    VALUES (${command.slice(0, 100)})
  `;
}

export async function getTerminalStats() {
  if (!isDatabaseConfigured()) {
    return {
      totalCommands: 0,
      totalMessages: 0,
      totalGuestbook: 0,
      topCommands: [] as { command: string; count: number }[],
    };
  }
  await ensureSchema();
  const sql = getSql();
  const [cmdCount, msgCount, gbCount, topCmds] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count FROM command_logs`,
    sql`SELECT COUNT(*)::int AS count FROM contact_messages`,
    sql`SELECT COUNT(*)::int AS count FROM guestbook_entries`,
    sql`
      SELECT command, COUNT(*)::int AS count
      FROM command_logs
      GROUP BY command
      ORDER BY count DESC
      LIMIT 5
    `,
  ]);
  return {
    totalCommands: cmdCount[0]?.count ?? 0,
    totalMessages: msgCount[0]?.count ?? 0,
    totalGuestbook: gbCount[0]?.count ?? 0,
    topCommands: topCmds as { command: string; count: number }[],
  };
}
