import { test, expect } from '@playwright/test';

// These exercise the rendered app: the unit suites already own shelf geometry
// and rich-text parsing, but cannot detect hydration or CSS migration failures.
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
});

for (const width of [390, 1280]) {
  test(`homepage and thoughts layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: "How's it going? I'm Matthew!" })).toBeVisible();
    await expect(page.getByRole('link', { name: 'reading', exact: true })).toHaveAttribute('href', '/library');
    await expect(page.locator('header nav a')).toHaveCount(3);
    const recent = page.getByRole('region', { name: 'thoughts' });
    const recentLinks = await recent.locator('li a').evaluateAll(links => links.map(link => link.pathname));
    await expect(recent.locator('time').first()).toHaveText(/^[A-Z][a-z]{2} \d{4}$/);
    await page.getByRole('img', { name: 'stamp of my name' }).evaluate(image => image.decode());
    if (process.env.VISUAL_CHECK) await expect(page).toHaveScreenshot(`home-${width}.png`, { fullPage: true });
    await page.getByRole('link', { name: 'view all thoughts', exact: true }).click();
    await expect(page).toHaveURL('/thoughts');
    const archiveLinks = await page.locator('main li a').evaluateAll(links => links.map(link => link.pathname));
    expect(recentLinks).toEqual(archiveLinks.slice(0, 3));
    await expect(page.getByRole('link', { name: 'beijing travel notes', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'japan travel notes', exact: true })).toBeVisible();
    await expect(page.locator('a[href="/library"]')).toHaveCount(0);
    if (process.env.VISUAL_CHECK) await expect(page).toHaveScreenshot(`thoughts-${width}.png`, { fullPage: true });
  });
}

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

test('holding the seal repeats every second until release and a click clears all prints', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    window.pulses = [];
    Object.defineProperty(navigator, 'vibrate', { value: ms => Boolean(window.pulses.push(ms)) });
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const seal = page.getByRole('button', { name: 'Stamp mode' });
  const prints = page.locator('header canvas');
  await seal.hover();
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await page.mouse.down();
  await page.clock.runFor(499);
  await expect(prints).toHaveCount(0);
  await page.clock.runFor(1);
  await expect(prints).toHaveCount(30);
  await expect(seal).toHaveCSS('scale', '1.07');
  const first = await prints.first().evaluate(canvas => canvas.toDataURL());
  await page.clock.runFor(999);
  await expect(prints).toHaveCount(30);
  await page.clock.runFor(1);
  await expect(prints).toHaveCount(60);
  await page.clock.runFor(1000);
  await expect(prints).toHaveCount(90);
  await expect(seal).toHaveCSS('scale', '1.07');
  expect(await prints.first().evaluate(canvas => canvas.toDataURL())).toBe(first);
  expect(await page.evaluate(() => window.pulses)).toEqual([20, 20, 20]);
  await page.clock.runFor(1000);
  await expect(prints).toHaveCount(120);
  await page.clock.runFor(1000);
  await expect(prints).toHaveCount(150);
  // Force removals from the end, middle and beginning of the previous batches.
  await prints.evaluateAll(nodes => {
    nodes.forEach((node, i) => { node.dataset.order = String(i); });
    const random = Math.random;
    const picks = [0.999, 0.5, 0];
    Math.random = () => picks.shift() ?? random();
  });
  await page.clock.runFor(1000);
  await expect(prints).toHaveCount(160);
  const survivors = await prints.evaluateAll(nodes => nodes.filter(node => node.dataset.order).map(node => Number(node.dataset.order)));
  expect(survivors).toHaveLength(130);
  for (const index of [149, 74, 0]) expect(survivors).not.toContain(index);
  await page.mouse.up();
  await page.clock.runFor(2000);
  await expect(prints).toHaveCount(160);
  await expect(seal).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => window.pulses)).toEqual(Array(6).fill(20));
  await page.clock.resume();
  await expect(seal).toHaveCSS('scale', 'none');
  await seal.click();
  await expect(prints).toHaveCount(0);
});

test('dragging cancels the seal hold and Space can stamp without vibration support', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.addInitScript(() => Object.defineProperty(navigator, 'vibrate', { value: undefined }));
  await page.goto('/');
  const seal = page.getByRole('button', { name: 'Stamp mode' });
  await seal.hover();
  await page.mouse.down();
  const box = await seal.boundingBox();
  await page.mouse.move(box.x + box.width / 2 + 10, box.y + box.height / 2);
  await page.mouse.up();
  await expect(seal).toHaveAttribute('aria-pressed', 'false');
  await seal.focus();
  await page.keyboard.down('Space');
  await expect(page.locator('header canvas')).toHaveCount(42);
  await page.keyboard.up('Space');
  await expect(seal).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('header canvas')).toHaveCount(0);
});

test('a touch hold prints within the viewport and retries blocked haptics on release', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await page.addInitScript(() => {
    window.pulses = [];
    Object.defineProperty(navigator, 'vibrate', { value: ms => window.pulses.push(ms) > 1 });
  });
  await page.goto('/');
  const seal = page.getByRole('button', { name: 'Stamp mode' });
  const box = await seal.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const touchPoints = [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  const prints = page.locator('header canvas');
  await expect(prints).toHaveCount(19);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(seal).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => prints.evaluateAll(nodes => nodes.filter(node => {
    const rect = node.getBoundingClientRect();
    return rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight;
  }).length)).toBe(19);
  await page.touchscreen.tap(260, 350);
  await expect(prints).toHaveCount(20);
  expect(await page.evaluate(() => window.pulses)).toEqual([20, 20, 10]);
  await seal.tap();
  await expect(prints).toHaveCount(0);
  expect(await page.evaluate(() => window.pulses)).toEqual([20, 20, 10, 10]);
  await page.close();
});

test('touch devices with native switches use one seal control and preserve stamps on release', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  // Exercise the WebKit branch in Chromium CI. Only real hardware can verify the tick.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'vibrate', { value: undefined });
    Object.defineProperty(HTMLInputElement.prototype, 'switch', { configurable: true, value: false });
  });
  await page.goto('/');
  const seal = page.getByRole('switch', { name: 'Stamp mode' });
  const prints = page.locator('header canvas');
  await expect(seal).toHaveAttribute('switch', '');
  const label = seal.locator('..');
  const target = label.locator('span[aria-hidden]');
  await expect(target).toHaveCSS('user-select', 'text');
  await expect(target).toHaveCSS('color', 'rgba(0, 0, 0, 0)');
  await expect(page.getByRole('button', { name: 'Stamp mode' })).toHaveCount(0);
  const box = await seal.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const touchPoints = [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }];
  for (const count of [38, 57, 76]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
    await expect(target).toHaveText('印');
    if (count === 38) {
      const allowed = await target.evaluate(node =>
        node.dispatchEvent(new Event('selectstart', { bubbles: true, cancelable: true })));
      expect(allowed).toBe(false);
      await target.dispatchEvent('pointercancel', { pointerType: 'touch' });
      await expect(target).toBeEmpty();
    } else if (count === 57) {
      // Some WebKit versions report a selection without a cancelable selectstart.
      await target.evaluate(node => document.getSelection().selectAllChildren(node));
      await expect.poll(() => page.evaluate(() => document.getSelection().toString())).toBe('');
    }
    await expect(prints).toHaveCount(count);
    await expect(target).toBeEmpty();
    await expect(label).toHaveCSS('user-select', 'none');
    await expect(target).toHaveCSS('user-select', 'none');
    await expect(label).toHaveCSS('scale', '1.07');
    // A first hold must leave the native toggle to the release gesture.
    expect(await seal.isChecked()).toBe(count > 38);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(seal).toBeChecked();
    await expect(target).toBeEmpty();
    await expect(label).toHaveCSS('scale', 'none');
    await expect(prints).toHaveCount(count);
  }
  const paperSwitch = page.locator('header label[aria-hidden] input[switch]');
  for (const [index, x] of [260, 110].entries()) {
    await page.touchscreen.tap(x, 350);
    await expect(prints).toHaveCount(77 + index);
    expect(await paperSwitch.isChecked()).toBe(index === 0);
    const rect = await prints.last().locator('..').evaluate(node => [node.offsetLeft, node.offsetTop]);
    expect(rect).toEqual([x, 350]);
  }
  await label.tap();
  await expect(seal).not.toBeChecked();
  await expect(prints).toHaveCount(0);
  const bio = page.locator('main p').first();
  await bio.evaluate(node => document.getSelection().selectAllChildren(node));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  expect(await page.evaluate(() => document.getSelection().toString())).toContain('engineer');
  await page.close();
});

test('tapping the seal again clears stamps on touch screens', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await page.goto('/');
  const seal = page.getByRole('button', { name: 'Stamp mode' });
  await seal.tap();
  await page.touchscreen.tap(260, 350);
  const marks = page.locator('header [aria-hidden="true"] > span:visible');
  await expect(marks).toHaveCount(1);
  const size = await seal.locator('img').evaluate(image => getComputedStyle(image).width);
  await expect(marks).toHaveCSS('width', size);
  await seal.tap();
  await expect(marks).toHaveCount(0);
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
    await pin.click();
    await expect(place).toHaveAttribute('aria-pressed', 'true');
    await expect(place).toBeInViewport();
    await page.locator('.maplibregl-canvas').click({ position: { x: 40, y: 60 } });
    await expect(activePin).toHaveCount(0);
    await expect(place).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-theme="atlas"]').getByRole('alert')).toHaveCount(0);
  });
}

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
  await page.locator('article').getByRole('button', { name: 'Dongzhimen (东直门)' }).click();
  await expect(dongzhimen).toHaveAttribute('aria-pressed', 'true');
  await expect(roads).toHaveCount(5);
  await caoqiao.click();
  await expect(page.locator('article').getByRole('button', { name: 'Caoqiao (草桥)' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dongzhimen).toBeInViewport();
  await expect(caoqiao).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Show 4th Ring Road' }).click();
  const fourth = map.getByRole('button', { name: '4th Ring Road', exact: true });
  await expect(fourth).toHaveAttribute('aria-pressed', 'true');
  await expect(caoqiao).toHaveAttribute('aria-pressed', 'false');
  await fourth.click();
  await expect(map).toHaveAttribute('data-routes', 'ring-roads');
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
