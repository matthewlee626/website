# TravelReader

[Source](travel-reader.tsx) · [Layout](reader.module.css) · [Japan example](../../app/thoughts/japan/japan-reader.tsx)

Use for a travel post where reading and pin selection should stay in sync. Pass a server-rendered PostHeader to the client reader as `header`. It appears above the sticky map on small screens and above the notes on desktop.

```tsx
<TravelReader config={japanMap} header={header}>
  {(select, activeId) => (
    <TravelArticle sections={sections} aliases={aliases} select={select} activeId={activeId} />
  )}
</TravelReader>
```

Keep one selection in the reader. For custom sections, use `data-map-area` for scroll tracking and `data-map-location` on the destination for a pin jump. Use IDs from the same city config. Check both directions on a phone so a jumped-to name stays below the map.

A pin jump keeps its selection until the reader scrolls. Refit the current area on that first scroll, even within the same section. Keep the open field notes picker stable while the page scrolls behind it.
