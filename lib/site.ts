/** The address the site is published at. Canonical links and link previews need it whole. */
export const siteUrl = "https://alepot55.github.io/alepot55"

/** The picture a chat or a feed shows next to a link. Drawn by scripts/profile/build.py. */
export const preview = {
  url: `${siteUrl}/preview.png`,
  width: 1200,
  height: 630,
  alt: "Alessandro Potenza, Forward Deployed AI Engineer, BCG X, Milan, under a picture of 32 pull requests",
}

/** Keep a number on the same line as its unit. */
export function glue(text: string) {
  return text.replace(/(\d) (?=(?:cm|m|ms|km|MB|GB|percent|times|x \d)\b)/g, "$1\u00a0").replace(/\bx (?=\d)/g, "x\u00a0")
}
