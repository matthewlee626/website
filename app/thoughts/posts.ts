// Keep posts newest first.
// Add each post here and create its page at app/thoughts/<slug>/page.tsx.
// Set visible to false to hide a post from site listings; its URL stays accessible.
type ThoughtPost = { visible: boolean; slug: string; title: string; description: string; writtenOn?: string };

export const posts: ThoughtPost[] = [
  {
    visible: true,
    slug: "beijing",
    writtenOn: "2026-08-29",
    title: "Beijing travel notes",
    description: "the imperial capital has much to see",
  },
  {
    visible: false,
    slug: "library",
    writtenOn: "2026-08-26",
    title: "library",
    description: "books are a reflection of the soul",
  },
  {
    visible: true,
    slug: "japan",
    writtenOn: "2026-02-21",
    title: "Japan travel notes",
    description: "Tokyo neighborhoods, Kansai day trips, and notes on food, shopping, and shrines.",
  },
];

export const visiblePosts = posts.filter(post => post.visible);
