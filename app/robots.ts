import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/site"

// A search engine reads it at the root of a host only: on alessandropotenza.com, and not under the prefix of GitHub Pages
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
