"use client";

import React, { useEffect, useState } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { COMMAND_LIST, OutputKind } from "@/lib/commands";

interface OutputProps {
  kind: OutputKind;
  projectFilter?: string;
  guestbookNote?: string;
  chatReply?: string;
  attachedKind?: Exclude<OutputKind, "chat" | "help" | "ls">;
  onRunCommand: (cmd: string) => void;
}

function NextHint({
  suggestions,
  onRunCommand,
}: {
  suggestions: { cmd: string; label: string }[];
  onRunCommand: (cmd: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[rgba(253,252,252,0.12)] pt-3 text-xs text-[#9a9898]">
      <span>[→] next:</span>
      {suggestions.map((s) => (
        <button
          key={s.cmd}
          type="button"
          onClick={() => onRunCommand(s.cmd)}
          className="text-[#fdfcfc] underline decoration-[#646262] underline-offset-4 hover:text-[#007aff] hover:decoration-[#007aff] cursor-pointer"
        >
          {s.cmd} ({s.label})
        </button>
      ))}
    </div>
  );
}

export function CommandOutputRenderer({
  kind,
  projectFilter,
  guestbookNote,
  chatReply,
  attachedKind,
  onRunCommand,
}: OutputProps) {
  switch (kind) {
    case "help":
      return <HelpOutput onRunCommand={onRunCommand} />;
    case "about":
      return <AboutOutput onRunCommand={onRunCommand} />;
    case "projects":
      return <ProjectsOutput filter={projectFilter} onRunCommand={onRunCommand} />;
    case "experience":
      return <ExperienceOutput onRunCommand={onRunCommand} />;
    case "skills":
      return <SkillsOutput onRunCommand={onRunCommand} />;
    case "achievements":
      return <AchievementsOutput onRunCommand={onRunCommand} />;
    case "contact":
      return <ContactOutput />;
    case "guestbook":
      return <GuestbookOutput initialNote={guestbookNote} />;
    case "neofetch":
      return <NeofetchOutput />;
    case "ls":
      return <LsOutput onRunCommand={onRunCommand} />;
    case "chat":
      return (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-[#fdfcfc]">
            <span className="mr-2 text-[#007aff]">[*]</span>
            {chatReply}
          </p>
          {attachedKind && (
            <CommandOutputRenderer
              kind={attachedKind}
              projectFilter={projectFilter}
              onRunCommand={onRunCommand}
            />
          )}
        </div>
      );
  }
}

function HelpOutput({ onRunCommand }: { onRunCommand: (cmd: string) => void }) {
  return (
    <div className="space-y-4 text-xs sm:text-sm">
      <p className="text-[#9a9898]">
        Available commands — click any command or type it below. Plain English queries also work.
      </p>
      <div className="border border-[rgba(253,252,252,0.14)] bg-[#302c2c] p-4 space-y-2">
        {COMMAND_LIST.map((item) => (
          <div
            key={item.command}
            className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-6"
          >
            <button
              type="button"
              onClick={() => onRunCommand(item.command)}
              className="w-36 shrink-0 text-left font-bold text-[#007aff] hover:underline cursor-pointer"
            >
              {item.command}
            </button>
            <span className="text-[#fdfcfc]/90">{item.description}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-[#9a9898]">
        [+] shortcuts: <span className="text-[#fdfcfc]">Tab</span> autocomplete &middot;{" "}
        <span className="text-[#fdfcfc]">↑↓</span> history &middot;{" "}
        <span className="text-[#fdfcfc]">Ctrl+Esc</span> interrupt/clear
      </p>
    </div>
  );
}

function LsOutput({ onRunCommand }: { onRunCommand: (cmd: string) => void }) {
  const files = [
    { name: "about.md", cmd: "/about" },
    { name: "projects/", cmd: "/projects" },
    { name: "experience.log", cmd: "/experience" },
    { name: "skills.json", cmd: "/skills" },
    { name: "achievements.txt", cmd: "/achievements" },
    { name: "contact.sh", cmd: "/contact" },
    { name: "guestbook.db", cmd: "/guestbook" },
  ];
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm">
      {files.map((f) => (
        <button
          key={f.name}
          type="button"
          onClick={() => onRunCommand(f.cmd)}
          className="text-[#fdfcfc] underline decoration-[#646262] underline-offset-4 hover:text-[#007aff] cursor-pointer"
        >
          {f.name}
        </button>
      ))}
    </div>
  );
}

function AboutOutput({ onRunCommand }: { onRunCommand: (cmd: string) => void }) {
  const { profile, traits } = PORTFOLIO_DATA;
  return (
    <div className="space-y-4 text-xs sm:text-sm">
      <div className="border border-[rgba(253,252,252,0.14)] bg-[#302c2c] p-4 space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(253,252,252,0.12)] pb-2">
          <div>
            <span className="font-bold text-[#fdfcfc]">{profile.name}</span>
            <span className="ml-3 text-xs text-[#007aff]">[{profile.role}]</span>
          </div>
          <a
            href={`https://github.com/${profile.githubHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#9a9898] underline underline-offset-4 hover:text-[#fdfcfc]"
          >
            github.com/{profile.githubHandle}
          </a>
        </div>
        <p className="leading-relaxed text-[#fdfcfc]/90 pt-1">{profile.bio}</p>
      </div>

      <div className="space-y-2.5">
        {traits.map((trait) => (
          <div
            key={trait.title}
            className="border-l border-[#007aff] pl-3.5 py-0.5"
          >
            <p className="font-bold text-[#fdfcfc]">
              <span className="mr-2 text-[#007aff]">[+]</span>
              {trait.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#9a9898]">
              {trait.summary}
            </p>
          </div>
        ))}
      </div>

      <NextHint
        suggestions={[
          { cmd: "/projects", label: "see Veriq & Trellis" },
          { cmd: "/experience", label: "proof of work" },
        ]}
        onRunCommand={onRunCommand}
      />
    </div>
  );
}

function ProjectsOutput({
  filter,
  onRunCommand,
}: {
  filter?: string;
  onRunCommand: (cmd: string) => void;
}) {
  const items = filter
    ? PORTFOLIO_DATA.projects.filter((p) => p.id === filter)
    : PORTFOLIO_DATA.projects;

  const badgeColors = ["bg-[#007aff]", "bg-[#ff9f0a]", "bg-[#30d158]"];
  const tagColors = [
    "border-[#007aff]/35 bg-[#007aff]/10 text-[#fdfcfc]",
    "border-[#30d158]/35 bg-[#30d158]/10 text-[#fdfcfc]",
    "border-[#ff9f0a]/35 bg-[#ff9f0a]/10 text-[#fdfcfc]",
    "border-[rgba(253,252,252,0.18)] bg-[#302c2c] text-[#9a9898]",
  ];

  return (
    <div className="space-y-4 text-xs sm:text-sm">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((project, idx) => {
          const liveHost = project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
          const repoPath = project.githubUrl.replace(/^https?:\/\/github\.com\//, "");

          return (
            <div
              key={project.id}
              className="flex flex-col justify-between rounded-[4px] border border-[rgba(253,252,252,0.14)] bg-[#302c2c] p-2.5"
            >
              {/* Card Header Row */}
              <div className="flex items-center justify-between px-1.5 pb-2.5 pt-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-[4px] text-[11px] font-bold text-[#201d1d] ${
                      badgeColors[idx % badgeColors.length]
                    }`}
                  >
                    {project.name[0]}
                  </span>
                  <h3 className="text-sm font-bold text-[#fdfcfc]">
                    {project.name}
                  </h3>
                </div>
                <span className="text-xs text-[#9a9898]">
                  # {String(idx + 1).padStart(2, "0")}
                </span>
              </div>

              {/* Inner Inset Key-Value Panel */}
              <div className="flex-1 space-y-2.5 rounded-[4px] border border-[rgba(253,252,252,0.12)] bg-[#201d1d] p-3.5 text-xs">
                <div className="grid grid-cols-[72px_1fr] items-center gap-2">
                  <span className="text-[#9a9898]">Website</span>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit max-w-full items-center gap-1.5 truncate rounded-[4px] border border-[rgba(253,252,252,0.16)] bg-[#302c2c] px-2 py-0.5 text-[11px] text-[#fdfcfc] hover:border-[#007aff]"
                  >
                    <span className="text-[#007aff]">↗</span>
                    <span className="truncate">{liveHost}</span>
                  </a>
                </div>

                <div className="grid grid-cols-[72px_1fr] items-center gap-2">
                  <span className="text-[#9a9898]">GitHub</span>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-[#fdfcfc] underline decoration-[#646262] underline-offset-4 hover:text-[#007aff]"
                  >
                    {repoPath}
                  </a>
                </div>

                <div className="grid grid-cols-[72px_1fr] items-start gap-2">
                  <span className="text-[#9a9898]">Focus</span>
                  <span className="font-medium text-[#fdfcfc]">
                    {project.tagline}
                  </span>
                </div>

                <div className="grid grid-cols-[72px_1fr] items-start gap-2">
                  <span className="pt-0.5 text-[#9a9898]">Stack</span>
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((tech, tIdx) => (
                      <span
                        key={tech}
                        className={`rounded-[4px] border px-1.5 py-0.5 text-[10px] ${
                          tagColors[tIdx % tagColors.length]
                        }`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-[72px_1fr] items-start gap-2">
                  <span className="text-[#9a9898]">Summary</span>
                  <span className="leading-relaxed text-[#9a9898]">
                    {project.description}
                  </span>
                </div>
              </div>

              {/* Card Footer Row */}
              <div className="flex items-center justify-between px-1.5 pt-2.5 pb-0.5 text-[11px] text-[#9a9898]">
                <span>[+] {project.highlights.length} highlights</span>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#fdfcfc] underline decoration-[#646262] underline-offset-4 hover:text-[#007aff]"
                >
                  open app →
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <NextHint
        suggestions={[
          { cmd: "/experience", label: "proof of work" },
          { cmd: "/contact", label: "build something together" },
        ]}
        onRunCommand={onRunCommand}
      />
    </div>
  );
}

function ExperienceOutput({ onRunCommand }: { onRunCommand: (cmd: string) => void }) {
  return (
    <div className="space-y-4 text-xs sm:text-sm">
      <div className="space-y-3">
        {PORTFOLIO_DATA.experience.map((exp) => (
          <div
            key={exp.id}
            className="border border-[rgba(253,252,252,0.14)] bg-[#302c2c] p-4 space-y-2"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(253,252,252,0.12)] pb-2">
              <div>
                <span className="font-bold text-[#fdfcfc]">{exp.role}</span>
                <span className="ml-2 text-xs text-[#007aff]">@ {exp.organization}</span>
              </div>
              <span className="text-xs text-[#9a9898]">[{exp.period}]</span>
            </div>
            <p className="text-xs leading-relaxed text-[#9a9898]">{exp.summary}</p>
            <div className="space-y-1 pt-1">
              {exp.proof.map((item) => (
                <p key={item} className="text-xs text-[#fdfcfc]/90">
                  <span className="mr-2 text-[#007aff]">[+]</span>
                  {item}
                </p>
              ))}
            </div>
            {exp.link && (
              <div className="pt-2">
                <a
                  href={exp.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#fdfcfc] underline decoration-[#646262] underline-offset-4 hover:text-[#007aff]"
                >
                  view verification letter →
                </a>
              </div>
            )}
          </div>
        ))}
      </div>

      <NextHint
        suggestions={[
          { cmd: "/achievements", label: "my feats" },
          { cmd: "/skills", label: "tech stack" },
        ]}
        onRunCommand={onRunCommand}
      />
    </div>
  );
}

function SkillsOutput({ onRunCommand }: { onRunCommand: (cmd: string) => void }) {
  return (
    <div className="space-y-4 text-xs sm:text-sm">
      <div className="grid gap-3 sm:grid-cols-3">
        {PORTFOLIO_DATA.techStack.map((group) => (
          <div
            key={group.category}
            className="border border-[rgba(253,252,252,0.14)] bg-[#302c2c] p-3.5"
          >
            <h4 className="mb-3 border-b border-[rgba(253,252,252,0.12)] pb-1.5 text-xs font-bold text-[#007aff]">
              {group.category}
            </h4>
            <ul className="space-y-2">
              {group.items.map((item) => (
                <li key={item.name} className="text-xs">
                  <span className="font-bold text-[#fdfcfc]">
                    <span className="mr-1.5 text-[#9a9898]">[+]</span>
                    {item.name}
                  </span>
                  <p className="pl-5 text-[11px] text-[#9a9898]">{item.role}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <NextHint
        suggestions={[
          { cmd: "/projects", label: "see them in action" },
          { cmd: "/contact", label: "reach out" },
        ]}
        onRunCommand={onRunCommand}
      />
    </div>
  );
}

function AchievementsOutput({ onRunCommand }: { onRunCommand: (cmd: string) => void }) {
  return (
    <div className="space-y-4 text-xs sm:text-sm">
      <div className="divide-y divide-[rgba(253,252,252,0.12)] border border-[rgba(253,252,252,0.14)] bg-[#302c2c]">
        {PORTFOLIO_DATA.achievements.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[#007aff]">[x]</span>
                <h4 className="font-bold text-[#fdfcfc]">{item.title}</h4>
                <span className="rounded-[4px] bg-[#302c2c] px-2 py-0.5 text-[11px] text-[#fdfcfc]">
                  {item.badge}
                </span>
              </div>
              <p className="pl-6 text-xs text-[#9a9898]">{item.description}</p>
            </div>
            <a
              href={item.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 pl-6 text-xs text-[#fdfcfc] underline decoration-[#646262] underline-offset-4 hover:text-[#007aff] sm:pl-0"
            >
              certificate →
            </a>
          </div>
        ))}
      </div>

      <NextHint
        suggestions={[
          { cmd: "/guestbook", label: "leave a note" },
          { cmd: "/contact", label: "send a message" },
        ]}
        onRunCommand={onRunCommand}
      />
    </div>
  );
}

function ContactOutput() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [purpose, setPurpose] = useState("Project Collaboration");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [challengeQuestion, setChallengeQuestion] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  async function loadChallenge() {
    try {
      const res = await fetch("/api/contact");
      const data = await res.json();
      if (data?.question && data?.token) {
        setChallengeQuestion(data.question);
        setChallengeToken(data.token);
        setChallengeAnswer("");
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadChallenge();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          purpose,
          message,
          website,
          challengeToken,
          challengeAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Failed to send message.");
        return;
      }
      setStatus("success");
      setFeedback(data.message || "Message sent!");
      setName("");
      setEmail("");
      setMessage("");
      setChallengeAnswer("");
      loadChallenge();
    } catch {
      setStatus("error");
      setFeedback("Network error while sending message.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 border border-[rgba(253,252,252,0.14)] bg-[#302c2c] p-4 text-xs sm:text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(253,252,252,0.12)] pb-2 text-xs text-[#9a9898]">
        <span>
          <span className="mr-2 text-[#007aff]">[+]</span>
          POST /api/contact → Verified Inquiry
        </span>
        <span className="text-[11px] text-[#646262]">
          mx-checked &middot; anti-spam
        </span>
      </div>

      {/* Honeypot field hidden from human users */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-xs text-[#9a9898]">name</span>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your real name"
            className="w-full rounded-[4px] border border-[rgba(253,252,252,0.18)] bg-[#201d1d] px-3 py-2 text-xs text-[#fdfcfc] placeholder:text-[#646262] focus:border-[#fdfcfc] focus:outline-none"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-[#9a9898]">email (verified domain)</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-[4px] border border-[rgba(253,252,252,0.18)] bg-[#201d1d] px-3 py-2 text-xs text-[#fdfcfc] placeholder:text-[#646262] focus:border-[#fdfcfc] focus:outline-none"
          />
        </label>
      </div>

      <label className="block space-y-1">
        <span className="text-xs text-[#9a9898]">purpose</span>
        <select
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          className="w-full rounded-[4px] border border-[rgba(253,252,252,0.18)] bg-[#201d1d] px-3 py-2 text-xs text-[#fdfcfc] focus:border-[#fdfcfc] focus:outline-none"
        >
          <option value="Project Collaboration">Project Collaboration</option>
          <option value="Hiring / Role">Hiring / Role</option>
          <option value="Consulting / Freelance">Consulting / Freelance</option>
          <option value="General Inquiry">General Inquiry</option>
        </select>
      </label>

      <label className="block space-y-1">
        <span className="text-xs text-[#9a9898]">message (min 15 chars)</span>
        <textarea
          required
          minLength={15}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me about the project, role, or idea..."
          className="w-full rounded-[4px] border border-[rgba(253,252,252,0.18)] bg-[#201d1d] px-3 py-2 text-xs text-[#fdfcfc] placeholder:text-[#646262] focus:border-[#fdfcfc] focus:outline-none"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3 rounded-[4px] border border-[rgba(253,252,252,0.12)] bg-[#201d1d] px-3 py-2 text-xs">
        <span className="text-[#9a9898]">
          human check:{" "}
          <strong className="text-[#fdfcfc]">
            {challengeQuestion ? `${challengeQuestion} =` : "loading..."}
          </strong>
        </span>
        <input
          type="text"
          required
          inputMode="numeric"
          value={challengeAnswer}
          onChange={(e) => setChallengeAnswer(e.target.value)}
          placeholder="?"
          className="w-20 rounded-[4px] border border-[rgba(253,252,252,0.18)] bg-[#302c2c] px-2.5 py-1 text-xs text-[#fdfcfc] placeholder:text-[#646262] focus:border-[#fdfcfc] focus:outline-none"
        />
        <button
          type="button"
          onClick={loadChallenge}
          className="text-[11px] text-[#9a9898] underline decoration-[#646262] underline-offset-4 hover:text-[#fdfcfc] cursor-pointer"
        >
          refresh
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="submit"
          disabled={status === "submitting" || !challengeToken}
          className="rounded-[4px] bg-[#007aff] px-4 py-1.5 text-xs font-bold text-[#201d1d] transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          {status === "submitting" ? "verifying..." : "verify & send"}
        </button>

        {feedback && (
          <span
            className={`text-xs ${
              status === "error" ? "text-[#ff3b30]" : "text-[#30d158]"
            }`}
          >
            {status === "error" ? "[!] " : "[x] "}
            {feedback}
          </span>
        )}
      </div>
    </form>
  );
}

interface GuestbookRow {
  id: number;
  author: string;
  note: string;
  created_at: string;
}

function GuestbookOutput({ initialNote }: { initialNote?: string }) {
  const [entries, setEntries] = useState<GuestbookRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [author, setAuthor] = useState("");
  const [note, setNote] = useState(initialNote ?? "");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    fetch("/api/guestbook")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.entries)) {
          setEntries(data.entries);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSign(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    const res = await fetch("/api/guestbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: author || "visitor", note }),
    });
    const data = await res.json();
    if (res.ok && data.entry) {
      setEntries((prev) => [data.entry, ...prev]);
      setNote("");
      setStatusMsg(data.message || "Signed!");
    } else {
      setStatusMsg(data.error || "Could not sign guestbook.");
    }
  }

  return (
    <div className="space-y-3 border border-[rgba(253,252,252,0.14)] bg-[#302c2c] p-4 text-xs">
      <div className="flex items-center justify-between border-b border-[rgba(253,252,252,0.12)] pb-2">
        <span className="font-bold text-[#fdfcfc]">
          <span className="mr-2 text-[#007aff]">[+]</span>
          visitor guestbook (Neon PostgreSQL)
        </span>
        {statusMsg && <span className="text-[#30d158]">[x] {statusMsg}</span>}
      </div>

      <form onSubmit={handleSign} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="handle"
          className="rounded-[4px] border border-[rgba(253,252,252,0.18)] bg-[#201d1d] px-2.5 py-1.5 text-xs text-[#fdfcfc] placeholder:text-[#646262] focus:border-[#fdfcfc] focus:outline-none sm:w-40"
        />
        <input
          type="text"
          required
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="leave a note in the terminal..."
          className="flex-1 rounded-[4px] border border-[rgba(253,252,252,0.18)] bg-[#201d1d] px-2.5 py-1.5 text-xs text-[#fdfcfc] placeholder:text-[#646262] focus:border-[#fdfcfc] focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-[4px] bg-[#fdfcfc] px-4 py-1.5 text-xs font-bold text-[#201d1d] hover:opacity-90 cursor-pointer"
        >
          sign
        </button>
      </form>

      {loading ? (
        <p className="text-[#9a9898]">loading entries...</p>
      ) : (
        <div className="space-y-1.5 pt-1">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-baseline gap-2">
              <span className="font-bold text-[#007aff]">@{entry.author}</span>
              <span className="text-[#fdfcfc]/90">{entry.note}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function NeofetchOutput() {
  return (
    <div className="flex flex-col gap-4 border border-[rgba(253,252,252,0.14)] bg-[#302c2c] p-4 text-xs sm:flex-row sm:items-center">
      <pre className="leading-tight text-[#007aff] select-none">
{`   ▄█████▄
  ██▀   ▀██
  ██ ▀ ▀ ██
  ▀███████▀
   ▀▀███▀▀`}
      </pre>
      <div className="space-y-1">
        <p className="font-bold text-[#fdfcfc]">
          aryan<span className="text-[#9a9898]">@</span>portfolio
        </p>
        <p className="text-[#646262]">─────────────────────</p>
        <p>
          <span className="text-[#007aff]">role:</span> Software Developer
        </p>
        <p>
          <span className="text-[#007aff]">focus:</span> Full-Stack &amp; AI Agents
        </p>
        <p>
          <span className="text-[#007aff]">stack:</span> Next.js, TS, Python, LangGraph, Neon DB
        </p>
        <p>
          <span className="text-[#007aff]">hackathons:</span> 12+ (National &amp; State Finalist)
        </p>
        <p>
          <span className="text-[#007aff]">branch:</span> main
        </p>
      </div>
    </div>
  );
}
