import type { MetadataRoute } from "next"
import { pages } from "@/lib/entries"

const siteUrl = "https://alepot55.github.io/alepot55"

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  return [{ url: `${siteUrl}/`, lastModified }, ...pages().map((p) => ({ url: `${siteUrl}${p.href}`, lastModified }))]
}
