// Keep posts newest first.
// Add each post here and create its page at app/thoughts/<slug>/page.tsx.
// Set visible to false to hide a post from site listings; its URL stays accessible.
type ThoughtPost = { visible: boolean; slug: string; title: string; description: string; writtenOn?: string };

export const posts: ThoughtPost[] = [
  {
    visible: true,
    slug: "rambler-launch",
    writtenOn: "2026-08-30",
    title: "research is the journey",
    description: "A writing tool we prototyped at Berkeley made it onto the Pixel 11 keyboard.",
  },
  {
    visible: true,
    slug: "beijing",
    writtenOn: "2026-08-29",
    title: "Beijing travel notes",
    description: "Explore Beijing’s history, food, and neighborhoods with my travel notes and an interactive map.",
  },
  {
    visible: true,
    slug: "japan",
    writtenOn: "2026-02-21",
    title: "Japan travel notes",
    description: "My notes on Tokyo neighborhoods, Kansai day trips, food, shopping, and shrines, with an interactive map.",
  },
  {
    visible: true,
    slug: "figma",
    writtenOn: "2025-09-15",
    title: "I joined Figma!",
    description: "I’m working on Figma Make in San Francisco. Here’s why I’m excited about making it easier to try out design ideas.",
  },
];

export const visiblePosts = posts.filter(post => post.visible);

export function getPost(slug: string) {
  const post = posts.find(post => post.slug === slug);
  if (!post) throw new Error(`Missing post metadata for ${slug}`);
  return post;
}
