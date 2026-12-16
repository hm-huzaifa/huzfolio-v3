import type { MetadataRoute } from "next";
import { PROFILE } from "@/content/profile";
import { CASE_STUDIES } from "@/content/projects";

const SITE_URL = process.env.SITE_URL ?? PROFILE.siteUrl;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...CASE_STUDIES.map((study) => ({
      url: `${SITE_URL}/work/${study.slug}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}
