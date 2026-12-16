import type { Employer } from "./types";

/** Newest first. Every line traces to resume/Huz_Resume.tex (December 2026). */
export const EXPERIENCE: Employer[] = [
  {
    id: "zedfour",
    company: "Zedfour Technologies",
    current: true,
    roles: [
      {
        title: "Senior Software Engineer",
        period: "Sep 2025 to present",
        location: "Hybrid, Lahore",
        summary:
          "Architecting a multi-tenant AI product information and marketplace integration SaaS.",
        highlights: [
          "Architected a multi-tenant, AI-powered product information (PIM) and marketplace integration SaaS covering supplier ingestion, enrichment, catalog management, listing and export.",
          "Built the product image pipeline: Gemini generates multi-angle model shots from supplier photos, a multimodal pass/fail check compares each one with the original, and accepted images are resized per marketplace. It handles thousands of images and reduced supplier photography costs.",
          "Engineered a concurrent background job framework on Cloud Run with scheduling, retries, row claiming through FOR UPDATE SKIP LOCKED, job history and failure alerts.",

          "Built LLM enrichment pipelines for titles, descriptions, categorization and attribute normalization, reducing manual catalog preparation.",
          "Developed metadata-driven mapping and filtering engines for schema transformation and nested cross-entity queries, reducing custom integration effort.",
          "Led pluggable supplier connectors (FTP/SFTP, CSV, WooCommerce, REST, Cloud Storage) with incremental stock and price synchronization and history dashboards.",
          "Automated infrastructure and deployments with Terraform, Docker, Cloud Run and Artifact Registry, improving release consistency.",
        ],
        stack: [
          "Java",
          "Spring Boot",
          "Next.js",
          "PostgreSQL",
          "Python",
          "Gemini",
          "GCP",
          "Terraform",
        ],
      },
      {
        title: "Software Engineer",
        period: "Jan 2024 to Mar 2025",
        location: "Remote, Lahore",
        summary:
          "Built a talent platform, a resume builder and receipt automation, end to end.",
        highlights: [
          "Architected a talent profile platform from scratch with JWT authentication and role-based access control.",
          "Built a receipt automation platform with REST APIs, email and SMS delivery, and two management dashboards.",
          "Automated builds and deployments with CI/CD, Docker Compose, multi-stage builds and AWS EC2, RDS PostgreSQL, ECS and ECR.",

          "Developed a modular resume builder in React with dynamic sections, rich text and PDF export.",
          "Reduced database queries and frontend integration effort with Spring Cache, OpenAPI contracts and generated client SDKs.",
          "Integrated finance workflows for contractors, clients, requests, bids and loans, and migrated the frontend from Angular 13 to 17.",
        ],
        stack: [
          "Java",
          "Kotlin",
          "Spring Boot",
          "Spring Security",
          "MongoDB",
          "React",
          "Angular",
          "AWS",
        ],
      },
    ],
  },
  {
    id: "ohoo",
    company: "OHOO Labs",
    current: false,
    roles: [
      {
        title: "Software Engineer",
        period: "Apr 2025 to Jul 2026",
        location: "Remote, Seoul, South Korea",
        summary:
          "Korean multi-marketplace commerce, document intelligence and MCP tooling, working remotely with Seoul.",
        highlights: [
          "Delivered a unified Korean multi-marketplace platform for listings, dropshipping, orders, shipments and refunds by integrating partner APIs.",
          "Built an AI document intelligence platform from scratch that extracts survey data from PDF, Excel, Word and image files, aggregates it, and exports Excel, Word and HWP reports.",
          "Developed Model Context Protocol (MCP) servers that expose document translation, image processing and workflow tools to Claude, Codex and Cursor.",

          "Engineered GPU-accelerated background removal and inpainting microservices for marketplace product imagery (Python, CUDA, Apple Silicon MPS).",
          "Built browser automation and Chrome extensions for cross-marketplace product sourcing through image-based search and automated extraction.",
          "Implemented batch cleanup of inactive users and their records with DynamoDB, AWS CLI and Node.js.",
          "Reduced design-to-code time from days to hours with Figma MCP and AI-assisted implementation in React, Next.js and Tailwind CSS.",
        ],
        stack: [
          "NestJS",
          "Next.js",
          "MongoDB",
          "DynamoDB",
          "OpenAI",
          "Python",
          "AWS",
        ],
      },
    ],
  },
  {
    id: "freelance",
    company: "Independent projects",
    current: false,
    roles: [
      {
        title: "Full Stack Engineer (Freelance)",
        period: "Mar 2022 to Jan 2024",
        location: "Remote, Lahore",
        summary:
          "Healthcare and freelance marketplace platforms for independent clients.",
        highlights: [
          "Built a healthcare web platform with appointment scheduling, real-time communication and AI-assisted symptom analysis behind role-based APIs.",
          "Developed a freelance marketplace with gig management, profile modules and listing API integrations.",
        ],
        stack: ["React", "Node.js", "Express.js", "MongoDB"],
      },
    ],
  },
];
