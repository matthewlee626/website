# PageLayout

[Source](page-layout.tsx) · [Styles](page-layout.module.css) · [Example page](../app/thoughts/page.tsx)

Use this once for a subpage. Pass a short title when the standard header is enough. Omit it when the page has a toolbar or a [PostHeader](posts/post-header.md). [TravelReader](travel/travel-reader.md) already includes this frame.

```tsx
<PageLayout title="Notes">
  <section aria-label="Recent notes">{entries}</section>
</PageLayout>
```

Place content widths, gutters and grid columns on an inner element. Keep the main landmark full width so a sticky map or a wide shelf can use the available space.
