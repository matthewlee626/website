# RichText

[Source](rich-text.tsx) · [Rendering tests](../../scripts/test-travel-rich-text.cjs) · [Beijing example](../../app/thoughts/beijing/beijing-reader.tsx)

Render inline travel prose inside a paragraph or list item. Pass the reader's selection pair so a place name can select its pin and reflect the current selection.

```tsx
<p>
  <RichText text={paragraph} aliases={aliases} select={select} activeId={activeId} />
</p>
```

Only link names with an unambiguous destination. Avoid common words that would turn unrelated prose into controls. Keep the original text for alias matching and use `transform` to add translated labels. The renderer can emit buttons and links, so keep it outside other interactive elements.
