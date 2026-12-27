// Exercise real pointer events so a control covering a frame fails the check.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { catalogue, benchmark } from '../src/config.js';

const server = await preview({ preview: { port: 4189 } });
const url = server.resolvedUrls.local[0];
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  const reader = await browser.newPage();
  await reader.goto(url + '?lofi#/work');
  for (const account of Object.values(catalogue.accounts)) {
    for (const repo of (account.repos ?? account.entries)())
      assert.equal(await reader.locator(`#lofi-work a[href="${repo.url}"]`).count() >= 1, true, repo.url);
  }
  assert.equal(await reader.locator('#loading').isVisible(), false);
  await reader.close();

  for (const touch of [true, false]) {
    const viewport = touch ? { width: 390, height: 844 } : { width: 960, height: 540 };
    const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      window.links = [];
      window.open = href => window.links.push(href);
      window.stages = [];
      new MutationObserver(records => {
        for (const m of records) window.stages.push(Number(m.target.getAttribute('aria-valuenow')));
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['aria-valuenow'] });
    });
    await page.goto(url + '?hifi&night', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#loading.done');
    const stages = await page.evaluate(() => window.stages);
    assert.equal(stages.at(-1), 100);
    assert.ok(stages.some(n => n > 0 && n < 100));
    assert.deepEqual(stages, [...stages].sort((a, b) => a - b));
    const press = touch ? 'tap' : 'click';
    await page.locator('#enter button')[press]();
    await page.locator('[data-shot=fabric]')[press]();
    await page.waitForFunction(() => window.__room.rig.current === 'fabric' && !window.__room.rig.moving);
    // A reduced-motion cut updates the rig before the renderer updates the camera matrices.
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    const targets = await page.evaluate(() => {
      const { config, room, camera } = window.__room;
      return config.hotspots.filter(h => h.art?.kind === 'frame').map(h => {
        const v = room.find(h.name).getWorldPosition(camera.position.clone()).project(camera);
        return { href: h.value, x: (1 + v.x) * innerWidth / 2, y: (1 - v.y) * innerHeight / 2 };
      });
    });
    for (const { x, y } of targets) {
      if (touch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
    }
    assert.deepEqual(await page.evaluate(() => window.links), targets.map(t => t.href).filter(Boolean));
    for (const [index, view] of benchmark.views.entries()) {
      await page.locator('.benchmark-controls button').nth(index)[press]();
      assert.equal(await page.locator('.benchmark h2 strong').textContent(), view.ratio);
      assert.equal(await page.locator('.benchmark footer a').first().getAttribute('href'), view.source);
      for (const [i, build] of view.rows.entries()) {
        await page.locator('.benchmark-bar').nth(i)[press]();
        const detail = await page.locator('.benchmark-detail').textContent();
        for (const run of build.runs) assert.ok(detail.includes(run.toFixed(3)));
      }
    }
    await page.locator('.benchmark header button')[press]();
    await page.locator('[data-view=lofi]')[press]();
    assert.equal(await page.locator('#fallback header').isVisible(), true);
    assert.deepEqual(errors, []);
    console.log(viewport, stages, targets.length, 'frames OK');
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
