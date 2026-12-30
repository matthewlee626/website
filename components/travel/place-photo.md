# PlacePhoto

[Source](place-photo.tsx) · [Styles](map.module.css) · [Map integration](travel-map.tsx)

Use for the selected place on an embedded map. Key it by place ID so the next selection starts on its first photo and gets a fresh list of available images.

```tsx
<PlacePhoto
  key={place.id}
  name={place.name}
  photos={place.photos}
  title={<MapPlaceTitle place={place} language={config.language} />}
/>
```

Keep the name meaningful on its own because a place can have no usable photos. Describe what distinguishes each view in its alt text. Check a missing image and a multi-photo selection.
