// Spotify can send a 200 response containing a 404 page. The list must still work.
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { playlist } from '../src/config.js';

const server = await preview();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  for (const width of [960, 390]) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 640 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(90000);
    const requests = [];
    await page.route('https://open.spotify.com/**', route => {
      requests.push(route.request().url());
      return route.fulfill({ contentType: 'text/html', body: '<h1>Page not found</h1>' });
    });
    await page.goto(server.resolvedUrls.local[0] + '?hifi&night');
    await page.waitForSelector('#loading.done');
    await page.click('#enter button');
    await page.click('#playlist');
    const panel = page.locator('#player');
    assert.equal(await panel.locator('.tracks li').count(), playlist.tracks.length);
    assert.deepEqual(await panel.locator('.actions a').evaluateAll(links => links.map(a => a.href)), [playlist.app, playlist.url]);
    assert.deepEqual(requests, []);
    const toggle = panel.locator('.actions button');
    await toggle.click();
    await page.frameLocator('#player iframe').getByText('Page not found').waitFor();
    assert.deepEqual(requests, ['https://open.spotify.com/embed/track/' + playlist.tracks[0].id + '?theme=0']);
    assert.ok(await panel.locator('.tracks').isVisible());
    await panel.locator('.tracks button').nth(1).click();
    assert.equal(await panel.locator('iframe').count(), 1);
    assert.equal(await panel.locator('iframe').getAttribute('src'), 'https://open.spotify.com/embed/track/' + playlist.tracks[1].id + '?theme=0');
    await toggle.click();
    assert.equal(await panel.locator('iframe').count(), 0);
    await toggle.click();
    await panel.locator('.close').click();
    assert.equal(await panel.locator('iframe').count(), 0);
    await page.click('[data-shot=window]');
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    const [x, y] = await page.evaluate(() => {
      const { room, camera } = window.__room;
      const v = room.find('mixtape').getWorldPosition(camera.position.clone()).project(camera);
      return [(1 + v.x) * innerWidth / 2, (1 - v.y) * innerHeight / 2];
    });
    await page.mouse.click(x, y);
    await panel.waitFor({ timeout: 10000 });
    assert.equal(await panel.locator('iframe').count(), 0);
    await page.keyboard.press('Escape');
    await page.click('[data-view=lofi]');
    await page.locator('a[href="#/mixtape"]').first().click();
    await page.waitForSelector('#fallback .tracks');
    assert.equal(await page.locator('#fallback .tracks li').count(), playlist.tracks.length);
    console.log(width, playlist.tracks.length, 'tracks, optional embed and LOFI OK');
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
