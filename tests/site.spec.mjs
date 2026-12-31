import { test, expect } from '@playwright/test';

// These exercise the rendered app: the unit suites already own shelf geometry
// and rich-text parsing, but cannot detect hydration or CSS migration failures.
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
});

for (const width of [390, 1280]) {
  test(`homepage and thoughts layout at ${width}px`, async ({ page }) => {
    const sealRequests = [];
    page.on('request', request => {
      if (request.url().endsWith('/white-name-stamp.svg')) sealRequests.push(request.url());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: "How's it going? I'm Matthew!" })).toBeVisible();
    await expect(page.getByRole('link', { name: 'reading', exact: true })).toHaveAttribute('href', '/library');
    await expect(page.locator('header nav a')).toHaveCount(3);
    const recent = page.getByRole('region', { name: 'thoughts' });
    const recentLinks = await recent.locator('li a').evaluateAll(links => links.map(link => link.pathname));
    await expect(recent.locator('time').first()).toHaveText(/^[A-Z][a-z]{2} \d{4}$/);
    const seal = page.getByRole('img', { name: 'stamp of my name' });
    await seal.evaluate(image => image.decode());
    const sealTop = (await seal.boundingBox()).y;
    // The two pages center the same reference height even when the bio wraps differently.
    const referenceHeight = width === 390 ? 800 : 688;
    expect(sealTop).toBe((page.viewportSize().height - referenceHeight) / 2);
    await page.setViewportSize({ width, height: 1020 });
    expect((await seal.boundingBox()).y).toBe(sealTop + 60);
    await page.setViewportSize({ width, height: 900 });
    if (process.env.VISUAL_CHECK) await expect(page).toHaveScreenshot(`home-${width}.png`, { fullPage: true });
    await page.getByRole('link', { name: 'view all thoughts', exact: true }).click();
    await expect(page).toHaveURL('/thoughts');
    const archiveLinks = await page.locator('main li a').evaluateAll(links => links.map(link => link.pathname));
    expect(recentLinks).toEqual(archiveLinks.slice(0, 3));
    await expect(page.getByRole('link', { name: 'Beijing travel notes', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Japan travel notes', exact: true })).toBeVisible();
    const years = page.locator('main section');
    for (const section of await years.all()) {
      const year = await section.getByRole('heading').innerText();
      const dates = section.locator('time');
      await expect(dates.first()).toBeVisible();
      for (const date of await dates.all()) {
        expect((await date.getAttribute('datetime')).slice(0, 4)).toBe(year);
        await expect(date).toHaveText(/^[A-Z][a-z]{2} \d{1,2}$/);
      }
    }
    await expect(page.locator('a[href="/library"]')).toHaveCount(0);
    await checkHomeNavigation(page);
    const home = page.getByRole('link', { name: 'home', exact: true });
    await expect(home).toHaveText('');
    await expect(home.locator('img')).toHaveAttribute('src', /^data:image\/svg\+xml/);
    await expect(home.locator('img')).toHaveAttribute('loading', 'eager');
    expect((await home.boundingBox()).y).toBe(sealTop);
    await expect(page.getByLabel('Stamp mode')).toHaveCount(0);
    if (process.env.VISUAL_CHECK) await expect(page).toHaveScreenshot(`thoughts-${width}.png`, { fullPage: true });
    await home.click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('button', { name: 'Stamp mode' })).toBeVisible();
    expect(sealRequests).toEqual([]);
  });
}

async function checkHomeNavigation(page) {
  const nav = page.getByRole('navigation', { name: 'Site navigation' });
  const seal = nav.getByRole('link', { name: 'home', exact: true });
  const arrow = nav.getByRole('link', { name: 'back to home' });
  await expect(seal).toHaveAttribute('href', '/');
  await expect(seal.locator('img')).toHaveAttribute('src', /^data:image\/svg\+xml/);
  await expect(arrow).toHaveAttribute('href', '/');
  await expect(arrow.locator('img')).toHaveAttribute('src', '/arrow-up-right.svg');
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
  await expect(page.getByLabel('Stamp mode')).toHaveCount(0);
  const [a, b] = await Promise.all([seal.boundingBox(), arrow.boundingBox()]);
  expect(a.y + a.height / 2).toBeCloseTo(b.y + b.height / 2, 0);
}

test('the library keeps the home seal and arrow above the bookshelf', async ({ page }) => {
  await page.goto('/library');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await checkHomeNavigation(page);
    await expect(page.getByRole('heading', { name: 'library', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { pressed: true })).toBeInViewport();
    const gap = await page.evaluate(() => {
      const search = document.querySelector('input[aria-keyshortcuts="/"]').parentElement.getBoundingClientRect();
      const covers = Array.from(document.querySelectorAll('[data-book-index]'), book => book.getBoundingClientRect());
      const visible = covers.filter(rect => rect.right > 0 && rect.left < innerWidth);
      return Math.min(...visible.map(rect => rect.top)) - search.bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(width === 390 ? 32 : 48);
  }
  await page.getByRole('link', { name: 'back to home' }).click();
  await expect(page).toHaveURL('/');
});

async function checkPostHeader(page) {
  const nav = page.getByRole('navigation', { name: 'Post navigation' });
  const home = nav.getByRole('link', { name: 'home', exact: true });
  await expect(home).toHaveAttribute('href', '/');
  await expect(home.locator('img')).toHaveAttribute('src', /^data:image\/svg\+xml/);
  await expect(nav.getByRole('link', { name: 'thoughts', exact: true })).toHaveAttribute('href', '/thoughts');
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
  await expect(page.getByLabel('Stamp mode')).toHaveCount(0);
}

for (const [slug, title, date] of [
  ['rambler-launch', 'research is the journey', '2026-08-30'],
  ['figma', 'I joined Figma!', '2025-09-15'],
]) {
  test(`thoughts archive opens ${slug} with its title and date`, async ({ page }) => {
    await page.goto('/thoughts');
    const row = page.getByRole('link', { name: title, exact: true });
    await row.locator('time').click();
    await expect(page).toHaveURL(`/thoughts/${slug}`);
    await checkPostHeader(page);
    await expect(page.locator('article h1')).toHaveText(title);
    await expect(page.locator('article time')).toHaveAttribute('datetime', date);
    await expect(page.locator('article p').first()).toBeVisible();
    await page.getByRole('link', { name: 'thoughts', exact: true }).click();
    await expect(page).toHaveURL('/thoughts');
  });
}

test.describe('missing pages on touch screens', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('a single tap scatters ink, repeated taps add prints and home stays usable', async ({ page }) => {
    const response = await page.goto('/thoughts/missing-page', { waitUntil: 'networkidle' });
    expect(response.status()).toBe(404);
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
    const stamps = page.getByRole('button', { name: 'Scatter stamps' });
    const prints = stamps.locator('canvas');
    await expect(prints).toHaveCount(0);
    await page.touchscreen.tap(195, 375);
    await expect(prints).toHaveCount(19);
    await expect(stamps.locator('span').first()).toHaveCSS('animation-duration', '0.24s');
    await page.touchscreen.tap(45, 65);
    await expect(prints).toHaveCount(38);
    await page.getByRole('link', { name: 'home' }).tap();
    await expect(page).toHaveURL('/');
  });
});

test('the 404 supports keyboard stamping, reduced motion and Escape', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/404', { waitUntil: 'networkidle' });
  const stamps = page.getByRole('button', { name: 'Scatter stamps' });
  await stamps.press('Enter');
  await expect(stamps.locator('canvas')).toHaveCount(30);
  await expect(stamps.locator('span').first()).toHaveCSS('animation-name', 'none');
  await page.keyboard.press('Escape');
  await expect(stamps.locator('canvas')).toHaveCount(0);
});

test('the seal stamps across the page until Escape restores navigation', async ({ page }) => {
  await page.goto('/');
  const seal = page.getByRole('button', { name: 'Stamp mode' });
  await seal.click();
  await expect(seal).toHaveAttribute('aria-pressed', 'true');
  const ink = page.locator('header [aria-hidden="true"] > span');
  await page.mouse.move(80, 130);
  await expect(ink.last()).toBeVisible();
  const size = await seal.locator('img').evaluate(image => getComputedStyle(image).width);
  await expect(ink.last()).toHaveCSS('width', size);
  await page.mouse.click(80, 130);
  const prints = page.locator('header canvas');
  await expect(prints.first()).toHaveCSS('width', size);
  const firstImpression = await prints.first().evaluate(canvas => canvas.toDataURL());
  await page.mouse.click(320, 400);
  await expect(ink.filter({ visible: true })).toHaveCount(2);
  await expect(prints).toHaveCount(2);
  const [unchanged, distinct] = await prints.evaluateAll(([first, second], original) =>
    [first.toDataURL() === original, second.toDataURL() !== original], firstImpression);
  expect(unchanged && distinct).toBe(true);
  await page.keyboard.press('Escape');
  await expect(ink).toHaveCount(0);
  await expect(seal).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('link', { name: 'view all thoughts', exact: true }).click();
  await expect(page).toHaveURL('/thoughts');
});

test('tapping the seal again clears stamps on touch screens', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await page.addInitScript(() => {
    window.pulses = [];
    Object.defineProperty(navigator, 'vibrate', { value: ms => Boolean(window.pulses.push(ms)) });
  });
  await page.goto('/');
  const seal = page.getByRole('button', { name: 'Stamp mode' });
  await seal.tap();
  expect(await page.evaluate(() => window.pulses)).toEqual([10]);
  await page.touchscreen.tap(260, 350);
  expect(await page.evaluate(() => window.pulses)).toEqual([10, 10]);
  const marks = page.locator('header [aria-hidden="true"] > span:visible');
  await expect(marks).toHaveCount(1);
  const size = await seal.locator('img').evaluate(image => getComputedStyle(image).width);
  await expect(marks).toHaveCSS('width', size);
  await seal.tap();
  await expect(marks).toHaveCount(0);
  expect(await page.evaluate(() => window.pulses)).toEqual([10, 10, 10]);
  await page.close();
});

