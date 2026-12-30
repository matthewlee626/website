# TextLink

[Source](text-link.tsx) · [Base styling](../app/globals.css) · [Homepage examples](../app/page.tsx)

Use in running text where the destination is part of a sentence. Choose a descriptive phrase that makes sense when read out of context.

```tsx
<p>
  I like <TextLink href="/library" target="_self">reading</TextLink>
  {" "}and work on <TextLink href="https://figma.com/make">Figma Make</TextLink>.
</p>
```

Set `target="_self"` for internal navigation. External references open in a new tab by default. For an icon-only profile link, use Next.js Link with an accessible name and a generous hit area.
