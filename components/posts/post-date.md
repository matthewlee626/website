# PostDate

[Source](post-date.tsx) · [Styles](post-header.module.css) · [Post metadata](../../app/thoughts/posts.ts)

Pass the post's original calendar date in YYYY-MM-DD form. Keep it as a string so the displayed day stays consistent across time zones. Leave an unknown date empty.

```tsx
<PostDate date={post.writtenOn} monthOnly />
```

Use month and year on the compact homepage list. Show the full date in the archive and article header. Reuse the same metadata in every view.