test('native switches toggle once per logo tap and once per manual stamp', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'vibrate', { value: undefined });
    Object.defineProperty(HTMLInputElement.prototype, 'switch', { configurable: true, value: false });
  });
  await page.goto('/');
  const seal = page.getByRole('switch', { name: 'Stamp mode' });
  const prints = page.locator('header canvas');
  await seal.tap();
  await expect(seal).toBeChecked();
  await expect(prints).toHaveCount(0);
  const paperSwitch = page.locator('header label input[switch]');
  for (const [index, x] of [260, 110].entries()) {
    await page.touchscreen.tap(x, 350);
    await expect(prints).toHaveCount(index + 1);
    expect(await paperSwitch.isChecked()).toBe(index === 0);
  }
  await seal.tap();
  await expect(seal).not.toBeChecked();
  await expect(prints).toHaveCount(0);
  await page.close();
});

test('reduced motion skips the stamp bounce and still clears the ink', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Stamp mode' }).click();
  await page.mouse.click(200, 200);
  await expect(page.locator('header canvas')).toHaveCount(1);
  await expect(page.locator('header [aria-hidden="true"] > span').first()).toHaveCSS('animation-name', 'none');
  await page.keyboard.press('Escape');
  await expect(page.locator('header canvas')).toHaveCount(0);
});

