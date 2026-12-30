# SiteHeader

[Source](site-header.tsx) · [Styles](site-header.module.css) · [Root layout](../app/layout.tsx)

Mount once above the route content in the root layout. The seal on the thoughts index links home. Only the homepage seal activates stamp mode. Individual posts still use breadcrumbs.

```tsx
<body>
  <SiteHeader />
  {children}
</body>
```

For a new nested route, check that each parent breadcrumb leads somewhere useful. Add a label in the source when the URL segment would make a poor reading label. Test a narrow viewport and tab to the last link.
