# MapPlaceTitle

[Source](map-place-title.tsx) · [Place type](types.ts) · [Map integration](travel-map.tsx)

Use when a selected place has a known name and coordinates. For an unnamed basemap feature, keep the heading plain.

```tsx
<h2><MapPlaceTitle place={place} language={config.language} /></h2>
```

Pass the atlas language, independent of the reader's browser locale. Chinese maps open Amap and other maps open Google Maps. Keep coordinates in WGS84 longitude, latitude order. The component adapts the order for each destination.
