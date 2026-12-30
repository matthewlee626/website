# TravelArticle

[Source](travel-article.tsx) · [Section and block types](types.ts) · [Japan example](../../app/thoughts/japan/japan-reader.tsx)

Use when the notes fit a sequence of headings, paragraphs, images and lists. Place the article after [PostHeader](../posts/post-header.md) inside the reader callback.

```tsx
<TravelArticle sections={articleSections} aliases={aliases} select={select} activeId={activeId} />
```

Keep section IDs stable for links. Use a map area for a neighborhood and a location ID for a specific pin. Supply descriptive alt text and original dimensions for each image. For custom sections such as Beijing’s ring roads, compose the section manually and reuse [RichText](rich-text.md).
