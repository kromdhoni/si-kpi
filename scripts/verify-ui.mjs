#!/usr/bin/env node
/**
 * Verifikasi UI/UX SI-KPI — Tahap 3 "Emerald Editorial".
 *
 * Pemakaian (server preview harus sudah berjalan di BASE_URL):
 *   npm run build
 *   node ./node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173
 *   node scripts/verify-ui.mjs
 *
 * Env:
 *   BASE_URL              default http://127.0.0.1:4173
 *   SCREENSHOT_DIR        default %TEMP%/si-kpi-verify (os.tmpdir()/si-kpi-verify)
 *   VERIFY_GURU_PIN       opsional; PIN guru untuk uji Portal Guru/Admin
 *   VERIFY_GURU_NIS       opsional; default 9000
 *
 * Kredensial siswa dibaca dari .verify-test.json (gitignored), tidak pernah hardcoded.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const ROOT = resolve(import.meta.dirname, '..');
const BASE_URL = (process.env.BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || join(tmpdir(), 'si-kpi-verify');
mkdirSync(SCREENSHOT_DIR, { recursive: true });

const credentialsFile = join(ROOT, '.verify-test.json');
const studentCreds = existsSync(credentialsFile)
  ? JSON.parse(readFileSync(credentialsFile, 'utf8'))
  : null;
const guruNis = process.env.VERIFY_GURU_NIS || '9000';
const guruPin = process.env.VERIFY_GURU_PIN || '';

const results = [];
let passed = 0;
let failed = 0;
let skipped = 0;

function check(name, ok, detail = '') {
  if (ok) {
    passed += 1;
    results.push({ status: 'PASS', name, detail });
    console.log(`[PASS] ${name}${detail ? ` — ${detail}` : ''}`);
  } else {
    failed += 1;
    results.push({ status: 'FAIL', name, detail });
    console.log(`[FAIL] ${name}${detail ? ` — ${detail}` : ''}`);
  }
  return ok;
}

function skip(name, reason) {
  skipped += 1;
  results.push({ status: 'SKIP', name, detail: reason });
  console.log(`[SKIP] ${name} — ${reason}`);
}

async function flow(name, fn) {
  try {
    await fn();
  } catch (error) {
    const message = String(error?.message ?? error).split('\n')[0];
    check(`${name}: alur selesai tanpa exception`, false, message);
  }
}

function formatFrameList(items) {
  if (!items.length) return '';
  return items
    .slice(0, 6)
    .map((item) => `${item.tag} ${item.w}x${item.h} "${item.name || '(tanpa nama)'}"`)
    .join('; ');
}

function formatOuterList(items) {
  if (!items.length) return '';
  return items
    .slice(0, 5)
    .map((item) => item.outer.replace(/\s+/g, ' ').slice(0, 110))
    .join(' | ');
}

async function openPage(browser, viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text().slice(0, 240)}`);
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${String(error.message).slice(0, 240)}`));
  return { context, page, errors };
}

async function gotoLanding(page) {
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1600);
}

async function waitDialogTitle(page, titleSelector) {
  await page
    .locator(`[role="dialog"]:has(${titleSelector})`)
    .waitFor({ state: 'visible', timeout: 8000 });
  await page.waitForTimeout(300);
}

async function waitForNoDialogs(page) {
  await page.waitForFunction(
    () => document.querySelectorAll('[role="dialog"]').length === 0,
    null,
    { timeout: 5000 },
  );
  await page.waitForTimeout(160);
}

async function isFocused(locator) {
  try {
    return await locator.evaluate((element) => element === document.activeElement);
  } catch {
    return false;
  }
}

async function activeDescriptor(page) {
  return page.evaluate(() => {
    const element = document.activeElement;
    if (!element) return 'null';
    const label =
      element.getAttribute('aria-label') ||
      element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 40) ||
      '';
    return `${element.tagName.toLowerCase()}${label ? ` "${label}"` : ''}`;
  });
}

/** Audit tombol terlihat yang tidak punya accessible name. */
async function auditAccessibleNames(page, scopeSelector = 'body') {
  return page.evaluate((scope) => {
    const root = document.querySelector(scope);
    if (!root) return [];
    const isVisible = (element) => {
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      if (Number.parseFloat(style.opacity) === 0) return false;
      const rect = element.getBoundingClientRect();
      return rect.width >= 1 && rect.height >= 1;
    };
    const nameOf = (element) => {
      const ariaLabel = element.getAttribute('aria-label');
      if (ariaLabel && ariaLabel.trim()) return ariaLabel.trim();
      const labelledBy = element.getAttribute('aria-labelledby');
      if (labelledBy) {
        const label = labelledBy
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent ?? '')
          .join(' ')
          .trim();
        if (label) return label;
      }
      const image = element.querySelector('img[alt]');
      const alt = image?.getAttribute('alt')?.trim();
      if (alt) return alt;
      const text = (element.innerText || element.textContent || '').trim();
      if (text) return text;
      const title = element.getAttribute('title');
      if (title && title.trim()) return title.trim();
      return '';
    };
    const issues = [];
    for (const element of root.querySelectorAll('button, [role="button"]')) {
      if (element.closest('[aria-hidden="true"]')) continue;
      if (!isVisible(element)) continue;
      if (!nameOf(element)) issues.push({ outer: element.outerHTML });
    }
    return issues;
  }, scopeSelector);
}

