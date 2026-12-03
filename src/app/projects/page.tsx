import { Suspense } from "react";
import { TerminalPortfolio } from "@/components/TerminalPortfolio";
import { ProjectsPageClient } from "@/app/projects/ProjectsPageClient";

export default function ProjectsPage() {
  return (
    <Suspense fallback={<TerminalPortfolio activeCommand="projects" />}>
      <ProjectsPageClient />
    </Suspense>
  );
}
