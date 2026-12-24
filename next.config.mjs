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
  // every page is static, and a reader stays on one longer than the 30 seconds a prefetch lasts
  experimental: { staleTimes: { dynamic: 300 } },
}

export default nextConfig
