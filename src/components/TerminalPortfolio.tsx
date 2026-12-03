"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PixelBanner } from "@/components/PixelBanner";
import { CommandOutputRenderer } from "@/components/CommandOutputs";
import {
  COMMAND_LIST,
  MENTION_LIST,
  OutputKind,
  resolveRoute,
} from "@/lib/commands";

const PRIMARY_MENU = [
  { cmd: "/help", label: "guide" },
  { cmd: "/about", label: "about me" },
  { cmd: "/projects", label: "my projects" },
  { cmd: "/experience", label: "proof of work" },
  { cmd: "/achievements", label: "my feats" },
];

interface TerminalPortfolioProps {
  activeCommand?: OutputKind | "not-found";
  projectFilter?: string;
}

export function TerminalPortfolio({
  activeCommand,
  projectFilter,
}: TerminalPortfolioProps) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const inputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcuts: Ctrl+Escape / Ctrl+c to clear input or return home
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey && e.key === "Escape") {
        e.preventDefault();
        if (input.length > 0) {
          setInput("");
        } else if (activeCommand) {
          router.push("/");
        }
      } else if (e.ctrlKey && e.key.toLowerCase() === "c") {
        const selection = window.getSelection()?.toString();
        if (!selection) {
          e.preventDefault();
          if (input.length > 0) {
            setInput("");
          } else if (activeCommand) {
            router.push("/");
          }
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [input, activeCommand, router]);

  const suggestions = useMemo(() => {
    const trimmed = input.trimStart().toLowerCase();
    if (trimmed.startsWith("/")) {
      return COMMAND_LIST.filter((c) =>
        c.command.toLowerCase().startsWith(trimmed)
      ).map((c) => ({ token: c.command, description: c.description }));
    }
    if (trimmed.startsWith("@")) {
      return MENTION_LIST.filter((m) =>
        m.token.toLowerCase().startsWith(trimmed)
      ).map((m) => ({ token: m.token, description: m.label }));
    }
    return [];
  }, [input]);

  function executeCommand(rawCommand: string) {
    const trimmed = rawCommand.trim();
    if (!trimmed) return;

    const targetRoute = resolveRoute(trimmed);

    fetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ command: trimmed.slice(0, 100) }),
    }).catch(() => {});

    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistoryIndex(-1);
    setInput("");
    router.push(targetRoute);
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    executeCommand(input);
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Tab" && suggestions.length > 0) {
      e.preventDefault();
      setInput(suggestions[0].token + " ");
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, cmdHistory.length - 1);
      setHistoryIndex(nextIdx);
      setInput(cmdHistory[nextIdx]);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    }
  }

  const promptBlock = (
    <div className="mx-auto w-full max-w-3xl">
      {/* Autocomplete Dropdown */}
      {suggestions.length > 0 && (
        <div className="mb-2 max-h-48 overflow-y-auto rounded-[4px] border border-[#646262] bg-[#302c2c] p-1">
          {suggestions.map((s, idx) => (
            <button
              key={s.token}
              type="button"
              onClick={() => executeCommand(s.token)}
              className={`flex w-full items-center justify-between gap-4 rounded-[4px] px-3 py-1.5 text-left text-xs cursor-pointer ${
                idx === 0
                  ? "bg-[#201d1d] text-[#fdfcfc]"
                  : "text-[#9a9898] hover:bg-[#201d1d] hover:text-[#fdfcfc]"
              }`}
            >
              <span className="font-bold text-[#007aff]">{s.token}</span>
              <span className="truncate text-[#9a9898]">{s.description}</span>
            </button>
          ))}
        </div>
      )}

      {/* Repo & Branch Line */}
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold text-[#fdfcfc]">
        <div className="flex items-center gap-2">
          <span>
            ~/aryans-portfolio
            {activeCommand && activeCommand !== "not-found"
              ? `/${activeCommand}`
              : ""}
          </span>
          <span className="font-normal text-[#9a9898]">[main]</span>
        </div>
        {activeCommand && (
          <Link
            href="/"
            className="font-normal text-[#9a9898] underline decoration-[#646262] underline-offset-4 hover:text-[#fdfcfc]"
          >
            ← home (/)
          </Link>
        )}
      </div>

      {/* Copilot-CLI style Bordered Prompt Box */}
      <form
        onSubmit={handleFormSubmit}
        className="flex items-center gap-2.5 rounded-[4px] border border-[#646262] bg-[#302c2c]/60 px-3.5 py-2.5 focus-within:border-[#fdfcfc]"
      >
        <span className="text-sm font-bold text-[#9a9898] select-none">
          &gt;
        </span>
        {input.length === 0 && (
          <span
            aria-hidden="true"
            className="terminal-cursor inline-block h-5 w-2.5 shrink-0 bg-[#007aff]"
          />
        )}
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleInputKeyDown}
          autoFocus
          aria-label="Terminal command input"
          placeholder="Enter @ to mention sections or / for commands"
          className="w-full bg-transparent text-sm text-[#fdfcfc] placeholder:text-[#646262] focus:outline-none"
        />
      </form>

      {/* Keyboard Shortcuts Footer */}
      <p className="mt-2 text-xs text-[#9a9898]">
        <strong className="text-[#fdfcfc]">Ctrl+c</strong>{" "}
        {activeCommand ? "Home" : "Clear"} &middot;{" "}
        <strong className="text-[#fdfcfc]">Tab</strong> Autocomplete &middot;{" "}
        <strong className="text-[#fdfcfc]">↑↓</strong> History
      </p>
    </div>
  );

  // Command Sub-Page Layout: Input box at the TOP, content BELOW
  if (activeCommand) {
    return (
      <main
        onClick={() => {
          const active = document.activeElement?.tagName.toLowerCase();
          if (
            active !== "input" &&
            active !== "textarea" &&
            !window.getSelection()?.toString()
          ) {
            inputRef.current?.focus();
          }
        }}
        className="flex min-h-screen w-screen flex-col bg-[#201d1d] px-6 pt-10 pb-14 text-[#fdfcfc] sm:px-16 sm:pt-14 md:px-24 lg:px-36"
      >
        {/* Top Command Input */}
        <div className="w-full border-b border-[rgba(253,252,252,0.12)] pb-6">
          {promptBlock}
        </div>

        {/* Command Output Below Input */}
        <div
          className={`mx-auto mt-8 w-full ${
            activeCommand === "projects" ? "max-w-6xl" : "max-w-3xl"
          }`}
        >
          {activeCommand === "not-found" ? (
            <div className="space-y-4 border border-[rgba(253,252,252,0.14)] bg-[#302c2c] p-6 text-xs sm:text-sm">
              <div className="flex items-center gap-2 border-b border-[rgba(253,252,252,0.12)] pb-3">
                <span className="font-bold text-[#ff3b30]">[404]</span>
                <span className="font-bold text-[#fdfcfc]">
                  command not found
                </span>
              </div>
              <p className="leading-relaxed text-[#9a9898]">
                The command or route you entered does not exist in{" "}
                <span className="text-[#fdfcfc]">~/aryans-portfolio</span>.
              </p>
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => executeCommand("/help")}
                  className="text-[#007aff] underline underline-offset-4 hover:text-[#fdfcfc] cursor-pointer"
                >
                  /help (view valid commands) →
                </button>
                <Link
                  href="/"
                  className="text-[#fdfcfc] underline decoration-[#646262] underline-offset-4 hover:text-[#007aff]"
                >
                  return home (/) →
                </Link>
              </div>
            </div>
          ) : (
            <CommandOutputRenderer
              kind={activeCommand}
              projectFilter={projectFilter}
              onRunCommand={executeCommand}
            />
          )}
        </div>
      </main>
    );
  }

  // Home (/) Layout: Centered Wordmark + Quick Links + Menu, Input Box at Bottom
  return (
    <main
      onClick={() => {
        const active = document.activeElement?.tagName.toLowerCase();
        if (
          active !== "input" &&
          active !== "textarea" &&
          !window.getSelection()?.toString()
        ) {
          inputRef.current?.focus();
        }
      }}
      className="flex h-screen w-screen flex-col overflow-hidden bg-[#201d1d] text-[#fdfcfc]"
    >
      <div className="terminal-scroll flex flex-1 flex-col overflow-y-auto px-6 pt-12 pb-8 sm:px-16 sm:pt-16 md:px-24 lg:px-36">
        <div className="mx-auto my-auto flex w-full max-w-4xl flex-col items-center">
          <PixelBanner />

          <nav
            aria-label="Primary terminal commands"
            className="mt-12 w-full max-w-sm"
          >
            <ul className="space-y-2.5 text-sm">
              {PRIMARY_MENU.map((item) => (
                <li key={item.cmd}>
                  <button
                    type="button"
                    onClick={() => executeCommand(item.cmd)}
                    className="group grid w-full grid-cols-[160px_1fr] items-center text-left cursor-pointer"
                  >
                    <span className="font-bold text-[#fdfcfc] transition-colors group-hover:text-[#007aff]">
                      {item.cmd}
                    </span>
                    <span className="text-[#9a9898] transition-colors group-hover:text-[#fdfcfc]">
                      {item.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="bg-[#201d1d] px-6 pt-2 pb-8 sm:px-16 md:px-24 lg:px-36">
        {promptBlock}
      </div>
    </main>
  );
}
