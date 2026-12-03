/**
 * Structured portfolio content for the foliOS apps.
 *
 * Sherdil's knowledge lives in content/facts.md (prose, for RAG). This file holds the same facts in a
 * shape the UI can render (lists, dates, links). Keep the two in sync when facts change.
 */

import resume from "./resume.json";

export type Link ={ label: string; href: string };

export type Project = {
  id: string;
  title: string;
  /** Short name used in lists and by Sherdil ("BRE", "AI Gateway"). */
  shortTitle: string;
  org: string;
  summary: string;
  highlights: string[];
  /** Only technologies stated in content/facts.md; empty when the fact sheet doesn't say. */
  stack: string[];
  /** Extra words people might use for this project (intent matching). */
  aliases: string[];
};

export type Role = {
  title: string;
  org: string;
  period: string;
  location: string;
  summary: string;
};

export const person = {
  name: "Harashish Chaine",
  nickname: "Ashu",
  headline: "SDE I at Bajaj Finserv Health",
  location: "Pune, India (from Sangrur, Punjab)",
  intro:
    "Full-stack engineer who grew into backend and platform work: rule engines, workflow orchestration, event-driven systems, legacy modernization and AI infrastructure, mostly in health insurance and healthcare.",
  email: "harashish03@gmail.com",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/harashish/" },
    { label: "Email", href: "mailto:harashish03@gmail.com" },
  ] satisfies Link[],
} as const;

export const projects: Project[] = [
  {
    id: "bre",
    title: "Business Rule Engine dashboard",
    shortTitle: "BRE",
    org: "Bajaj Finserv Health / Vidal Health",
    summary: "A no-code dashboard for business teams to create and manage rules, rulesets and journeys.",
    highlights: [
      "Custom algorithm to visualize deeply nested AND/OR rule clauses",
      "Versioned database schema for rule and journey execution",
      "Array-based rule evaluation with nested clauses and operators",
      "Took the frontend from proof of concept to UAT and production",
    ],
    stack: [],
    aliases: ["rule engine", "business rules", "rules dashboard"],
  },
  {
    id: "brem",
    title: "Workflow Orchestrator",
    shortTitle: "BREM",
    org: "Bajaj Finserv Health / Vidal Health",
    summary: "Runs multi-step business workflows: Kafka-based execution, async steps and a live trace viewer.",
    highlights: [
      "CRUD APIs for workflows and activities",
      "Kafka-based, asynchronous workflow execution with state management",
      "Execution list, live-status page and a trace and state viewer",
      "Owned UAT setup and the production go-live",
    ],
    stack: ["Kafka"],
    aliases: ["workflow orchestrator", "workflows", "orchestration"],
  },
  {
    id: "upp",
    title: "Universal Provider Portal",
    shortTitle: "UPP",
    org: "Vidal Health",
    summary: "Where hospitals raise pre-authorizations and claims with the TPA.",
    highlights: [
      "Kafka event listener keeping the portal database updated in real time",
      "Document categorization system, end to end from APIs to the UI",
      "WebSocket integration for form autofill",
      "Shortfall handling for claims and pre-auths",
    ],
    stack: ["Kafka", "WebSockets"],
    aliases: ["provider portal", "hospital portal", "claims portal"],
  },
  {
    id: "esi",
    title: "Haryana ESI Portal modernization",
    shortTitle: "ESI Portal",
    org: "Haryana Government (via BFHL)",
    summary: "Rebuilt the backend of the Haryana Government ESI portal.",
    highlights: [
      "New backend in NestJS and PostgreSQL",
      "Migrated legacy data from Oracle with zero data loss",
      "Per-user and per-hospital data filtering, production setup",
    ],
    stack: ["NestJS", "PostgreSQL", "Oracle"],
    aliases: ["esi", "haryana", "government portal", "oracle migration"],
  },
  {
    id: "ai-gateway",
    title: "AI Gateway",
    shortTitle: "AI Gateway",
    org: "Bajaj Finserv Health",
    summary: "The company's internal gateway that teams use to call LLMs.",
    highlights: [
      "Azure AD authentication and role-based access control",
      "Nginx layer, LoadBalancer move and IP whitelisting for Salesforce",
      "Request-payload logging and a log retention policy",
    ],
    stack: ["Azure AD", "Nginx", "LiteLLM"],
    aliases: ["llm gateway", "ai platform"],
  },
  {
    id: "admin-portal",
    title: "Admin Portal modernization",
    shortTitle: "Admin Portal",
    org: "Vidal Health",
    summary: "Moving a legacy admin system to a modern Spring Boot backend, module by module.",
    highlights: [
      "Products module: search, insurer sync, documents, card rules",
      "Azure APIM with an OpenAPI spec and JSON ↔ XML middleware in Java",
      "Hardened APIs against concurrency problems",
      "Now building the Tariff Plans and Workflows modules",
    ],
    stack: ["Spring Boot", "Azure APIM", "Java"],
    aliases: ["admin", "legacy modernization", "spring boot"],
  },
];

export const roles: Role[] = [
  {
    title: "SDE I (Associate Software Engineer)",
    org: "Bajaj Finserv Health",
    period: "Jul 2025 – present",
    location: "Pune",
    summary: "Rule engines, workflow orchestration, hospital-facing portals, legacy modernization and AI infrastructure.",
  },
  {
    title: "SDE Intern",
    org: "Bajaj Finserv Health",
    period: "Jul 2024 – Jun 2025",
    location: "Pune, on-site",
    summary:
      "ABHA partner plugin (Chrome extension), ABHA V3 migration, ProdMon observability revamp and RouteRx. Top 10 Intern of the Year.",
  },
];

export const awards = [
  "Limelight Award: ProdMon observability dashboard revamp",
  "Limelight Award: ABHA MediCard issuance flow",
  "Top 10 Intern of the Year, Bajaj Finserv Health",
];

export const education = {
  school: "Chitkara University, Rajpura",
  degree: "BE, Computer Science Engineering",
  period: "2021 – 2025",
  grade: "CGPA 9.63",
};

export const skills: Record<string, string[]> = {
  Languages: ["TypeScript", "JavaScript", "Java", "Python", "SQL"],
  Frontend: ["React", "Next.js", "Redux", "Micro frontends", "Chrome extensions"],
  Backend: ["Node.js", "NestJS", "Spring Boot", "Kafka", "WebSockets", "REST / OpenAPI"],
  Data: ["PostgreSQL", "Oracle", "MongoDB", "Elasticsearch"],
  "Cloud & DevOps": ["Azure (APIM)", "Docker", "Kubernetes", "Argo CD", "Nginx", "CI/CD"],
};

/** The resume is served from R2 (img.harashish.in). Update it with `npm run resume`, which rewrites resume.json. */
export const RESUME_PATH = resume.url;
export const RESUME_DOWNLOAD_NAME = resume.downloadName;
