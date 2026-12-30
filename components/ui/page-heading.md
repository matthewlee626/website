# PageHeading

[Source and variants](page-heading.tsx) · [Base typography](../../app/globals.css) · [Library example](../../app/library/library.tsx)

Use for the page's primary heading. Reserve `intro` for the homepage greeting, `title` for the library and post titles, and `archive` for the thoughts index. The default fits a plain subpage header.

```tsx
<div className="mb-6 w-full max-w-[34rem]">
  <PageHeading variant="intro">How’s it going? I’m Matthew!</PageHeading>
</div>
```

Keep line length and margins on the parent. Use a native h2 or h3 for subsections. [PostHeader](../posts/post-header.md) already renders a PageHeading.