test('legacy URLs retain permanent redirects', async ({ request }) => {
  for (const [from, to] of [
    ['/thoughts/beijing/map', '/thoughts/beijing'],
    ['/blogs', '/thoughts'], ['/library/prototype', '/library'],
    ['/blogs/japan', '/thoughts/japan'], ['/blog/beijing', '/thoughts/beijing'],
    ['/beijing', '/thoughts/beijing'], ['/thoughts/library', '/library'],
    ['/resume', '/resume.pdf'], ['/a2gs', 'https://matthewlee626.notion.site/a2gs'],
    ['/travels', 'https://matthewlee626.notion.site/travels'],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(response.headers().location, from).toBe(to);
  }
});

test('bookshelf buttons and page-wide arrow keys select the neighboring book', async ({ page }) => {
  await page.goto('/library');
  const selected = page.getByRole('button', { pressed: true });
  await expect(selected).toHaveCount(1);
  const first = await selected.getAttribute('aria-label');
  await page.getByRole('button', { name: 'Next book', exact: true }).click();
  await expect(selected).not.toHaveAttribute('aria-label', first);
  const next = await selected.getAttribute('aria-label');
  await page.getByRole('button', { name: 'Previous book', exact: true }).click();
  await expect(selected).toHaveAttribute('aria-label', first);
  await page.keyboard.press('ArrowRight');
  await expect(selected).toHaveAttribute('aria-label', next);
  await page.keyboard.press('ArrowLeft');
  await expect(selected).toHaveAttribute('aria-label', first);
  await expect(page.getByRole('link', { name: 'request', exact: true })).toHaveCount(0);
});

test('touch swipe advances one book and a reverse swipe restores it', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  page.on('pageerror', error => { throw error; });
  await page.goto('/library');
  const selected = page.getByRole('button', { pressed: true });
  await expect(selected).toHaveCount(1);
  const first = await selected.getAttribute('aria-label');
  const cdp = await context.newCDPSession(page);
  async function swipe(from, to) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y: 400 }] });
    for (let step = 1; step <= 10; step++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from + (to - from) * step / 10, y: 400 }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await swipe(300, 100);
  await expect(selected).not.toHaveAttribute('aria-label', first);
  // Let the physical motion settle before starting an independent gesture.
  await page.waitForTimeout(1000);
  await swipe(100, 300);
  await expect(selected).toHaveAttribute('aria-label', first);
  await context.close();
});

