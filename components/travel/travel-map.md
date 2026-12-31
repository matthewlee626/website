# TravelMap

[Source](travel-map.tsx) · [Config types](types.ts) · [Map styles](map.module.css) · [Beijing configuration](../../app/thoughts/beijing/map-config.ts)

Use inside [TravelReader](travel-reader.md) so the notes, pins and route selection share one state. Set `showPlacePicker` in the city configuration to offer the field notes and location picker.

```tsx
<TravelMap config={beijingMap} area={area} locationId={locationId} onPlaceSelect={selectFromMap} />
```

Keep city data in the route. Use stable place IDs and WGS84 longitude, latitude pairs. When changing the [atlas tokens](../../styles/tokens.css), reload the map to check canvas colors. Test pin selection, Escape and retry after a basemap failure.
