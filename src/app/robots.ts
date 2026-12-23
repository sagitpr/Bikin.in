import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const DISALLOWED_PRIVATE_PATHS = [
  "/api/",
  "/admin/",
  "/dashboard/",
  "/projects/",
  "/login",
];

export default function robots(): MetadataRoute.Robots {
  const isVercelPreview =
    Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

  if (isVercelPreview) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

  return {
    rules: [
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "GPTBot",
          "PerplexityBot",
          "ClaudeBot",
          "Google-Extended",
          "*",
        ],
        allow: "/",
        disallow: DISALLOWED_PRIVATE_PATHS,
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