for (const city of ['beijing', 'japan']) {
  test(`${city} map loads its worker and follows a place selected in the article`, async ({ page }) => {
    // Only the remote basemap is fixed; MapLibre, its worker, the GeoJSON sources,
    // React effects and real map controls still run. No third-party network is needed.
    await page.route('https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json', route => route.fulfill({
      json: { version: 8, glyphs: 'https://maps.example.test/{fontstack}/{range}.pbf', sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#e8edf2' } }] },
    }));
    await page.route('https://maps.example.test/**', route => route.fulfill({ body: Buffer.alloc(0), contentType: 'application/x-protobuf' }));
    const worker = page.waitForResponse(response => response.url().endsWith('/maplibre/maplibre-gl-worker.mjs'));
    await page.goto(`/thoughts/${city}`);
    await checkPostHeader(page);
    expect((await worker).status()).toBe(200);
    await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toBeVisible();
    const place = page.locator('article button[data-inline-location], article button[data-map-location]').first();
    await place.click();
    await expect(place).toHaveAttribute('aria-pressed', 'true');
    await expect(place).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    const activePin = page.locator('[aria-label^="Travel note:"][aria-pressed=true]');
    await expect(activePin).toHaveCount(1);
    const pin = page.getByRole('button', { name: await activePin.getAttribute('aria-label'), exact: true });
    const link = page.getByRole('link', { name: /^Open .+ in (Amap|Google Maps)$/ });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', city === 'beijing' ? /^https:\/\/uri.amap.com\/marker\?/ : /^https:\/\/www.google.com\/maps\/search\/\?/);
    await page.keyboard.press('Escape');
    await expect(link).toHaveCount(0);
    await expect(activePin).toHaveCount(0);
    await expect(place).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.maplibregl-map')).toHaveAttribute('aria-busy', 'false');
    await pin.click();
    await expect(place).toHaveAttribute('aria-pressed', 'true');
    await expect(place).toBeInViewport();
    await page.locator('.maplibregl-canvas').click({ position: { x: 40, y: 60 } });
    await expect(activePin).toHaveCount(0);
    await expect(place).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-theme="atlas"]').getByRole('alert')).toHaveCount(0);
  });
}

