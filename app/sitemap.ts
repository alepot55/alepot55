import type { MetadataRoute } from "next"
import { pages } from "@/lib/entries"
import { siteUrl } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  return [{ url: `${siteUrl}/`, lastModified }, ...pages().map((p) => ({ url: `${siteUrl}${p.href}`, lastModified }))]
}
