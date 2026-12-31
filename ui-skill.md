# Building UI for this site

Start with the nearest page that solves the same problem. Use the guides below to choose a component, then follow its source link for accepted props, variants and behavior.

## Choose the right place for a change

| Change | Where it belongs |
| --- | --- |
| Site colors, type, spacing, focus or motion | [Design tokens](styles/tokens.css). Check the scoped atlas theme before changing a map color. |
| Site-wide defaults or keyboard focus | [Global styles](app/globals.css) |
| A utility for an existing token | [Tailwind mapping](tailwind.config.ts). Reference the CSS variable so the theme still works. |
| A reusable appearance or interaction | The component and its local styles. Give distinct uses a named prop, as in [PageHeading](components/ui/page-heading.tsx). |
| Position, width or spacing between components | A parent element in the page. Use a CSS module for complex responsive layouts. |
| Measured book covers, map geometry or stamp positions | The feature that computes those values. Keep measurements local. |

In JSX, use `text-link`, `text-muted-foreground` and `bg-background` for the corresponding roles. In CSS modules, use `var(--color-link)`, `var(--color-text-muted)` and `var(--color-canvas)`. The focus ring stores HSL channels and needs `hsl(var(--ring))`.

## Compose the page

1. Use one main landmark and one visible page title. The library and thoughts index use [SiteHeader](components/site-header.md) for the seal and home arrow. Post pages use [PostHeader](components/posts/post-header.md). [PageLayout](components/page-layout.md) supplies the main landmark for subpages.
2. Keep the site's lowercase presentation in CSS. Preserve proper names, acronyms and meaningful accessible labels in the source.
3. Use links for navigation and buttons for actions. Give icon-only controls an accessible name. Keep focus visible and provide a keyboard path for gestures. Check reduced motion when adding animation.
4. Put spacing on a parent and choose a component variant for appearance. Avoid styling another component's descendants or passing styling props through spreads.

```tsx
<PageLayout>
  <div className="mx-auto max-w-3xl px-6 py-8">
    <PageHeading variant="archive">Thoughts</PageHeading>
    <p className="mt-6">
      <TextLink href="/library" target="_self">Browse the library</TextLink>
    </p>
  </div>
</PageLayout>
```

## Component guides

| Goal | Guide |
| --- | --- |
| Frame a subpage or update its navigation | [PageLayout](components/page-layout.md) · [SiteHeader](components/site-header.md) |
| Title a page or link from prose | [PageHeading](components/ui/page-heading.md) · [TextLink](components/text-link.md) |
| Link back to the homepage | [HomeSeal](components/home-seal.md) |
| Introduce a post or format its date | [PostHeader](components/posts/post-header.md) · [PostDate](components/posts/post-date.md) |
| Connect travel notes to a map | [TravelReader](components/travel/travel-reader.md) · [TravelMap](components/travel/travel-map.md) |
| Render sections and linked place names | [TravelArticle](components/travel/travel-article.md) · [RichText](components/travel/rich-text.md) |
| Show a selected place | [PlacePhoto](components/travel/place-photo.md) · [MapPlaceTitle](components/travel/map-place-title.md) |

## Check the change

- Run `pnpm lint`. The [UI rule](lint.mjs) rejects explicit `style`, `className` and `headerClassName` props on components imported from `components/`. Native elements and third-party components keep their own APIs.
- For a new shared component, add a Markdown file beside the TSX with the same basename. Link the implementation, show a working example, explain when to use it and add the guide above. Run `pnpm test` to check coverage.
- Follow the [verification steps](README.md#check-a-change). Check desktop and narrow widths, tab through controls, and test touch where gestures matter.
