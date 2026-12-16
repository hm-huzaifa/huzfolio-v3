import type { MetadataRoute } from "next";
import { PROFILE } from "@/content/profile";

const SITE_URL = process.env.SITE_URL ?? PROFILE.siteUrl;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
