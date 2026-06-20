import { chromium } from 'playwright';

const BASE = 'http://localhost:5174';

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 600 });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  // ── 1. Connexion admin ──────────────────────────────────────────────────────
  console.log('→ Ouverture page login...');
  await page.goto(`${BASE}/login`);
  await page.screenshot({ path: 'ss_01_login.png' });

  await page.fill('input[type="email"], input[name="email"]', 'admin@servicehub.com');
  await page.fill('input[type="password"], input[name="password"]', 'admin123');
  await page.screenshot({ path: 'ss_02_credentials.png' });
  await page.click('button[type="submit"]');
  await sleep(2000);
  await page.screenshot({ path: 'ss_03_dashboard.png' });
  console.log('✅ Connecté — URL:', page.url());

  // ── 2. Clic Total Prestataires → /admin/providers ──────────────────────────
  console.log('→ Clic sur "Total Prestataires"...');
  await page.getByText('Total Prestataires').click();
  await sleep(1000);
  await page.screenshot({ path: 'ss_04_providers.png' });
  console.log('✅ URL après clic Prestataires:', page.url());

  // ── 3. Retour dashboard, clic Total Clients → /admin/clients ───────────────
  await page.goto(`${BASE}/admin`);
  await sleep(1000);
  console.log('→ Clic sur "Total Clients"...');
  await page.getByText('Total Clients').click();
  await sleep(1000);
  await page.screenshot({ path: 'ss_05_clients.png' });
  console.log('✅ URL après clic Clients:', page.url());

  // ── 4. Retour dashboard, clic Demandes en attente → /admin/requests ────────
  await page.goto(`${BASE}/admin`);
  await sleep(1000);
  console.log('→ Clic sur "Demandes en attente"...');
  await page.getByText('Demandes en attente').click();
  await sleep(1000);
  await page.screenshot({ path: 'ss_06_requests.png' });
  console.log('✅ URL après clic Demandes:', page.url());

  // ── 5. Retour dashboard, clic Services Actifs → /admin/subscriptions ───────
  await page.goto(`${BASE}/admin`);
  await sleep(1000);
  console.log('→ Clic sur "Services Actifs"...');
  await page.getByText('Services Actifs').click();
  await sleep(1000);
  await page.screenshot({ path: 'ss_07_subscriptions.png' });
  console.log('✅ URL après clic Services Actifs:', page.url());

  // ── 6. Retour dashboard, clic Abonnements Standard → /admin/subscriptions ──
  await page.goto(`${BASE}/admin`);
  await sleep(1000);
  console.log('→ Clic sur "Abonnements Standard"...');
  await page.getByText('Abonnements Standard').click();
  await sleep(1000);
  await page.screenshot({ path: 'ss_08_subs_standard.png' });
  console.log('✅ URL après clic Standard:', page.url());

  // ── 7. Retour dashboard, clic Abonnements Premium → /admin/subscriptions ───
  await page.goto(`${BASE}/admin`);
  await sleep(1000);
  console.log('→ Clic sur "Abonnements Premium"...');
  await page.getByText('Abonnements Premium').click();
  await sleep(1000);
  await page.screenshot({ path: 'ss_09_subs_premium.png' });
  console.log('✅ URL après clic Premium:', page.url());

  // ── 8. Screenshot final dashboard ─────────────────────────────────────────
  await page.goto(`${BASE}/admin`);
  await sleep(1500);
  await page.screenshot({ path: 'ss_10_final_dashboard.png' });
  console.log('\n🎉 Tous les tests terminés.');

  await browser.close();
})();
