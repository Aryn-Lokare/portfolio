export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  githubUrl: string;
  liveUrl: string;
  highlights: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  certificateUrl: string;
  badge: string;
}

export interface TechCategory {
  category: string;
  items: { name: string; role: string }[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  summary: string;
  proof: string[];
  link?: string;
}

export const PORTFOLIO_DATA = {
  profile: {
    name: "Aryan Lokare",
    handle: "aryan",
    githubHandle: "Aryn-Lokare",
    role: "Software Developer",
    headline:
      "I build things from zero — turning ideas into products that actually work.",
    bio: "I like building things from zero and figuring out how they work along the way. From AI agents to full-stack products, I enjoy experimenting with new ideas, solving problems, and turning rough concepts into something real.",
    location: "India",
    repoPath: "~/aryans-portfolio",
    branch: "main",
    currentPortfolioUrl: "https://portfolio-vert-beta-71.vercel.app/",
  },
  quickLinks: [
    { label: "resume", href: "https://portfolio-vert-beta-71.vercel.app/#contact" },
    { label: "linkedin", href: "https://www.linkedin.com/in/aryan-lokare/" },
    { label: "github", href: "https://github.com/Aryn-Lokare" },
    { label: "instagram", href: "https://www.instagram.com/" },
  ],
  experience: [
    {
      id: "elite-forums",
      role: "Full Stack & Generative AI Intern",
      organization: "Elite Forums",
      period: "4 Months",
      summary:
        "Built production full-stack web features and Generative AI workflows from zero to deployment.",
      proof: [
        "Shipped end-to-end Next.js & Python AI integrations",
        "Worked across API design, database schemas, and LLM pipelines",
      ],
      link: "https://drive.google.com/file/d/18HppzH4Dzwzzd3v6qex7rx6A0dq9G9g9/view?usp=sharing",
    },
    {
      id: "hackathons",
      role: "Team Lead & Builder",
      organization: "12+ Hackathons (National, State & College)",
      period: "Ongoing",
      summary:
        "Led engineering teams across 1 national-level, 2 state-level, and multiple college hackathons — shipping working prototypes under 24-48h constraints.",
      proof: [
        "InnovaHacks Chp-1 National Finalist (top teams out of 1,000+ students)",
        "Rapidly architected multi-agent & GraphRAG systems from blank slate",
      ],
      link: "https://drive.google.com/file/d/1lEu4lk3I3BdYPNlcHe99VeIY3MknJRe3/view?usp=sharing",
    },
  ] satisfies ExperienceItem[],
  traits: [
    {
      title: "Builders Mindset",
      summary:
        "I enjoy taking an idea from a blank page to a working product. Participated in 12+ hackathons building projects and learning how things work and break.",
    },
    {
      title: "Systems Thinking & Fast Learning",
      summary:
        "I like understanding how the pieces connect — from the frontend and APIs to databases and background workflows. I learn best by building, breaking things, and figuring out why they broke.",
    },
    {
      title: "Team Leadership",
      summary:
        "Participated and led my teams to 1 national level, 2 state level, and several college level hackathons.",
    },
  ],
  projects: [
    {
      id: "riyaz",
      name: "Riyaz",
      tagline: "Voice-Controlled Vocational Skill Training Platform",
      description:
        "A voice-controlled vocational skill training platform where learners speak naturally to practice real-world trade tasks in 3D/2D simulations, receive instant mentor feedback, and get assessed across Safety, Procedure, Diagnosis, and Communication.",
      stack: ["Next.js", "TypeScript", "Three.js", "XState v5", "Supabase", "Groq Whisper"],
      githubUrl: "https://github.com/Aryn-Lokare/riyaz",
      liveUrl: "https://riyaz-alpha.vercel.app",
      highlights: [
        "Resilient STT pipeline (Wispr Flow, Groq Whisper & Web Speech) across 14 Indian languages",
        "Interactive 3D (@react-three/fiber) & 2D trade simulations powered by XState v5",
      ],
    },
    {
      id: "veriq",
      name: "Veriq",
      tagline: "Autonomous Multi-Agent Research & Verification Platform",
      description:
        "An autonomous multi-agent research platform that investigates, verifies, challenges, and scores claims to produce transparent, evidence-backed reports.",
      stack: ["Next.js", "TypeScript", "Python", "LangGraph", "Tailwind CSS"],
      githubUrl: "https://github.com/Aryn-Lokare/veriq",
      liveUrl: "https://veriq-murex.vercel.app/",
      highlights: [
        "Multi-agent claim investigation & adversarial verification pipeline",
        "Automated evidence scoring with transparent citations",
      ],
    },
    {
      id: "trellis",
      name: "Trellis",
      tagline: "Multimodal GraphRAG Knowledge Platform",
      description:
        "A multimodal GraphRAG platform that turns scattered enterprise documents into a connected knowledge graph, enabling accurate, citation-backed answers across PDFs, audio, spreadsheets, and diagrams.",
      stack: ["Next.js", "TypeScript", "Python", "GraphRAG", "Tailwind CSS"],
      githubUrl: "https://github.com/Aryn-Lokare/Trellis",
      liveUrl: "https://trellis-roan-two.vercel.app/",
      highlights: [
        "Ingests PDFs, audio, spreadsheets, and diagrams into a unified graph",
        "Citation-backed retrieval across multimodal enterprise knowledge",
      ],
    },
  ] satisfies Project[],
  techStack: [
    {
      category: "Frontend & Full-Stack",
      items: [
        { name: "Next.js", role: "App Router, SSR, API Routes" },
        { name: "TypeScript", role: "Type-safe full-stack development" },
        { name: "Tailwind CSS", role: "Design systems & responsive UI" },
      ],
    },
    {
      category: "AI & Backend Systems",
      items: [
        { name: "Python", role: "AI agents, GraphRAG & backend services" },
        { name: "LangGraph", role: "Stateful multi-agent orchestration" },
        { name: "Neon DB", role: "Serverless PostgreSQL database" },
      ],
    },
    {
      category: "Tooling & Infrastructure",
      items: [
        { name: "Git", role: "Version control & team workflows" },
        { name: "Docker", role: "Containerized environments" },
        { name: "Ubuntu", role: "Linux dev & deployment environment" },
      ],
    },
  ] satisfies TechCategory[],
  achievements: [
    {
      id: "diploma",
      title: "Diploma in Computer Engineering",
      badge: "92.12%",
      description:
        "Successfully completed my 3 year diploma course in Computer Engineering with 92.12%.",
      certificateUrl:
        "https://drive.google.com/file/d/1CVK_080pTArwvyHFnOqAHDwZ1e_TqEEp/view?usp=sharing",
    },
    {
      id: "innovahacks",
      title: "InnovaHacks Chp-1",
      badge: "National Finalist",
      description:
        "Reached final round of national level hackathon competing against 1,000+ students across 2 rounds.",
      certificateUrl:
        "https://drive.google.com/file/d/1lEu4lk3I3BdYPNlcHe99VeIY3MknJRe3/view?usp=sharing",
    },
    {
      id: "elite-forums",
      title: "Elite Forums Internship",
      badge: "4 Months",
      description:
        "Completed a 4-month internship at Elite Forums in Full Stack and Generative AI development.",
      certificateUrl:
        "https://drive.google.com/file/d/18HppzH4Dzwzzd3v6qex7rx6A0dq9G9g9/view?usp=sharing",
    },
  ] satisfies Achievement[],
};
