export interface CommandDefinition {
  command: string;
  aliases?: string[];
  description: string;
  category: "portfolio" | "interactive" | "system";
}

export const COMMAND_LIST: CommandDefinition[] = [
  {
    command: "/help",
    aliases: ["?", "help"],
    description: "List all available slash commands, @mentions, and shortcuts",
    category: "system",
  },
  {
    command: "/about",
    aliases: ["@about", "whoami"],
    description: "Read Aryan's bio, builder mindset, and leadership experience",
    category: "portfolio",
  },
  {
    command: "/projects",
    aliases: ["@projects", "ls projects"],
    description: "Explore Riyaz, Veriq, and Trellis with live site & GitHub links",
    category: "portfolio",
  },
  {
    command: "/experience",
    aliases: ["@experience", "/work"],
    description: "Proof of work — Elite Forums internship & 12+ hackathons",
    category: "portfolio",
  },
  {
    command: "/skills",
    aliases: ["/stack", "@skills", "@stack"],
    description: "Inspect Aryan's full-stack, AI, and infrastructure tech stack",
    category: "portfolio",
  },
  {
    command: "/achievements",
    aliases: ["/certs", "@certs", "@achievements"],
    description: "View diploma, hackathon finals, and internship certificates",
    category: "portfolio",
  },
  {
    command: "/contact",
    aliases: ["@contact"],
    description: "Send a message directly to Aryan (saved to Neon PostgreSQL)",
    category: "interactive",
  },
  {
    command: "/guestbook",
    aliases: ["@guestbook"],
    description: "Read or sign the visitor guestbook in Neon PostgreSQL",
    category: "interactive",
  },
  {
    command: "/clear",
    aliases: ["clear", "cls"],
    description: "Clear terminal output history",
    category: "system",
  },
];

export const MENTION_LIST = [
  { token: "@about", label: "About Aryan Lokare" },
  { token: "@projects", label: "Projects (Riyaz, Veriq & Trellis)" },
  { token: "@experience", label: "Proof of Work & Internship" },
  { token: "@skills", label: "Tech Stack & Tools" },
  { token: "@achievements", label: "Certificates & Hackathons" },
  { token: "@contact", label: "Send a Message" },
  { token: "@guestbook", label: "Visitor Guestbook" },
];

export type OutputKind =
  | "help"
  | "about"
  | "projects"
  | "experience"
  | "skills"
  | "achievements"
  | "contact"
  | "guestbook"
  | "neofetch"
  | "ls"
  | "chat";

export interface ResolvedCommand {
  kind: OutputKind;
  clear?: boolean;
  projectFilter?: string;
  guestbookNote?: string;
  chatReply?: string;
  attachedKind?: Exclude<OutputKind, "chat" | "help" | "ls">;
  telemetryName: string;
}