/**
 * Audit kasar target sentuh (≥44px) untuk kontrol utama.
 * Allowlist: skip-link `.sr-only` dan tautan teks inline di dalam paragraf/daftar kalimat.
 */
async function auditTouchTargets(page, scopeSelector = 'body') {
  return page.evaluate((scope) => {
    const root = document.querySelector(scope);
    if (!root) return [];
    const selector = [
      'button',
      'a[href]',
      'input:not([type="hidden"])',
      'select',
      'textarea',
      '[role="button"]',
      '[role="tab"]',
      '[role="menuitem"]',
      '[role="option"]',
      '[role="checkbox"]',
      '[role="switch"]',
    ].join(', ');
    const isAll = (element) => {
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      if (Number.parseFloat(style.opacity) === 0) return false;
      return true;
    };
    const nodes = [...root.querySelectorAll(selector)];
    if (root.matches?.(selector)) nodes.unshift(root);
    const seen = new Set();
    const violations = [];
    for (const element of nodes) {
      if (!isAll(element)) continue;
      if (element.closest('[aria-hidden="true"]')) continue;
      if (element.classList.contains('sr-only')) continue;
      let target = element;
      if (element.matches('input[type="checkbox"], input[type="radio"]')) {
        const label = element.closest('label');
        if (label) target = label;
      }
      if (seen.has(target)) continue;
      seen.add(target);
      const rect = target.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      const targetStyle = getComputedStyle(target);
      if (
        target.tagName === 'A' &&
        targetStyle.display === 'inline' &&
        target.closest('p, li, figcaption, address')
      ) {
        continue;
      }
      if (rect.width + 0.5 < 44 || rect.height + 0.5 < 44) {
        const name = (
          target.getAttribute('aria-label') ||
          target.innerText ||
          target.textContent ||
          target.getAttribute('placeholder') ||
          ''
        )
          .trim()
          .replace(/\s+/g, ' ')
          .slice(0, 48);
        violations.push({
          tag: target.tagName.toLowerCase(),
          name,
          w: Math.round(rect.width),
          h: Math.round(rect.height),
        });
      }
    }
    return violations;
  }, scopeSelector);
}

/** Token warna dari design-system/si-kpi/MASTER.md — audit kontras kunci. */
const CONTRAST_TOKENS = {
  primary: '#EFEDDC',
  muted: '#B9BFAE',
  ink: '#020806',
  body: '#030F0B',
  onGold: '#062017',
  gold: '#C8A95B',
  goldBright: '#F3E3B3',
  surface: '#0B1F18',
  elevated: '#0F2A21',
  dark: '#071812',
  success: '#7FCB8F',
  warning: '#E9C46A',
  error: '#FCA5A5',
  info: '#8FD3E8',
};

