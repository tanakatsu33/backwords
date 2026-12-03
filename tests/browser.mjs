// Playwright is a local development dependency, never a game dependency.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/home/hatch/workspace/tools/render/node_modules/playwright/index.mjs');
const server = spawn(process.execPath, ['serve.ts'], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((resolve, reject) => {
  server.stdout.once('data', resolve);
  server.once('error', reject);
  server.once('exit', code => reject(new Error(`Server exited ${code}`)));
});

let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [];
  const external = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.route('**/*', route => {
    if (!route.request().url().startsWith('http://127.0.0.1:8080/')) {
      external.push(route.request().url());
      return route.abort();
    }
    return route.continue();
  });

  const waitMode = mode => page.waitForSelector(`canvas[data-mode="${mode}"]`);
  const visit = async query => {
    await page.goto(`http://127.0.0.1:8080/${query}`);
    await page.waitForSelector('canvas[data-ready="true"]');
  };
  mkdirSync('screenshots', { recursive: true });
  for (const shot of JSON.parse(readFileSync('shots.json', 'utf8'))) {
    await visit(shot.query);
    await page.screenshot({ path: `screenshots/${shot.name}`, type: 'jpeg', quality: 88 });
    const bytes = statSync(`screenshots/${shot.name}`).size;
    assert(bytes <= 262144);
    console.log(`${shot.name}: ${bytes} bytes, 1280 × 720`);
  }

  await visit('');
  await waitMode('title');
  await page.keyboard.press('Enter');
  await waitMode('playing');
  await page.keyboard.press('p');
  await waitMode('paused');
  await page.keyboard.press('p');
  await waitMode('playing');
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await waitMode('paused');
  await visit('?shot=play&seed=1');
  await page.keyboard.type('ON');

  // Exercise real keyboard listeners, then a floor collision in the same browser.
  const metrics = await page.evaluate(async () => {
    const { newRound, advanceRound } = await import('./src/falling.js');
    const { createWord } = await import('./src/words.js');
    const { connectKeyboard } = await import('./src/input.js');
    const round = newRound(1);
    round.words = [createWord('MOON', 300, 250, 'normal', 1)];
    connectKeyboard(() => round, () => {}, () => {});
    for (const key of 'MOON') window.dispatchEvent(new KeyboardEvent('keydown', { key }));
    const caught = round.caught;
    round.words = [createWord('STAR', 300, 530, 'normal', 2)];
    round.lives = 1;
    advanceRound(round, 0.1);
    return { caught, mode: round.mode, lives: round.lives };
  });
  assert.deepEqual(metrics, { caught: 1, mode: 'over', lives: 0 });

  await visit('?shot=end&seed=1');
  await waitMode('over');
  await page.keyboard.press('Enter');
  await waitMode('playing');
  await visit('');
  await page.mouse.click(300, 560);
  await waitMode('playing');
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('PASS browser: four real captures, keyboard, pause/resume, blur pause, replay, mouse start, no external requests or load errors.');
} finally {
  await browser?.close();
  server.kill();
}
