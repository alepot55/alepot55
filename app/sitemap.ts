import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/site"
import { WORKS } from "@/lib/works"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...WORKS.map((p) => p.href)].map((href) => ({ url: `${siteUrl}${href}` }))
}
