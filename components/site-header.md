# SiteHeader

[Source](site-header.tsx) · [Thoughts](../app/thoughts/page.tsx) · [Library](../app/library/page.tsx)

Render the shared navigation on the server above the page heading. The seal and home arrow both lead to the homepage. Use the post variant inside [PostHeader](posts/post-header.md) to send the arrow to the archive.

```tsx
<SiteHeader />
<SiteHeader post />
```

The parent controls width and spacing. Only the homepage seal activates stamp mode.
