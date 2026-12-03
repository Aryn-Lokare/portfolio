import crypto from "node:crypto";
import dns from "node:dns/promises";

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "guerrillamail.com",
  "guerrillamailblock.com",
  "yopmail.com",
  "trashmail.com",
  "sharklasers.com",
  "throwawaymail.com",
  "getnada.com",
  "dispostable.com",
  "maildrop.cc",
  "fakeinbox.com",
  "mintemail.com",
  "mohmal.com",
  "emailondeck.com",
  "spamgourmet.com",
  "example.com",
  "test.com",
]);

const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 3;
const rateBuckets = new Map<string, number[]>();

function getSecret(): string {
  return (
    process.env.CONTACT_SECRET ||
    process.env.DATABASE_URL ||
    "aryan-portfolio-contact-guard-v1"
  );
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

export function createChallenge() {
  const a = crypto.randomInt(3, 15);
  const b = crypto.randomInt(2, 12);
  const answer = a + b;
  const issuedAt = Date.now();
  const payload = `${answer}.${issuedAt}`;
  const sig = signPayload(payload);
  return {
    question: `${a} + ${b}`,
    token: `${payload}.${sig}`,
  };
}

export function verifyChallenge(
  token: string,
  userAnswer: string
): { ok: boolean; reason?: string } {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return { ok: false, reason: "Invalid verification token. Please refresh." };
  }
  const [expectedAnswer, issuedAtStr, sig] = parts;
  const payload = `${expectedAnswer}.${issuedAtStr}`;
  const expectedSig = signPayload(payload);

  if (
    sig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
  ) {
    return { ok: false, reason: "Verification signature mismatch. Please refresh." };
  }

  const issuedAt = Number(issuedAtStr);
  const ageMs = Date.now() - issuedAt;
  if (!Number.isFinite(issuedAt) || ageMs > 20 * 60 * 1000) {
    return { ok: false, reason: "Verification expired. Please refresh the challenge." };
  }
  if (ageMs < 1500) {
    return { ok: false, reason: "Submitted too quickly. Please take a moment and retry." };
  }

  if (userAnswer.trim() !== expectedAnswer) {
    return { ok: false, reason: "Incorrect verification answer. Please try again." };
  }

  return { ok: true };
}

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) ?? []).filter(
    (t) => now - t < RATE_WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

export async function verifyEmailDomain(
  email: string
): Promise<{ ok: boolean; reason?: string }> {
  const domain = email.split("@")[1]?.toLowerCase().trim();
  if (!domain) {
    return { ok: false, reason: "Invalid email domain." };
  }

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      ok: false,
      reason: "Disposable or temporary email addresses are not accepted.",
    };
  }

  try {
    const mxPromise = dns.resolveMx(domain);
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("MX_TIMEOUT")), 3000)
    );
    const records = await Promise.race([mxPromise, timeoutPromise]);
    if (!records || records.length === 0) {
      return {
        ok: false,
        reason: `Email domain "${domain}" cannot receive mail (no MX records).`,
      };
    }
    return { ok: true };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOTFOUND" || code === "ENODATA") {
      return {
        ok: false,
        reason: `Email domain "${domain}" does not appear to exist.`,
      };
    }
    // If DNS times out in offline/sandboxed environments, don't falsely block valid users
    return { ok: true };
  }
}

export function isSpamMessage(message: string): string | null {
  if (message.length < 15) {
    return "Please write a brief, genuine message (at least 15 characters).";
  }
  if (/(.)\1{9,}/.test(message)) {
    return "Message looks like repeated characters. Please write a genuine note.";
  }
  const urlCount = (message.match(/https?:\/\//gi) ?? []).length;
  if (urlCount >= 3) {
    return "Too many links in message.";
  }
  return null;
}
