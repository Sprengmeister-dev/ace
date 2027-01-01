// Run with Playwright, Chrome and the local Explorer. Intercept both paid
// endpoints and strip guidance before sending anything to the real ACE backend.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

async function test(page) {
  const origin = 'http://127.0.0.1:8765';
  const errors = [], previews = [], searches = [], rankings = [];
  let scores, fail = false;
  page.setDefaultTimeout(15000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', dialog => {
    errors.push(dialog.type());
    return dialog.dismiss();
  });
  await page.route(origin + '/preview', route => {
    previews.push(route.request().postDataJSON());
    return route.fulfill({status:422, json:{error:'build'}});
  });
  await page.route(origin + '/jev', route => {
    rankings.push(route.request().postDataJSON());
    return fail ? route.fulfill({status:422, json:{error:'quota'}})
                : route.fulfill({json:{scores, ms:42}});
  });
  await page.route(origin + '/parse', async route => {
    const {jevId, useJev, ...local} = route.request().postDataJSON();
    if (local.rank) return route.continue({postData:JSON.stringify(local)});
    searches.push({jevId, useJev});
    const response = await route.fetch({postData:JSON.stringify(local)});
    const data = await response.json();
    scores = data.analyses.map((_, i) => i === 1 ? 1 : 0);
    await route.fulfill({response, json:data});
  });
  const toggle = page.locator('#jevPreview'), order = page.locator('#readingOrder');
  const ready = () => page.waitForSelector('#run:enabled');
  const sentence = 'Der Mann nimmt keine Rücksicht auf Verluste.';
  await page.goto(origin);
  await ready();
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  assert.equal(searches[0].useJev, undefined);
  assert.deepEqual([previews.length, rankings.length], [0, 0]);

  await page.fill('textarea', sentence);
  await page.press('textarea', 'Enter');
  await page.waitForSelector('#readingOrder:enabled option[value=jev]:checked', {state:'attached'});
  assert.equal(searches[1].useJev, true);
  assert.match(searches[1].jevId, /^[0-9a-f]{32}$/);
  assert.equal(previews[0].jevId, searches[1].jevId);
  assert.equal(rankings.length, 1);
  assert.match(await page.locator('#list').innerText(), /^(Analyse|Analysis) 2\b/);
  await order.selectOption('ace');
  await order.selectOption('jev');
  assert.equal(rankings.length, 1);

  await toggle.click();
  await page.reload();
  await ready();
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  await page.fill('textarea', sentence);
  await page.click('#run');
  await ready();
  assert.equal(searches.at(-1).useJev, undefined);
  assert.deepEqual([previews.length, rankings.length], [1, 1]);
  await order.selectOption('jev');
  await page.waitForSelector('#readingOrder:enabled');
  assert.equal(rankings.length, 2);

  fail = true;
  await toggle.click();
  await page.click('#run');
  await page.waitForSelector('#notice:not([hidden])');
  assert.deepEqual([previews.length, rankings.length], [2, 3]);
  assert.notEqual(await order.inputValue(), 'jev');
  assert.match(await page.locator('#list').innerText(), /^(Analyse|Analysis) 1\b/);
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    await test(await browser.newPage());
    console.log('Passed Jev default, local startup, opt-out, manual ranking and fallback.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