const CONTRAST_PAIRS = [
  ['primary', 'surface', 7],
  ['primary', 'elevated', 7],
  ['muted', 'surface', 4.5],
  ['muted', 'elevated', 4.5],
  ['muted', 'dark', 4.5],
  ['gold', 'surface', 4.5],
  ['gold', 'elevated', 4.5],
  ['onGold', 'gold', 4.5],
  ['onGold', 'goldBright', 4.5],
  ['success', 'surface', 4.5],
  ['warning', 'surface', 4.5],
  ['error', 'surface', 4.5],
  ['info', 'surface', 4.5],
];

function relativeLuminance(hex) {
  const cleaned = hex.replace('#', '');
  const channels = [0, 2, 4].map((offset) => Number.parseInt(cleaned.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

function auditTokenContrast() {
  const rows = CONTRAST_PAIRS.map(([fgKey, bgKey, min]) => {
    const ratio = contrastRatio(CONTRAST_TOKENS[fgKey], CONTRAST_TOKENS[bgKey]);
    return { fgKey, bgKey, min, ratio, ok: ratio + 1e-9 >= min };
  });
  const failures = rows.filter((row) => !row.ok);
  const weakest = [...rows].sort((a, b) => a.ratio / a.min - b.ratio / b.min)[0];
  check(
    'Kontras token kunci (13 pasang warna) memenuhi ambang',
    failures.length === 0,
    failures.length
      ? failures
          .map((row) => `${row.fgKey}/${row.bgKey} ${row.ratio.toFixed(2)} < ${row.min}`)
          .join('; ')
      : `terendah ${weakest.fgKey}/${weakest.bgKey} ${weakest.ratio.toFixed(2)}:1 (min ${weakest.min}:1)`,
  );
}

const browser = await chromium.launch();

try {
  // 1. Landing desktop 1440×900
  await flow('Landing desktop', async () => {
    const { context, page, errors } = await openPage(browser, { width: 1440, height: 900 });
    try {
      await gotoLanding(page);
      const gap = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      check('Landing desktop 1440×900: tanpa overflow horizontal', gap <= 0, `selisih ${gap}px`);
      const brand = await page.evaluate(() => {
        const text = document.body.innerText;
        const logo = document.querySelector('header img[src*="school-logo"]');
        return {
          text: text.includes('SMK YPM 14') && text.includes('Sumobito'),
          logoLoaded: Boolean(logo && logo.complete && logo.naturalWidth > 0),
        };
      });
      check(
        'Identitas SMK YPM 14 Sumobito + logo tampil',
        brand.text && brand.logoLoaded,
        JSON.stringify(brand),
      );
      const unnamed = await auditAccessibleNames(page);
      check('Landing desktop: semua tombol punya accessible name', unnamed.length === 0, formatOuterList(unnamed));
      await page.screenshot({ path: join(SCREENSHOT_DIR, '01-landing-desktop.png'), fullPage: true });
      check('Landing desktop: tanpa console error/pageerror', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  });

  // 2. Landing mobile, menu drawer, overflow 375/390, touch target
  await flow('Landing & menu mobile', async () => {
    const { context, page, errors } = await openPage(browser, { width: 390, height: 844 });
    try {
      await gotoLanding(page);
      const measureOverflow = () =>
        page.evaluate(() => ({
          doc: document.documentElement.scrollWidth - window.innerWidth,
          body: document.body.scrollWidth - window.innerWidth,
        }));

      const at390 = await measureOverflow();
      check(
        'Landing mobile 390px: tanpa overflow horizontal',
        at390.doc <= 0 && at390.body <= 0,
        `doc ${at390.doc}px, body ${at390.body}px`,
      );
      await page.screenshot({ path: join(SCREENSHOT_DIR, '02-landing-mobile.png'), fullPage: true });

      await page.setViewportSize({ width: 375, height: 844 });
      await page.waitForTimeout(500);
      const at375 = await measureOverflow();
      check(
        'Landing mobile 375px: tanpa overflow horizontal',
        at375.doc <= 0 && at375.body <= 0,
        `doc ${at375.doc}px, body ${at375.body}px`,
      );
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(500);

      const unnamedClosed = await auditAccessibleNames(page);
      check('Landing 390px: tombol tanpa accessible name = 0', unnamedClosed.length === 0, formatOuterList(unnamedClosed));
      const smallClosed = await auditTouchTargets(page);
      check(
        'Landing 390px: target sentuh kontrol utama ≥44px',
        smallClosed.length === 0,
        formatFrameList(smallClosed),
      );

      const menuButton = page.locator('button[aria-controls="mobile-menu"]');
      const expandedBefore = await menuButton.getAttribute('aria-expanded');
      await menuButton.click();
      await page.waitForTimeout(400);
      const drawer = page.locator('#mobile-menu');
      const expandedOpen = await menuButton.getAttribute('aria-expanded');
      const drawerVisible = await drawer.isVisible();
      await page.screenshot({ path: join(SCREENSHOT_DIR, '03-mobile-menu-open.png') });

      const unnamedOpen = await auditAccessibleNames(page);
      check('Menu mobile terbuka: tombol tanpa accessible name = 0', unnamedOpen.length === 0, formatOuterList(unnamedOpen));
      const smallOpen = await auditTouchTargets(page);
      check('Menu mobile terbuka: target sentuh ≥44px', smallOpen.length === 0, formatFrameList(smallOpen));
      check(
        'Menu mobile: buka mengubah aria-expanded=true',
        expandedBefore === 'false' && expandedOpen === 'true' && drawerVisible,
        `sebelum=${expandedBefore}, sesudah=${expandedOpen}, terlihat=${drawerVisible}`,
      );

      await page.keyboard.press('Escape');
      await page.waitForTimeout(450);
      const expandedAfterEsc = await menuButton.getAttribute('aria-expanded');
      const drawerGone = (await drawer.count()) === 0 || !(await drawer.isVisible());
      const focusOnMenuButton = await page.evaluate(
        () => document.activeElement?.getAttribute('aria-controls') === 'mobile-menu',
      );
      check(
        'Menu mobile: Esc menutup + aria-expanded=false + fokus kembali',
        expandedAfterEsc === 'false' && drawerGone && focusOnMenuButton,
        `aria-expanded=${expandedAfterEsc}, drawerTertutup=${drawerGone}, fokus=${await activeDescriptor(page)}`,
      );

      await menuButton.click();
      await page.waitForTimeout(350);
      await drawer.locator('a[href="#tentang"]').first().click();
      await page.waitForTimeout(450);
      const expandedAfterLink = await menuButton.getAttribute('aria-expanded');
      const drawerGoneAfterLink = (await drawer.count()) === 0 || !(await drawer.isVisible());
      check(
        'Menu mobile: klik tautan section menutup drawer',
        expandedAfterLink === 'false' && drawerGoneAfterLink,
        `aria-expanded=${expandedAfterLink}`,
      );
      check('Landing mobile: tanpa console error/pageerror', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  });

  // 3. Dashboard desktop — NaN + Esc + fokus kembali + screenshot
  await flow('Dashboard desktop', async () => {
    const { context, page, errors } = await openPage(browser, { width: 1440, height: 900 });
    try {
      await gotoLanding(page);
      const trigger = page.locator('header button:visible', { hasText: 'Dashboard' }).first();
      await trigger.click();
      await waitDialogTitle(page, '#dashboard-title');
      const dialog = page.locator('[role="dialog"]').last();
      const initialNaN = (await dialog.innerText()).includes('NaN');

      let kelasNaN = false;
      const kelasTab = page.locator('#dashboard-tab-kelas');
      if (await kelasTab.count()) {
        await kelasTab.click();
        await page.waitForTimeout(700);
        kelasNaN = (await dialog.innerText()).includes('NaN');
      }
      check(
        'Dashboard: teks NaN tidak muncul (tab Saya & Kelas)',
        !initialNaN && !kelasNaN,
        `awal=${initialNaN}, kelas=${kelasNaN}`,
      );
      const unnamed = await auditAccessibleNames(page, '[role="dialog"]');
      check('Dashboard: semua tombol ber-accessible name', unnamed.length === 0, formatOuterList(unnamed));

      await page.screenshot({ path: join(SCREENSHOT_DIR, '04-dashboard-desktop.png') });
      await page.keyboard.press('Escape');
      await waitForNoDialogs(page);
      const reopenedNaN = await page.evaluate(
        () => document.querySelectorAll('[role="dialog"]').length,
      );
      check('Dashboard: Esc menghilangkan role=dialog', reopenedNaN === 0, `sisa dialog: ${reopenedNaN}`);
      check(
        'Dashboard: fokus kembali ke pemicu',
        await isFocused(trigger),
        `fokus: ${await activeDescriptor(page)}`,
      );
      check('Dashboard: tanpa console error/pageerror', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  });

  // 4. Dialog Login (via tombol Login) — Esc + fokus kembali + screenshot
  await flow('Dialog Login desktop', async () => {
    const { context, page, errors } = await openPage(browser, { width: 1440, height: 900 });
    try {
      await gotoLanding(page);
      const trigger = page.locator('header button[aria-haspopup="menu"]:visible').first();
      await trigger.click();
      await page.waitForTimeout(250);
      const menu = page.getByRole('menu', { name: 'Pilih portal' });
      await menu.waitFor({ state: 'visible' });
      await menu.getByRole('menuitem', { name: /Portal Siswa/ }).click();
      await waitDialogTitle(page, '#login-title');
      await page.screenshot({ path: join(SCREENSHOT_DIR, '05-login-desktop.png') });
      await page.keyboard.press('Escape');
      await waitForNoDialogs(page);
      check(
        'Dialog Login: Esc menutup dialog & fokus kembali ke tombol Login',
        await isFocused(trigger),
        `fokus: ${await activeDescriptor(page)}`,
      );
      check('Dialog Login: tanpa console error/pageerror', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  });

  // 5. Dialog Materi, Kontak, Muslim Utilities — Esc + fokus kembali
  const simpleDialogs = [
    { key: 'Materi', triggerText: 'Materi', titleSelector: '#materi-title' },
    { key: 'Kontak', triggerText: 'Kontak', titleSelector: '#contact-popup-title' },
    { key: 'Muslim Utilities', triggerText: 'Muslim Utilities', titleSelector: '#muslim-utilities-title' },
  ];
  for (const item of simpleDialogs) {
    await flow(`Dialog ${item.key} desktop`, async () => {
      const { context, page, errors } = await openPage(browser, { width: 1440, height: 900 });
      try {
        await gotoLanding(page);
        const trigger = page
          .locator('header button:visible', { hasText: item.triggerText })
          .first();
        await trigger.click();
        await waitDialogTitle(page, item.titleSelector);
        await page.waitForTimeout(500);
        const dialog = page.locator('[role="dialog"]').last();
        const small = await auditTouchTargets(page, '[role="dialog"]');
        check(
          `Dialog ${item.key}: target sentuh kontrol ≥44px`,
          small.length === 0,
          formatFrameList(small),
        );
        const unnamed = await auditAccessibleNames(page, '[role="dialog"]');
        check(
          `Dialog ${item.key}: tombol tanpa accessible name = 0`,
          unnamed.length === 0,
          formatOuterList(unnamed),
        );
        void dialog;
        await page.keyboard.press('Escape');
        await waitForNoDialogs(page);
        check(
          `Dialog ${item.key}: Esc menutup dialog & fokus kembali ke pemicu`,
          await isFocused(trigger),
          `fokus: ${await activeDescriptor(page)}`,
        );
        check(`Dialog ${item.key}: tanpa console error/pageerror`, errors.length === 0, errors.join(' | '));
      } finally {
        await context.close();
      }
    });
  }

  // 6. Login siswa + Portal Siswa desktop
  await flow('Login siswa + portal desktop', async () => {
    const { context, page, errors } = await openPage(browser, { width: 1440, height: 900 });
    try {
      await gotoLanding(page);
      const loginTrigger = page.locator('header button[aria-haspopup="menu"]:visible').first();
      await loginTrigger.click();
      await page.waitForTimeout(250);
      await page.getByRole('menuitem', { name: /Portal Siswa/ }).click();
      await waitDialogTitle(page, '#login-title');
      await page.screenshot({ path: join(SCREENSHOT_DIR, '05-login-desktop.png') });

      if (!studentCreds) {
        skip('Login siswa dengan .verify-test.json', '.verify-test.json tidak ditemukan');
        return;
      }

      await page.locator('#login-nis').fill(String(studentCreds.nis));
      await page.locator('#login-pin').fill(String(studentCreds.pin));
      await page
        .locator('[role="dialog"]:has(#login-title)')
        .getByRole('button', { name: 'Masuk', exact: true })
        .click();
      await page.locator('#portal-title').waitFor({ state: 'visible', timeout: 25000 });
      const title = (await page.locator('#portal-title').innerText()).trim();
      check('Login siswa: Portal Siswa terbuka', title === 'Portal Siswa', `judul: ${title}`);

      const dialog = page.locator('[role="dialog"]').last();
      await dialog
        .getByRole('heading', { name: 'Jurnal Hari Ini' })
        .waitFor({ state: 'visible', timeout: 20000 });
      const text = await dialog.innerText();
      const welcome = /Selamat datang,/.test(text);
      const nameMatch =
        !studentCreds.nama ||
        text.toUpperCase().includes(String(studentCreds.nama).trim().toUpperCase());
      check(
        'Login siswa: teks sambutan & nama tampil',
        welcome && nameMatch,
        welcome ? (nameMatch ? '' : 'nama siswa tidak cocok dengan .verify-test.json') : 'teks sambutan tidak ditemukan',
      );
      check('Portal siswa: tanpa NaN', !text.includes('NaN'));
      const selectCount = await dialog.locator('select').count();
      check('Portal siswa: form jurnal tampil (5 select sholat)', selectCount === 5, `jumlah select: ${selectCount}`);
      const unnamed = await auditAccessibleNames(page, '[role="dialog"]');
      check('Portal siswa: semua tombol ber-accessible name', unnamed.length === 0, formatOuterList(unnamed));

      await page.screenshot({ path: join(SCREENSHOT_DIR, '06-portal-siswa-desktop.png') });
      await page.keyboard.press('Escape');
      await waitForNoDialogs(page);
      check(
        'Portal siswa: Esc menutup dialog & fokus kembali ke pemicu',
        await isFocused(loginTrigger),
        `fokus: ${await activeDescriptor(page)}`,
      );
      check('Portal siswa: tanpa console error/pageerror', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  });

  // 7. Dashboard mobile (drawer → Dashboard → Esc)
  await flow('Dashboard mobile', async () => {
    const { context, page, errors } = await openPage(browser, { width: 390, height: 844 });
    try {
      await gotoLanding(page);
      const menuButton = page.locator('button[aria-controls="mobile-menu"]');
      await menuButton.click();
      await page.waitForTimeout(350);
      await page.locator('#mobile-menu').getByRole('button', { name: 'Dashboard' }).click();
      await waitDialogTitle(page, '#dashboard-title');
      const dialog = page.locator('[role="dialog"]').last();
      check('Dashboard mobile: tanpa NaN', !(await dialog.innerText()).includes('NaN'));
      const metrics = await page.evaluate(() => {
        const panel = document.querySelector('[data-modal-panel="true"]');
        return {
          doc: document.documentElement.scrollWidth - window.innerWidth,
          panel: panel ? panel.scrollWidth - panel.clientWidth : 0,
        };
      });
      check(
        'Dashboard mobile: tanpa overflow horizontal (halaman & panel)',
        metrics.doc <= 0 && metrics.panel <= 0,
        JSON.stringify(metrics),
      );
      await page.screenshot({ path: join(SCREENSHOT_DIR, '09-dashboard-mobile.png') });
      const small = await auditTouchTargets(page, '[role="dialog"]');
      check('Dashboard mobile: target sentuh kontrol ≥44px', small.length === 0, formatFrameList(small));
      await page.keyboard.press('Escape');
      await waitForNoDialogs(page);
      const focusBack = await page.evaluate(
        () => document.activeElement?.getAttribute('aria-controls') === 'mobile-menu',
      );
      check(
        'Dashboard mobile: Esc menutup & fokus kembali ke tombol menu',
        focusBack,
        `fokus: ${await activeDescriptor(page)}`,
      );
      check('Dashboard mobile: tanpa console error/pageerror', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  });

  // 8. Login siswa + Portal Siswa mobile
  await flow('Login siswa + portal mobile', async () => {
    const { context, page, errors } = await openPage(browser, { width: 390, height: 844 });
    try {
      await gotoLanding(page);
      const menuButton = page.locator('button[aria-controls="mobile-menu"]');

      await menuButton.click();
      await page.waitForTimeout(350);
      await page.locator('#mobile-menu').getByRole('button', { name: /Portal Siswa/ }).click();
      await waitDialogTitle(page, '#login-title');
      await page.screenshot({ path: join(SCREENSHOT_DIR, '07-login-mobile.png') });
      await page.keyboard.press('Escape');
      await waitForNoDialogs(page);
      const focusAfterLoginClose = await page.evaluate(
        () => document.activeElement?.getAttribute('aria-controls') === 'mobile-menu',
      );
      check(
        'Login mobile: Esc menutup & fokus kembali ke tombol menu',
        focusAfterLoginClose,
        `fokus: ${await activeDescriptor(page)}`,
      );

      await menuButton.click();
      await page.waitForTimeout(350);
      await page.locator('#mobile-menu').getByRole('button', { name: /Portal Siswa/ }).click();
      await waitDialogTitle(page, '#login-title');

      if (!studentCreds) {
        skip('Login siswa mobile', '.verify-test.json tidak ditemukan');
        return;
      }

      await page.locator('#login-nis').fill(String(studentCreds.nis));
      await page.locator('#login-pin').fill(String(studentCreds.pin));
      await page
        .locator('[role="dialog"]:has(#login-title)')
        .getByRole('button', { name: 'Masuk', exact: true })
        .click();
      await page.locator('#portal-title').waitFor({ state: 'visible', timeout: 25000 });
      const dialog = page.locator('[role="dialog"]').last();
      await dialog
        .getByRole('heading', { name: 'Jurnal Hari Ini' })
        .waitFor({ state: 'visible', timeout: 20000 });
      const text = await dialog.innerText();
      check('Login siswa mobile: teks sambutan tampil', /Selamat datang,/.test(text));
      check('Portal siswa mobile: tanpa NaN', !text.includes('NaN'));

      const metrics = await page.evaluate(() => {
        const panel = document.querySelector('[data-modal-panel="true"]');
        return {
          doc: document.documentElement.scrollWidth - window.innerWidth,
          panel: panel ? panel.scrollWidth - panel.clientWidth : 0,
        };
      });
      check(
        'Portal siswa mobile: tanpa overflow horizontal (halaman & panel)',
        metrics.doc <= 0 && metrics.panel <= 0,
        JSON.stringify(metrics),
      );
      const unnamed = await auditAccessibleNames(page, '[role="dialog"]');
      check('Portal siswa mobile: tombol tanpa accessible name = 0', unnamed.length === 0, formatOuterList(unnamed));
      const small = await auditTouchTargets(page, '[role="dialog"]');
      check('Portal siswa mobile: target sentuh kontrol ≥44px', small.length === 0, formatFrameList(small));

      await page.screenshot({ path: join(SCREENSHOT_DIR, '08-portal-siswa-mobile.png') });
      const panel = page.locator('[data-modal-panel="true"]').last();
      await panel.evaluate((element) => element.scrollTo({ top: element.scrollHeight }));
      await page.waitForTimeout(450);
      await page.screenshot({ path: join(SCREENSHOT_DIR, '08b-portal-siswa-mobile-bottom.png') });

      await page.keyboard.press('Escape');
      await waitForNoDialogs(page);
      const focusAfterPortalClose = await page.evaluate(
        () => document.activeElement?.getAttribute('aria-controls') === 'mobile-menu',
      );
      check(
        'Portal siswa mobile: Esc menutup & fokus kembali ke tombol menu',
        focusAfterPortalClose,
        `fokus: ${await activeDescriptor(page)}`,
      );
      check('Portal siswa mobile: tanpa console error/pageerror', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  });

  // 9. Opsional: Portal Guru/Admin (butuh VERIFY_GURU_PIN)
  if (!guruPin) {
    skip('Portal Guru/Admin (login 9000 + VERIFY_GURU_PIN)', 'VERIFY_GURU_PIN tidak di-set');
  } else {
    await flow('Portal Guru/Admin desktop', async () => {
      const { context, page, errors } = await openPage(browser, { width: 1440, height: 900 });
      try {
        await gotoLanding(page);
        const loginTrigger = page.locator('header button[aria-haspopup="menu"]:visible').first();
        await loginTrigger.click();
        await page.waitForTimeout(250);
        await page.getByRole('menuitem', { name: /Portal Guru\/Admin/ }).click();
        await waitDialogTitle(page, '#login-title');
        await page.locator('#login-nis').fill(guruNis);
        await page.locator('#login-pin').fill(guruPin);
        await page
          .locator('[role="dialog"]:has(#login-title)')
          .getByRole('button', { name: 'Masuk', exact: true })
          .click();
        await page.locator('#portal-title').waitFor({ state: 'visible', timeout: 25000 });
        const title = (await page.locator('#portal-title').innerText()).trim();
        check('Portal Guru/Admin: portal terbuka', title === 'Portal Guru/Admin', `judul: ${title}`);
        const dialog = page.locator('[role="dialog"]').last();
        await dialog.getByRole('heading', { name: /Selamat datang,/ }).waitFor({ state: 'visible', timeout: 15000 });
        const text = await dialog.innerText();
        check('Portal Guru/Admin: tanpa NaN', !text.includes('NaN'));
        await page.screenshot({ path: join(SCREENSHOT_DIR, '10-portal-guru-desktop.png') });

        const rekapTrigger = dialog.getByRole('button', { name: 'Rekap Kartu Kendali' });
        await rekapTrigger.click();
        await waitDialogTitle(page, '#kartu-title');
        const kartu = page.locator('[role="dialog"]:has(#kartu-title)').last();
        const kartuText = await kartu.innerText();
        check('Kartu Kendali: terbuka & tanpa NaN', !kartuText.includes('NaN'));
        await page.screenshot({ path: join(SCREENSHOT_DIR, '11-kartu-kendali-desktop.png') });
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('#kartu-title'), null, { timeout: 5000 });
        await page.waitForTimeout(200);
        check(
          'Kartu Kendali: Esc menutup & fokus kembali ke tombol Rekap',
          await isFocused(rekapTrigger),
          `fokus: ${await activeDescriptor(page)}`,
        );
        await page.keyboard.press('Escape');
        await waitForNoDialogs(page);
        check(
          'Portal Guru/Admin: Esc menutup & fokus kembali ke pemicu',
          await isFocused(loginTrigger),
          `fokus: ${await activeDescriptor(page)}`,
        );
        check('Portal Guru/Admin: tanpa console error/pageerror', errors.length === 0, errors.join(' | '));
      } finally {
        await context.close();
      }
    });
  }

  // 10. Audit kontras token kunci
  auditTokenContrast();
} finally {
  await browser.close();
}

console.log(`\nScreenshot tersimpan di: ${SCREENSHOT_DIR}`);
console.log(`Ringkasan: ${passed} PASS, ${failed} FAIL, ${skipped} SKIP (${results.length} cek)`);
if (failed > 0) {
  console.log('Cek gagal:');
  for (const result of results.filter((item) => item.status === 'FAIL')) {
    console.log(`- ${result.name}${result.detail ? ` — ${result.detail}` : ''}`);
  }
}
process.exitCode = failed > 0 ? 1 : 0;
