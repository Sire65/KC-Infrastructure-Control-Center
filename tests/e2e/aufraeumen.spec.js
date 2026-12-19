import { test, expect } from '@playwright/test';

// KICC-F-118 · Aufraeum-Kachel. Laeuft ohne echten Server: alles ausserhalb der eigenen Seite wird blockiert,
// die Datenbank-Funktion kc_aufraeumen wird mit Beispieldaten beantwortet.
const LAGE = {
  jetzt: '2026-12-19T06:00:00Z', db_bytes: 262144000,
  posten: [
    { id: 'technik-messwerte', titel: 'Club App · Technik-Messwerte', gruppe: 'messwerte', ampel: 'gruen', hinweis: 'Reine Messwerte.', behalten_tage: 7, eintraege: 30, loeschbar: 30, bytes: 31457280, teil: false },
    { id: 'lastwaechter', titel: 'Lastwaechter · Proben', gruppe: 'messwerte', ampel: 'gruen', hinweis: '', behalten_tage: 14, eintraege: 600, loeschbar: 0, bytes: 360448, teil: false },
    { id: 'fremdzugriff', titel: 'Club App · Fremde Anmeldeversuche', gruppe: 'sicherheit', ampel: 'gelb', hinweis: 'Der letzte Tag bleibt.', behalten_tage: 1, eintraege: 12, loeschbar: 12, bytes: 57344, teil: false },
    { id: 'kaputt', titel: 'Unbekannte Liste', gruppe: 'protokoll', ampel: 'grau', grund: 'Tabelle oder Zeitspalte nicht gefunden – gesperrt.' }
  ],
  sicherungen: [],
  gesperrt: { anzahl: 364, bytes: 76324864, groesste: [{ name: 'public.kc_club_nachrichten', bytes: 9000000 }] },
  letzter_lauf: null
};
const BERICHT = {
  lauf: 7, db_vorher: 262144000, geloescht: 30, frei_bytes: 31449088, sicherung_bytes: 0,
  posten: [{ id: 'technik-messwerte', titel: 'Club App · Technik-Messwerte', ampel: 'gruen', status: 'ok', weg: 'neu_geschrieben', geloescht: 30, bytes_vorher: 31457280, bytes_nachher: 8192 }]
};

async function oeffnen(page, aufrufe) {
  await page.route('**/*', async route => {
    const url = new globalThis.URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:4173') return route.continue();
    if (url.pathname.endsWith('/rest/v1/rpc/kc_aufraeumen')) {
      const body = route.request().postDataJSON();
      aufrufe.push({ ...body, authorization: route.request().headers().authorization });
      const antwort = body.p_aktion === 'lage' ? LAGE : body.p_aktion === 'ausfuehren' ? BERICHT : body.p_aktion === 'abschluss' ? { ...BERICHT, db_nachher: 136314880 } : {};
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(antwort) });
    }
    return route.abort();
  });
  await page.goto('/?e2e=1#admin', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => globalThis.KICC_CLEANUP && globalThis.KICC_AUTH && globalThis.KICC_NAV, null, { timeout: 15000 });
  await page.evaluate(() => globalThis.KICC_NAV.activateTab('admin'));
}
const anmelden = page => page.evaluate(() => globalThis.KICC_AUTH.setSupabaseSession('ptblnpiroqftcvlsrhac', { accessToken: 'test.jwt.token', apikey: 'test-key', expiresAt: Date.now() + 3600000 }));

test.describe('KICC-F-118 · Aufräum-Kachel', () => {
  // Ohne Service Worker, damit wirklich jede Anfrage durch die Abschirmung laeuft.
  test.use({ serviceWorkers: 'block' });
  test('ohne Anmeldung wird nichts abgefragt', async ({ page }) => {
    const aufrufe = []; await oeffnen(page, aufrufe);
    const kachel = page.locator('#kiccCleanup');
    await expect(kachel).toBeVisible();
    await kachel.locator('[data-cleanup="laden"]').click();
    await expect(kachel.locator('.kicc-cleanup-note.error')).toContainText('AUTH_REQUIRED');
    expect(aufrufe).toHaveLength(0);
  });

  test('Ampel: Grau und Leeres sind gesperrt, „Alle Grünen“ hakt kein Gelb an', async ({ page }) => {
    const aufrufe = []; await oeffnen(page, aufrufe); await anmelden(page);
    const kachel = page.locator('#kiccCleanup');
    await kachel.locator('[data-cleanup="laden"]').click();
    await expect(kachel.locator('input[data-posten]')).toHaveCount(4);
    await expect(kachel.locator('input[data-posten="kaputt"]')).toBeDisabled();
    await expect(kachel.locator('input[data-posten="lastwaechter"]')).toBeDisabled();
    await expect(kachel.locator('.kicc-cleanup-locked summary')).toContainText('364 Tabellen');
    await kachel.locator('[data-cleanup="alle"]').click();
    await expect(kachel.locator('input[data-posten="technik-messwerte"]')).toBeChecked();
    await expect(kachel.locator('input[data-posten="fremdzugriff"]')).not.toBeChecked();
    await kachel.locator('[data-cleanup="keine"]').click();
    await expect(kachel.locator('input[data-posten]:checked')).toHaveCount(0);
    await expect(kachel.locator('[data-cleanup="los"]')).toBeDisabled();
    expect(aufrufe[0].authorization).toBe('Bearer test.jwt.token');
  });

  test('Gelb wird ohne Bestätigungswort nicht gelöscht', async ({ page }) => {
    const aufrufe = []; await oeffnen(page, aufrufe); await anmelden(page);
    const kachel = page.locator('#kiccCleanup');
    await kachel.locator('[data-cleanup="laden"]').click();
    await kachel.locator('input[data-posten="fremdzugriff"]').check();
    await kachel.locator('[data-cleanup="los"]').click();
    await kachel.locator('[data-cleanup="ja"]').click();
    await expect(kachel.locator('.kicc-cleanup-note.error')).toContainText('nichts gelöscht');
    expect(aufrufe.filter(a => a.p_aktion === 'ausfuehren')).toHaveLength(0);
  });

  test('nach dem Aufräumen steht die Auswertung da: gelöscht, vorher/jetzt, gesamte Datenbank', async ({ page }) => {
    const aufrufe = []; await oeffnen(page, aufrufe); await anmelden(page);
    const kachel = page.locator('#kiccCleanup');
    await kachel.locator('[data-cleanup="laden"]').click();
    await kachel.locator('[data-cleanup="alle"]').click();
    await kachel.locator('[data-cleanup="los"]').click();
    await kachel.locator('[data-cleanup="ja"]').click();
    const bericht = kachel.locator('[data-cleanup="report"]');
    await expect(bericht).toContainText('30 Einträge gelöscht');
    await expect(bericht).toContainText('vorher 30,0 MB · jetzt 8 KB');
    await expect(bericht).toContainText('Gesamte Datenbank: vorher 250,0 MB · jetzt 130,0 MB');
    const lauf = aufrufe.find(a => a.p_aktion === 'ausfuehren');
    expect(lauf.p_daten).toEqual({ ids: ['technik-messwerte'], gelb_ok: false });
    expect(aufrufe.map(a => a.p_aktion)).toEqual(['lage', 'ausfuehren', 'abschluss', 'lage']);
  });
});
