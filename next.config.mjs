/**
 * The site is at two addresses. alessandropotenza.com is Vercel, at the root. alepot55.github.io/alepot55 is GitHub Pages, and
 * a build for it needs the prefix. Previews and local dev are at the root too.
 */
const isGitHubPages = process.env.NODE_ENV === "production" && !process.env.VERCEL
const basePath = isGitHubPages ? "/alepot55" : ""

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath ? `${basePath}/` : "",
  images: {
    unoptimized: true,
  },
  // the client needs the same prefix the build used, for assets it requests
  // itself (the chess piece SVGs), so it is not guessed twice
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  trailingSlash: true,
  // Every page is static, so what has been fetched is good for the whole visit. By itself Next forgets it after 30 seconds, or 5 minutes, and
  // asks again as the reader presses: the page would go away and come back the same, and then change
  experimental: { staleTimes: { dynamic: 86400, static: 86400 } },
}

export default nextConfig
