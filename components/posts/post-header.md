# PostHeader

[Source](post-header.tsx) · [Styles](post-header.module.css) · [Japan example](../../app/thoughts/japan/page.tsx)

Render this on the server before the introduction. It includes the home seal, archive link, title and publication date. Take both from the same [post entry](../../app/thoughts/posts.ts) when possible.

```tsx
<PostHeader title={post.title} writtenOn={post.writtenOn} />
```

This is the article's primary heading. Omit the surrounding layout's title and start sections at h2. For a list entry, use a link and [PostDate](post-date.md) instead.
