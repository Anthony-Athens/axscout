import type { Metadata } from "next";

import { SITE_URL } from "@/lib/site";

const OG_IMAGE_ALT = "AXScout — baseball intelligence for every matchup";

export function absoluteUrl(path = "/") {
  return new URL(path, `${SITE_URL}/`).toString();
}

export function createPageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = absoluteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    // Page-level openGraph replaces the parent's, so point at the dark
    // share image (app/opengraph-image.tsx) explicitly on every page.
    openGraph: {
      title,
      description,
      siteName: "AXScout",
      type: "website",
      url,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: OG_IMAGE_ALT }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: "/twitter-image", alt: OG_IMAGE_ALT }],
    },
  };
}