for (const [city, section, area, next] of [
  ['beijing', 'chaoyang', 'Chaoyang', 'haidian'],
  ['japan', 'ginza', 'Ginza', 'shibuya'],
]) {
  test(`${city} resumes following the text on the first scroll within a section`, async ({ page }) => {
    await page.route('https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json', route => route.fulfill({
      json: { version: 8, sources: {}, layers: [{ id: 'background', type: 'background' }] },
    }));
    await page.goto(`/thoughts/${city}#${section}`);
    const map = page.locator('.maplibregl-map');
    await expect(map).toHaveAttribute('data-section', area);
    const note = page.locator(`#${section} button`).first();
    await note.click();
    const activePin = map.locator('[aria-label^="Travel note:"][aria-pressed=true]');
    await expect(activePin).toHaveCount(1);
    await expect(note).toHaveAttribute('aria-pressed', 'true');
    await page.mouse.move(1020, 420);
    await page.mouse.wheel(0, 45);
    await expect(note).toHaveAttribute('aria-pressed', 'false');
    await expect(activePin).toHaveCount(0);
    await expect(page.getByLabel('Selected location')).toHaveCount(0);
    await expect(map).toHaveAttribute('data-section', area);
    await page.goto(`/thoughts/${city}#${next}`);
    await expect(map).toHaveAttribute('data-section', await page.locator('#' + next).getAttribute('data-map-area'));
  });
}

test('the old Beijing map opens the post and its field notes select the matching pin and text', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json', route => route.fulfill({
    json: { version: 8, sources: {}, layers: [{ id: 'background', type: 'background' }] },
  }));
  await page.goto('/thoughts/beijing/map');
  await expect(page).toHaveURL('/thoughts/beijing');
  await expect(page.locator('article h1')).toHaveText(/Beijing travel notes/i);
  await page.getByRole('button', { name: 'places', exact: true }).click();
  const picker = page.getByRole('combobox', { name: /field notes/i });
  await picker.selectOption('1');
  await expect(page.getByText(/The imperial seat of the Ming and Qing dynasties\. The travel notes/i)).toBeVisible();
  await page.getByRole('button', { name: 'back to map' }).click();
  await expect(picker).toBeHidden();
  await expect(page.getByRole('button', { name: /Travel note: Forbidden Palace/ })).toHaveAttribute('aria-pressed', 'true');
  const entry = page.locator('[data-map-location="1"] button').first();
  await expect(entry).toBeInViewport();
  // The note enters the viewport before its smooth jump to the reading pane ends.
  // Wait for that jump before testing a separate manual scroll.
  await expect.poll(() => entry.evaluate(button => {
    const rect = button.getBoundingClientRect();
    const margin = parseFloat(getComputedStyle(button).scrollMarginTop);
    return Math.abs(rect.top + rect.height / 2 - (innerHeight + margin) / 2);
  })).toBeLessThan(2);
  await expect(entry).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(200, 660);
  await page.mouse.wheel(0, 80);
  await expect(entry).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.maplibregl-map')).toHaveAttribute('data-section', 'Center');
});

