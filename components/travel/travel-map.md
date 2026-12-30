# TravelMap

[Source](travel-map.tsx) · [Config types](types.ts) · [Map styles](map.module.css) · [Standalone example](../../app/thoughts/beijing/map/page.tsx)

Use directly for a standalone map with its own location picker. For maps next to an article, use [TravelReader](travel-reader.md) to connect the map to the notes.

```tsx
<PageLayout>
  <TravelMap config={beijingMap} />
</PageLayout>
```

Keep city data in the route. Use stable place IDs and WGS84 longitude, latitude pairs. When changing the [atlas tokens](../../styles/tokens.css), reload the map to check canvas colors. Test pin selection, Escape and retry after a basemap failure.
