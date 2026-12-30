# Matthew Lee’s website

Uhh, I made my website? It uses Next.js and Tailwind. There's not too much of a template to take but if you're digging around here I assume you're getting some value from this repo!

## Run it locally

Use Node.js 24 and pnpm 12.14.0. If you use nvm, `nvm use` picks up the right Node version from `.nvmrc`.

```sh
npm install --global pnpm@12.14.0
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). You don’t need any API keys. The travel maps load their basemap over the internet.

## Where things live

- **Homepage:** [app/page.tsx](app/page.tsx) has my bio, links, and recent posts.
- **Writing:** [app/thoughts/posts.ts](app/thoughts/posts.ts) controls which posts show up and in what order. Each post has its own folder in [app/thoughts](app/thoughts).
- **Travel maps:** Beijing and Japan keep their notes and places alongside their pages. They share the map and reader in [components/travel](components/travel).
- **Bookshelf:** [app/library](app/library) holds the book list, measurements, and shelf code. The covers are in [public/library/covers](public/library/covers).
- **Building UI** — See the [UI guide](ui-skill.md) for component examples, design tokens and lint rules.
- **Styles:** Start with [styles/tokens.css](styles/tokens.css) for colors, type, and spacing, or [app/globals.css](app/globals.css) for site-wide styles.

## Check a change

```sh
pnpm lint
pnpm test
pnpm build
pnpm typecheck
```

For browser tests, run `pnpm exec playwright install chromium` once, then `pnpm test:e2e` after a build. Playwright starts the site on port 3100 and checks navigation, redirects, the bookshelf, and the travel maps.

The optional screenshot tests use Chrome on macOS. Run `PLAYWRIGHT_CHANNEL=chrome pnpm test:visual` to compare the homepage and thoughts page with the saved screenshots.
