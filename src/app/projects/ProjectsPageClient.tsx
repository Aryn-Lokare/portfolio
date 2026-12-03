"use client";

import { useSearchParams } from "next/navigation";
import { TerminalPortfolio } from "@/components/TerminalPortfolio";

export function ProjectsPageClient() {
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter") ?? undefined;
  return <TerminalPortfolio activeCommand="projects" projectFilter={filter} />;
}
