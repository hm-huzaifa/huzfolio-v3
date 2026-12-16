import type { CaseStudy, IndexProject } from "./types";

/**
 * Featured case studies, in display order. Every claim traces to resume/Huz_Resume.tex
 * (December 2026) or to the linked LinkedIn post. Never add a number that is not verified.
 */
export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "ai-product-imagery",
    title: "AI product imagery",
    kicker: "Applied AI · E-commerce",
    teaser:
      "Two flat supplier photos in, four on-model shots out, each checked against the original before it can be listed.",
    summary:
      "A pipeline that turns a supplier's flat product photos into on-model shots from four angles, checks every result against the original, and resizes what passes for each marketplace.",
    company: "Zedfour Technologies",
    role: "Senior Software Engineer",
    period: "2025 to present",
    stack: [
      "Gemini on Vertex AI",
      "Python",
      "Spring Boot",
      "PostgreSQL",
      "Cloud Run",
    ],
    visibility: {
      kind: "private",
      note: "Part of an enterprise platform. No public demo.",
    },
    links: [
      {
        label: "Read the LinkedIn post",
        url: "https://www.linkedin.com/posts/hmhuzaifa_a-fashion-supplier-sends-you-a-flat-photo-activity-7481240467813228544-nQtm",
      },
    ],
    cover: {
      src: "/work/product-imagery-1.jpg",
      alt: "Before and after: two flat supplier photos of a brown patterned poncho on the left, and four AI-generated photos of a model wearing it from the front, back, side and in close-up on the right.",
      width: 1920,
      height: 1080,
    },
    pipeline: [
      {
        name: "Ingest",
        detail: "Supplier photos arrive through the platform's connectors.",
      },
      {
        name: "Check inputs",
        detail:
          "Products without enough source photos fail before any model call.",
      },
      {
        name: "Generate",
        detail: "Gemini produces front, back, side and close-up model shots.",
      },
      {
        name: "Validate",
        detail:
          "A multimodal check passes or fails each image against the original.",
      },
      {
        name: "Resize",
        detail: "Accepted images are exported to each marketplace's rules.",
      },
    ],
    sections: [
      {
        heading: "The problem",
        body: [
          "A fashion supplier sends a flat photo of a garment on a table. Marketplaces want the same product worn by a model, from several angles, in a consistent style. Booking a shoot for every product does not scale to a catalog of thousands.",
          "That is a pipeline problem, not a photography problem.",
        ],
      },
      {
        heading: "What I built",
        body: [
          "I built the image generation module, the validation step and the marketplace resizing inside the product information platform. Gemini on Vertex AI, driven by custom Python tooling, turns the supplier's own photos into four on-model shots: front, back, side and a close-up.",
          "Every product carries a status of waiting, done or failed, so the catalog team always knows where each item stands. Products without enough source photos fail before any API call is made, which keeps spend on inputs that can succeed.",
        ],
      },
      {
        heading: "Keeping the product accurate",
        body: [
          "A generated image is only useful if it still shows the same product: the same pattern, logo placement, cut and colour. A multimodal pass/fail check compares every output with the original photo before it can reach a listing, and it replaced manual review for thousands of images.",
          "Re-running a product never overwrites earlier results. Old images are marked as superseded, and every generation is traced, so a bad result can always be followed back to its inputs.",
        ],
      },
      {
        heading: "Running it at catalog scale",
        body: [
          "Generation runs on the concurrent background job framework I engineered for the platform, not inside a web request. Workers on Cloud Run pick up work with scheduling, retries, job history and failure alerts, then accepted images are resized to each marketplace's requirements.",
        ],
      },
    ],
    outcomes: [
      "Reduced supplier photography costs.",
      "Automated quality control for thousands of AI-generated images.",
      "Standardized product images to each marketplace's requirements.",
    ],
    gallery: [
      {
        src: "/work/product-imagery-1.jpg",
        alt: "A brown patterned poncho: two flat supplier photos, then four AI-generated model shots from the front, back, side and in close-up.",
        width: 1920,
        height: 1080,
        caption: "Poncho",
      },
      {
        src: "/work/product-imagery-2.jpg",
        alt: "A black two-piece suit: flat photos of the jacket and trousers, then four AI-generated model shots from the front, back and side.",
        width: 1920,
        height: 1080,
        caption: "Suit",
      },
      {
        src: "/work/product-imagery-3.jpg",
        alt: "A grey logo t-shirt: flat front and back photos, then four AI-generated model shots including a close-up of the embroidered logo.",
        width: 1920,
        height: 1080,
        caption: "T-shirt",
      },
    ],
  },
  {
    slug: "arkiveo",
    title: "Arkiveo",
    kicker: "Multi-tenant SaaS · Integrations",
    teaser:
      "Product information and marketplace integration: supplier feeds in, enriched listings out.",
    summary:
      "A multi-tenant SaaS that ingests supplier catalogs, enriches them with AI, and builds listings and exports for each marketplace.",
    company: "Zedfour Technologies",
    role: "Senior Software Engineer",
    period: "2025 to present",
    stack: [
      "Java",
      "Spring Boot",
      "Next.js",
      "PostgreSQL",
      "Gemini",
      "Cloud Run",
      "Terraform",
    ],
    visibility: {
      kind: "private",
      note: "Enterprise SaaS. No public demo.",
    },
    links: [],
    cover: {
      src: "/work/arkiveo.webp",
      alt: "Arkiveo operations dashboard: supplier feed health, products pending rebuild, active listings and running jobs, a job timeline of imports and exports, and a weekly product sync chart.",
      width: 1720,
      height: 1080,
    },
    pipeline: [
      {
        name: "Connect",
        detail:
          "FTP/SFTP, CSV, WooCommerce, REST and Cloud Storage connectors.",
      },
      {
        name: "Sync",
        detail: "Incremental stock and price updates with history.",
      },
      {
        name: "Map",
        detail: "Metadata-driven mapping and filtering across schemas.",
      },
      {
        name: "Enrich",
        detail: "LLM titles, descriptions, categories, attributes and imagery.",
      },
      { name: "Export", detail: "Listings and exports built per marketplace." },
    ],
    sections: [
      {
        heading: "The problem",
        body: [
          "Suppliers deliver product data in different formats over different channels, and every marketplace expects its own schema. Without a central system, each new supplier or channel means custom integration code and manual catalog preparation.",
        ],
      },
      {
        heading: "What I owned",
        body: [
          "I architected the platform: supplier ingestion, enrichment, catalog management, listing and export, built with Spring Boot, Next.js and PostgreSQL on GCP. I led the pluggable connector system and built the mapping and filtering engines, the LLM enrichment pipelines and the background job framework, and automated the infrastructure with Terraform.",
        ],
      },
      {
        heading: "A job framework that scales out",
        body: [
          "Imports, catalog builds, enrichment, image processing and exports all run as background jobs. Workers on Cloud Run claim work with FOR UPDATE SKIP LOCKED, so several workers can pull from the same queue without blocking each other or processing a job twice. The framework adds scheduling, retries, job history and failure alerts.",
        ],
      },
      {
        heading: "Configuration over custom code",
        body: [
          "Supplier and marketplace schemas are connected through metadata-driven mapping and filtering engines that handle schema transformation and nested cross-entity queries. New integrations are configured rather than written from scratch.",
        ],
      },
    ],
    outcomes: [
      "Reduced custom integration effort through metadata-driven mapping.",
      "Reduced manual catalog preparation through LLM enrichment.",
      "Improved release consistency with Terraform, Docker, Cloud Run and Artifact Registry.",
    ],
    gallery: [],
  },
  {
    slug: "image-translation-mcp",
    title: "Image translation MCP server",
    kicker: "AI tooling · MCP",
    teaser:
      "Ask Claude, Cursor or VS Code to translate an image, and one tool call returns the translated picture.",
    summary:
      "A Model Context Protocol server that gives AI clients a tool to translate the text inside an image, wrapping an OCR, translation and re-rendering API.",
    company: "OHOO Labs",
    role: "Software Engineer (remote, Seoul)",
    period: "2025 to 2026",
    stack: ["TypeScript", "Model Context Protocol", "Zod", "stdio", "HTTP"],
    visibility: {
      kind: "private",
      note: "Internal tooling. No public repository.",
    },
    links: [
      {
        label: "Read the LinkedIn post",
        url: "https://www.linkedin.com/posts/hmhuzaifa_build-an-mcp-server-that-translates-text-activity-7473010198354440192--cSf",
      },
    ],
    cover: {
      src: "/work/mcp-server.jpg",
      alt: "Flow diagram of the image-translation MCP server: a user asks an AI client such as Claude Desktop, Cursor or VS Code to translate an image; the server validates input with Zod, resolves the image to a base64 data URI and calls the translation API, which detects, translates and re-renders the text and returns an image id and signed URL.",
      width: 2048,
      height: 1330,
    },
    pipeline: [
      {
        name: "Ask",
        detail: "A user asks their AI client to translate an image.",
      },
      {
        name: "Call",
        detail: "The client calls translate_image over stdio or HTTP.",
      },
      {
        name: "Validate",
        detail: "Zod checks the input before any network call.",
      },
      {
        name: "Resolve",
        detail: "Local images are read and sent as base64 data URIs.",
      },
      {
        name: "Translate",
        detail:
          "The API detects, translates and re-renders the text, with retry on failure.",
      },
    ],
    sections: [
      {
        heading: "The problem",
        body: [
          "The team already had an API that finds the text in an image, translates it and renders the translation back onto the picture. Using it meant leaving the editor or chat, uploading a file and downloading the result.",
          "I wrapped it in an MCP server so the AI clients people already work in can call it as a tool: Claude Desktop over stdio, and Cursor or VS Code over HTTP.",
        ],
      },
      {
        heading: "How it works",
        body: [
          "The client sends a translate_image call. The server validates the arguments, resolves the image, calls the translation API with retries, and returns an image id and a signed URL that the client shows to the user.",
          "MCP is not magic. It is a contract layer, and most of the work is making that contract hold for every client and every kind of input.",
        ],
      },
      {
        heading: "What building it taught me",
        body: [
          "A cloud API cannot read a path on the user's laptop, so the server reads local images itself and sends them as base64.",
          "Over stdio, anything written to stdout is part of the protocol stream. Debug logs go to stderr, or they corrupt the session.",
          "Signed URLs expire after 30 minutes. A separate download tool uses the persistent image id, so results stay retrievable after the link is gone.",
          "Zod validates every input before the server makes a network call, so bad requests fail fast with a clear message instead of a remote error.",
        ],
      },
    ],
    outcomes: [
      "One tool call translates an image from Claude Desktop, Cursor or VS Code.",
      "Results stay downloadable after the signed URL expires.",
    ],
    gallery: [],
  },
  {
    slug: "ohoo-spring",
    title: "OHOO Spring",
    kicker: "Commerce platform · Korea",
    teaser:
      "One place to sell across Korean marketplaces: listings, dropshipping, orders and refunds.",
    summary:
      "A unified platform for selling across Korean marketplaces: listings, dropshipping, orders, shipments and refunds in one place.",
    company: "OHOO Labs",
    role: "Software Engineer (remote, Seoul)",
    period: "2025 to 2026",
    stack: ["NestJS", "Next.js", "MongoDB", "DynamoDB", "AWS", "Python"],
    visibility: {
      kind: "private",
      note: "The product site is no longer publicly available.",
    },
    links: [],
    cover: {
      src: "/work/ohoo-spring.webp",
      alt: "OHOO Spring landing page in Korean, showing products flowing through the platform to marketplace logos such as 11st and Lotte ON.",
      width: 1704,
      height: 1054,
    },
    sections: [
      {
        heading: "The problem",
        body: [
          "Sellers working across several Korean marketplaces had to manage listings, orders, shipments and refunds separately in each one.",
        ],
      },
      {
        heading: "What I delivered",
        body: [
          "I delivered the unified platform by integrating partner marketplace APIs, with NestJS, Next.js, MongoDB and DynamoDB. Around it I built GPU-accelerated background removal and inpainting services for product images, and Chrome extensions that speed up cross-marketplace product sourcing with image-based search.",
          "I worked remotely with the team in Seoul for the length of the engagement.",
        ],
      },
    ],
    outcomes: [
      "Listings, dropshipping, orders, shipments and refunds handled in one platform.",
      "Product imagery improved at scale through background removal and inpainting.",
    ],
    gallery: [],
  },
];

