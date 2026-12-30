# PostHeader

[Source](post-header.tsx) · [Styles](post-header.module.css) · [Japan example](../../app/thoughts/japan/japan-reader.tsx)

Place the title and publication date before the introduction, inside the reading column. Take both from the same [post entry](../../app/thoughts/posts.ts) when possible.

```tsx
<PostHeader title={post.title} writtenOn={post.writtenOn} />
```

This is the article's primary heading. Omit the surrounding layout's title and start sections at h2. For a list entry, use a link and [PostDate](post-date.md) instead.
