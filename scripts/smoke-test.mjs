#!/usr/bin/env node
// Abre el sitio en un navegador real y comprueba lo que un build en verde no
// garantiza: que las páginas cargan sin errores de JavaScript ni de CSP, que no
// se desbordan en móvil y que el tema, la búsqueda, el menú y la API funcionan.
// Es lo que autoriza a fusionar una actualización sin que nadie la mire.
//
// Uso: node scripts/smoke-test.mjs <url-base> [directorio-de-capturas]
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const [base, shotsDir] = process.argv.slice(2);
if (!base) {
  console.error('Uso: node scripts/smoke-test.mjs <url-base> [directorio-de-capturas]');
  process.exit(2);
}

const VIEWPORTS = { movil: { width: 390, height: 844 }, escritorio: { width: 1280, height: 900 } };

const browser = await chromium.launch({ channel: 'chrome' });
const failures = [];

async function check(name, fn) {
  try {
    await fn();
    console.log(`  ok    ${name}`);
  } catch (error) {
    failures.push(name);
    console.error(`  FALLA ${name}: ${error.message.split('\n')[0]}`);
  }
}

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'load' });
  assert.equal(response.status(), 200, `${path} devolvió ${response.status()}`);
  return response;
}

try {
  for (const [device, viewport] of Object.entries(VIEWPORTS)) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      // Los fallos de red (imágenes externas, /api/views fuera del dominio
      // propio) no dicen nada de la versión que se está probando.
      if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) {
        errors.push(message.text());
      }
    });

    await open(page, '/es/blog/');
    const article = await page.locator('#articles-list a').first().getAttribute('href');
    const pages = { inicio: '/es/', ingles: '/en/', archivo: '/es/blog/', articulo: article, categoria: '/es/category/openshift/', autor: '/es/about/', proyectos: '/es/projects/' };

    for (const [name, path] of Object.entries(pages)) {
      await check(`${device}: ${name}`, async () => {
        errors.length = 0;
        const response = await open(page, path);
        assert.ok(response.headers()['content-security-policy'], 'sin cabecera CSP');
        assert.equal(await page.locator('h1').count(), 1, 'debe haber un solo h1');
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(overflow <= 0, `se desborda ${overflow}px a lo ancho`);
        if (shotsDir) await page.screenshot({ path: `${shotsDir}/${device}-${name}.png` });
        assert.deepEqual(errors, []);
      });
    }

    await open(page, '/es/');
    await check(`${device}: cambio de tema`, async () => {
      const isDark = () => page.evaluate(() => document.documentElement.classList.contains('dark'));
      const before = await isDark();
      await page.click('#theme-toggle');
      assert.equal(await isDark(), !before);
      if (shotsDir) await page.screenshot({ path: `${shotsDir}/${device}-inicio-claro.png` });
      await page.reload();
      assert.equal(await isDark(), !before, 'el tema no se recuerda');
    });

    await check(`${device}: búsqueda`, async () => {
      await page.click('#search-button');
      await page.fill('#search-input', 'kubernetes');
      await page.locator('.search-result').first().waitFor({ timeout: 5000 });
      await page.keyboard.press('Escape');
    });

    if (device === 'movil') {
      await check('movil: menú', async () => {
        await page.click('#mobile-menu-button');
        await page.locator('#mobile-sidebar a[href="/es/blog/"]').click();
        await page.waitForURL('**/es/blog/');
      });
    }
    await context.close();
  }

  await check('API de estadísticas', async () => {
    const response = await fetch(new URL('/api/stats?slugs=2026-01-18-helm-charts-complete-guide', base));
    assert.equal(response.status, 200);
    assert.ok('2026-01-18-helm-charts-complete-guide' in (await response.json()));
  });
} finally {
  await browser.close();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} comprobaciones fallidas.`);
  process.exit(1);
}
console.log('\nTodo correcto.');