test('Beijing keeps pins and roads together and links stations in both directions', async ({ page }) => {
  await page.route('https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json', route => route.fulfill({
    json: { version: 8, sources: {}, layers: [{ id: 'background', type: 'background' }] },
  }));
  await page.goto('/thoughts/beijing#geography');
  const map = page.locator('[aria-label="Interactive map of Beijing"]');
  const roads = map.locator('button[aria-label$="Ring Road"]');
  await expect(roads).toHaveText(['2nd ring road', '3rd ring road', '4th ring road', '5th ring road', '6th ring road']);
  const pins = map.locator('[data-category]');
  await expect(pins.filter({ visible: true })).toHaveCount(await pins.count());
  const dongzhimen = map.getByRole('button', { name: /Travel note: Dongzhimen/ });
  const caoqiao = map.getByRole('button', { name: /Travel note: Caoqiao/ });
  await expect(dongzhimen).toBeInViewport();
  await expect(caoqiao).toBeInViewport();
  await page.getByRole('button', { name: 'Dongzhimen (东直门)', exact: true }).click();
  await expect(dongzhimen).toHaveAttribute('aria-pressed', 'true');
  await expect(roads).toHaveCount(5);
  await expect(map).toHaveAttribute('aria-busy', 'false');
  await caoqiao.click();
  await expect(page.getByRole('button', { name: 'Caoqiao (草桥)', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(dongzhimen).toBeInViewport();
  await expect(caoqiao).toHaveAttribute('aria-pressed', 'true');
  await expect(map).toHaveAttribute('aria-busy', 'false');
  await page.getByRole('button', { name: 'Show 4th Ring Road' }).click();
  const fourth = map.getByRole('button', { name: '4th Ring Road', exact: true });
  await expect(fourth).toHaveAttribute('aria-pressed', 'true');
  await expect(caoqiao).toHaveAttribute('aria-pressed', 'false');
  // The button is pressed as soon as the road is selected, before it stops moving.
  await expect(map).toHaveAttribute('aria-busy', 'false');
  await fourth.click();
  await expect(map).toHaveAttribute('data-routes', 'ring-roads');
  await expect(map).toHaveAttribute('aria-busy', 'false');
  await map.getByRole('button', { name: '2nd Ring Road', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Show 2nd Ring Road' })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(roads).toHaveCount(5);
  await expect(map).not.toHaveAttribute('data-routes');
  await expect(map.locator('[data-category="airport"]').first()).toBeVisible();
  await expect(page.locator('[data-theme="atlas"]').getByRole('alert')).toHaveCount(0);
});

for (const width of [390, 1084]) {
  test(`Beijing labels the current section's pins at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1080 });
    await page.route('https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json', route => route.fulfill({
      json: { version: 8, sources: {}, layers: [{ id: 'background', type: 'background' }] },
    }));
    await page.goto('/thoughts/beijing#chaoyang');
    const map = page.locator('[aria-label="Interactive map of Beijing"]');
    const labels = map.locator('[data-area="Chaoyang"][data-placed]');
    const sanlitun = map.getByText('Sanlitun', { exact: true });
    await expect(map.getByText('Chaoyang Park', { exact: true })).toBeVisible();
    await expect(map.getByText('Workers’ Stadium', { exact: true })).toBeVisible();
    await expect(sanlitun).toBeVisible();
    const boxes = await labels.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()));
    for (const [index, a] of boxes.entries()) {
      for (const b of boxes.slice(index + 1)) {
        expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true);
      }
    }
    await page.goto('/thoughts/beijing#haidian');
    await expect(map.getByText('Summer Palace', { exact: true })).toBeVisible();
    await expect(sanlitun).toBeHidden();
    await page.goto('/thoughts/beijing#chaoyang');
    await expect(sanlitun).toHaveAttribute("data-placed", "");
    await sanlitun.click();
    await expect(page.locator('#chaoyang [data-map-location="25"] button').first()).toHaveAttribute('aria-pressed', 'true');
  });
}

test('library search carries results across views and opens the selected book', async ({ page }) => {
  await page.goto('/library');
  const search = page.getByRole('textbox', { name: 'Search by title or author' });
  await search.fill('embrace');
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(search).toHaveValue('');
  await search.fill('soren iverson');
  await expect(page.getByRole('row')).toHaveCount(2);
  await page.getByRole('button', { name: 'grid', exact: true }).click();
  await page.getByRole('button', { name: /Can You Imagine/ }).click();
  await expect(page.getByRole('button', { pressed: true })).toHaveAccessibleName('Can You Imagine?, by Soren Iverson');
});
