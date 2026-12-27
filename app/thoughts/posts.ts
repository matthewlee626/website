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
    description: "Explore Beijing’s history, food, and neighborhoods with my travel notes and an interactive map.",
  },
  {
    visible: false,
    slug: "library",
    writtenOn: "2026-08-26",
    title: "Library",
    description: "Browse my bookshelf, from design and political economy to science fiction.",
  },
  {
    visible: true,
    slug: "japan",
    writtenOn: "2026-02-21",
    title: "Japan travel notes",
    description: "My notes on Tokyo neighborhoods, Kansai day trips, food, shopping, and shrines, with an interactive map.",
  },
];

export const visiblePosts = posts.filter(post => post.visible);