/** Smaller work, newest first. */
export const PROJECT_INDEX: IndexProject[] = [
  {
    name: "Document intelligence platform",
    what: "Extracts survey data from PDF, Excel, Word and images, aggregates it, and exports Excel, Word and HWP reports.",
    context: "OHOO Labs",
    year: "2025 to 2026",
    stack: ["Next.js", "OpenAI APIs"],
    links: [],
  },
  {
    name: "Green Receipt",
    what: "Receipt automation with email and SMS delivery and two management dashboards.",
    context: "Zedfour Technologies",
    year: "2024 to 2025",
    stack: ["Kotlin", "Spring Boot", "MongoDB", "Next.js"],
    links: [],
  },
  {
    name: "Zedtalent",
    what: "Talent profile platform with role-based access and a resume builder with PDF export.",
    context: "Zedfour Technologies",
    year: "2024",
    stack: ["Java", "Spring Boot", "MongoDB", "React"],
    links: [],
  },
  {
    name: "Healthcare platform",
    what: "Appointment scheduling, real-time communication and AI-assisted symptom analysis.",
    context: "Freelance",
    year: "2022 to 2024",
    stack: ["React", "Node.js", "Express.js", "MongoDB"],
    links: [],
  },
  {
    name: "OutStonne",
    what: "Image-sharing platform with posts, comments, curated collections and Google sign-in.",
    context: "Personal project",
    year: "2022",
    stack: ["React", "Tailwind CSS", "Sanity"],
    links: [
      { label: "Live site", url: "https://outstonne.netlify.app" },
      {
        label: "Source",
        url: "https://github.com/hm-huzaifa/outstonne_social-media-app",
      },
    ],
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}
