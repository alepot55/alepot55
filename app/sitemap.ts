import type { MetadataRoute } from "next"
import { pages } from "@/lib/entries"
import { siteUrl } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...pages().map((p) => p.href)].map((href) => ({ url: `${siteUrl}${href}` }))
}
