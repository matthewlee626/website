# TravelReader

[Source](travel-reader.tsx) · [Layout](reader.module.css) · [Japan example](../../app/thoughts/japan/japan-reader.tsx)

Use for a travel post where reading and pin selection should stay in sync. Compose it in a client component. It includes the main landmark, sticky map and article.

```tsx
<TravelReader config={japanMap}>
  {(select, activeId) => (
    <>
      <PostHeader title={post.title} writtenOn={post.writtenOn} />
      <TravelArticle sections={sections} aliases={aliases} select={select} activeId={activeId} />
    </>
  )}
</TravelReader>
```

Keep one selection in the reader. For custom sections, use `data-map-area` for scroll tracking and `data-map-location` on the destination for a pin jump. Use IDs from the same city config. Check both directions on a phone so a jumped-to name stays below the map.
