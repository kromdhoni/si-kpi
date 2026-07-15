import { chromium } from 'playwright';
const url = 'https://si-kpi-ypm14.web.app';
const NIS = process.env.TEST_NIS || '0001';
const PIN = process.env.TEST_PIN || '123456';
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERR: ' + e.message));
page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url().slice(0,70)}`); });

await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.getByRole('button', { name: 'Login' }).click();
await page.waitForTimeout(1000);
await page.getByText('Portal Siswa', { exact: true }).last().click();
await page.waitForTimeout(1200);

const inputs = page.locator('input');
const n = await inputs.count();
console.log('Input count:', n);
if (n >= 2) {
  await inputs.nth(0).fill(NIS);
  await inputs.nth(1).fill(PIN);
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
}
await page.waitForTimeout(4000);

const body = await page.locator('body').innerText();
const portalOk = /Selamat datang/i.test(body);
const hasName = body.includes('ADINDA');
const hasStats = /Streak|Sholat Tepat|Mutaba|Kalender|Senin|Selasa|Rabu/i.test(body);
const loginFailed = /NIS atau PIN salah/i.test(body);

console.log('=== HASIL VERIFIKASI LOGIN SISWA ===');
console.log('NIS diuji      :', NIS);
console.log('Portal terbuka :', portalOk);
console.log('Nama ADINDA    :', hasName);
console.log('Statistik/Jurnal:', hasStats);
console.log('Login gagal?   :', loginFailed);
console.log('Errors         :', errors.length ? errors.slice(0,6) : '(none)');
console.log('--- snippet body ---');
console.log(body.slice(0, 250));
await page.screenshot({ path: 'verify-siswa.png', fullPage: true });
console.log('Screenshot -> verify-siswa.png');
await browser.close();