export function resolveInput(raw: string): ResolvedCommand {
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();

  // Clear
  if (lower === "/clear" || lower === "clear" || lower === "cls") {
    return { kind: "help", clear: true, telemetryName: "/clear" };
  }

  // Help
  if (lower === "/help" || lower === "help" || lower === "?") {
    return { kind: "help", telemetryName: "/help" };
  }

  // Unix-like shortcuts
  if (lower === "ls" || lower === "dir") {
    return { kind: "ls", telemetryName: "ls" };
  }
  if (lower === "pwd") {
    return {
      kind: "chat",
      chatReply: "~/aryans-portfolio (branch: main)",
      telemetryName: "pwd",
    };
  }
  if (lower === "neofetch") {
    return { kind: "neofetch", telemetryName: "neofetch" };
  }

  // Direct slash commands & @mentions
  if (
    lower === "/about" ||
    lower === "@about" ||
    lower === "whoami" ||
    lower === "cat about.md"
  ) {
    return { kind: "about", telemetryName: "/about" };
  }

  if (
    lower.startsWith("/projects") ||
    lower.startsWith("@projects") ||
    lower === "ls projects" ||
    lower === "cat projects.json"
  ) {
    const parts = lower.split(/\s+/);
    const filter = parts[1] && (parts[1] === "veriq" || parts[1] === "trellis") ? parts[1] : undefined;
    return {
      kind: "projects",
      projectFilter: filter,
      telemetryName: filter ? `/projects ${filter}` : "/projects",
    };
  }

  if (
    lower === "/experience" ||
    lower === "@experience" ||
    lower === "/work"
  ) {
    return { kind: "experience", telemetryName: "/experience" };
  }

  if (
    lower === "/skills" ||
    lower === "/stack" ||
    lower === "@skills" ||
    lower === "@stack"
  ) {
    return { kind: "skills", telemetryName: "/skills" };
  }

  if (
    lower === "/achievements" ||
    lower === "/certs" ||
    lower === "@achievements" ||
    lower === "@certs"
  ) {
    return { kind: "achievements", telemetryName: "/achievements" };
  }

  if (lower === "/contact" || lower === "@contact") {
    return { kind: "contact", telemetryName: "/contact" };
  }

  if (lower.startsWith("/guestbook") || lower.startsWith("@guestbook")) {
    const note = trimmed.replace(/^(\/guestbook|@guestbook)\s*/i, "").trim();
    return {
      kind: "guestbook",
      guestbookNote: note.length > 0 ? note : undefined,
      telemetryName: "/guestbook",
    };
  }

  // Conversational natural-language intent matching (Claude Code style)
  if (/\b(veriq|claim|research platform)\b/.test(lower)) {
    return {
      kind: "chat",
      chatReply:
        "Veriq is Aryan's autonomous multi-agent research platform that investigates, verifies, challenges, and scores claims into transparent, evidence-backed reports.",
      attachedKind: "projects",
      projectFilter: "veriq",
      telemetryName: "chat:veriq",
    };
  }

  if (/\b(trellis|graphrag|knowledge graph|multimodal)\b/.test(lower)) {
    return {
      kind: "chat",
      chatReply:
        "Trellis is a multimodal GraphRAG platform that connects scattered enterprise PDFs, audio, spreadsheets, and diagrams into a citation-backed knowledge graph.",
      attachedKind: "projects",
      projectFilter: "trellis",
      telemetryName: "chat:trellis",
    };
  }

  if (/\b(project|projects|work|built|build|portfolio|github)\b/.test(lower)) {
    return {
      kind: "chat",
      chatReply:
        "Here are Aryan's featured projects — Veriq (multi-agent research) and Trellis (multimodal GraphRAG):",
      attachedKind: "projects",
      telemetryName: "chat:projects",
    };
  }

  if (/\b(skill|skills|stack|tech|framework|language|next|python|langgraph|docker)\b/.test(lower)) {
    return {
      kind: "chat",
      chatReply:
        "Aryan builds end-to-end systems using Next.js, TypeScript, Tailwind CSS, Python, LangGraph, Neon PostgreSQL, Git, Docker, and Ubuntu.",
      attachedKind: "skills",
      telemetryName: "chat:skills",
    };
  }

  if (/\b(experience|proof of work|intern|internship|elite|hackathon)\b/.test(lower)) {
    return {
      kind: "chat",
      chatReply:
        "Here is Aryan's proof of work — including his Full Stack & Generative AI internship at Elite Forums and leadership across 12+ hackathons:",
      attachedKind: "experience",
      telemetryName: "chat:experience",
    };
  }

  if (/\b(cert|certificate|achievement|diploma|innova)\b/.test(lower)) {
    return {
      kind: "chat",
      chatReply:
        "Here are Aryan's academic achievements, national hackathon finals, and internship credentials:",
      attachedKind: "achievements",
      telemetryName: "chat:achievements",
    };
  }

  if (/\b(contact|reach|hire|email|message|collaborate|hello|hi|hey)\b/.test(lower)) {
    return {
      kind: "chat",
      chatReply:
        "You can reach out to Aryan directly right here in the terminal — your message will be stored in Neon PostgreSQL:",
      attachedKind: "contact",
      telemetryName: "chat:contact",
    };
  }

  if (/\b(guestbook|sign|note|leave a note)\b/.test(lower)) {
    return {
      kind: "chat",
      chatReply: "Opening the visitor guestbook backed by Neon PostgreSQL:",
      attachedKind: "guestbook",
      telemetryName: "chat:guestbook",
    };
  }

  if (/\b(about|who|aryan|bio|background|experience)\b/.test(lower)) {
    return {
      kind: "chat",
      chatReply:
        "Aryan Lokare is a Software Developer who builds things from zero — from AI agents to full-stack products.",
      attachedKind: "about",
      telemetryName: "chat:about",
    };
  }

  // Fallback helpful conversational response
  return {
    kind: "chat",
    chatReply: `I didn't recognize a specific section for "${trimmed}". Try asking about Aryan's projects (Veriq, Trellis), tech stack, achievements, or type /help to see all commands.`,
    telemetryName: "chat:unknown",
  };
}

export function resolveRoute(raw: string): string {
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();

  if (lower === "/" || lower === "/clear" || lower === "clear" || lower === "cls") {
    return "/";
  }
  if (lower === "/help" || lower === "help" || lower === "?" || lower === "ls") {
    return "/help";
  }
  if (lower === "/about" || lower === "@about" || lower === "whoami") {
    return "/about";
  }
  if (lower.startsWith("/projects") || lower.startsWith("@projects")) {
    const parts = lower.split(/\s+/);
    if (parts[1] === "veriq" || parts[1] === "trellis" || parts[1] === "riyaz") {
      return `/projects?filter=${parts[1]}`;
    }
    return "/projects";
  }
  if (lower === "/experience" || lower === "@experience" || lower === "/work") {
    return "/experience";
  }
  if (lower === "/skills" || lower === "/stack" || lower === "@skills" || lower === "@stack") {
    return "/skills";
  }
  if (lower === "/achievements" || lower === "/certs" || lower === "@achievements" || lower === "@certs") {
    return "/achievements";
  }
  if (lower === "/contact" || lower === "@contact") {
    return "/contact";
  }
  if (lower.startsWith("/guestbook") || lower.startsWith("@guestbook")) {
    return "/guestbook";
  }

  // Invalid command -> route to unknown path to render Next.js 404 page
  const slug = trimmed.replace(/^\/+/, "").split(/\s+/)[0] || "404";
  return `/${encodeURIComponent(slug)}`;
}
