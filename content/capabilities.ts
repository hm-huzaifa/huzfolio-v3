import type { CapabilityGroup, Service } from "./types";

/** Grouped from the Technical Skills section of the December 2026 resume. */
export const CAPABILITIES: CapabilityGroup[] = [
  {
    name: "Backend and integrations",
    description: "Services, APIs and the workers behind them.",
    items: [
      "Java",
      "Kotlin",
      "Spring Boot",
      "Spring Security",
      "JPA",
      "Node.js",
      "NestJS",
      "Express.js",
      "REST",
      "OpenAPI",
      "Asynchronous workers",
    ],
  },
  {
    name: "Applied AI",
    description: "Models wired into production pipelines, not demos.",
    items: [
      "LLM integration",
      "Google Gemini",
      "OpenAI APIs",
      "Model Context Protocol",
      "Multimodal AI",
      "GPU inference (CUDA, Apple MPS)",
      "Python",
    ],
  },
  {
    name: "Frontend",
    description: "Dashboards and product UI people use every day.",
    items: [
      "TypeScript",
      "React",
      "Next.js",
      "Angular",
      "Tailwind CSS",
      "shadcn/ui",
      "TanStack Query",
      "Figma",
    ],
  },
  {
    name: "Data",
    description: "Relational and document stores, modelled for the workload.",
    items: [
      "PostgreSQL",
      "MongoDB",
      "DynamoDB",
      "MySQL",
      "Microsoft SQL Server",
      "SQL",
    ],
  },
  {
    name: "Cloud and delivery",
    description: "Infrastructure as code and repeatable releases.",
    items: [
      "GCP: Cloud Run, Cloud Storage, Artifact Registry",
      "AWS: EC2, ECS, ECR, RDS, VPC",
      "Docker",
      "Terraform",
      "CI/CD",
      "Linux",
      "Git",
    ],
  },
];

/** Client work offered, each backed by shipped experience above. */
export const SERVICES: Service[] = [
  {
    name: "Product builds",
    description:
      "SaaS products and web applications taken from requirements to a deployed, maintainable system.",
  },
  {
    name: "Marketplace integrations",
    description:
      "Supplier feeds, marketplace APIs, catalog mapping, and stock, price and order synchronization.",
  },
  {
    name: "AI automation",
    description:
      "LLM enrichment, document extraction, image pipelines and MCP tools that run as part of your workflow.",
  },
  {
    name: "APIs and cloud",
    description:
      "Backend APIs, GCP or AWS deployments, and improvements to a product that already has users.",
  },
];
