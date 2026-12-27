import type { Metadata } from "next";
import { posts } from "./thoughts/posts";

const siteName = "Matthew Lee";
const image = {
  url: "/social-card.png",
  width: 1200,
  height: 630,
  alt: "Matthew Lee and his white name seal on blue",
};

export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName,
      url: path,
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      creator: "@matthewlee626",
      title,
      description,
      images: [image],
    },
  };
}

export function postMetadata(slug: string): Metadata {
  const post = posts.find(post => post.slug === slug);
  if (!post) throw new Error(`Missing post metadata for ${slug}`);
  return pageMetadata(`/thoughts/${slug}`, `${post.title} · ${siteName}`, post.description);
}
