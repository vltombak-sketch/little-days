import { chromium } from 'playwright';

const site = 'https://vltombak-sketch.github.io/little-days/';
const email = process.env.SMOKE_TEST_EMAIL?.trim();
const password = process.env.SMOKE_TEST_PASSWORD;

if (!email || !password) {
  console.error('Set SMOKE_TEST_EMAIL and SMOKE_TEST_PASSWORD before running the smoke test.');
  process.exitCode = 1;
} else {
  // Keep credentials out of the browser process environment and Playwright logs.
  delete process.env.SMOKE_TEST_EMAIL;
  delete process.env.SMOKE_TEST_PASSWORD;
  delete process.env.DEBUG;
  delete process.env.PWDEBUG;

  let browser;
  let stage = 'launch Chromium';
  try {
    browser = await chromium.launch();
    const page = await browser.newPage();
    page.setDefaultTimeout(15_000);
    let pageErrors = 0;
    page.on('pageerror', () => { pageErrors++; });

    stage = 'open the published login screen';
    const response = await page.goto(site, { timeout: 30_000 });
    if (!response?.ok()) throw new Error();
    await page.getByRole('heading', { name: 'Log in', exact: true }).waitFor();

    stage = 'sign in and load the memories gallery';
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Log in', exact: true }).click();

    const gallery = page.getByRole('main', { name: 'Memories', exact: true });
    await gallery.waitFor();
    const addMemory = page.getByRole('button', { name: 'Add memory', exact: true })
      .and(page.locator('button:enabled'));
    await addMemory.waitFor();

    stage = 'check gallery controls and errors';
    const collection = gallery.getByRole('region', { name: 'Your memories', exact: true });
    const empty = gallery.getByRole('heading', { name: 'Your little days start here', exact: true });
    await collection.or(empty).waitFor();
    await page.getByRole('button', { name: 'Log out', exact: true }).waitFor();
    if (pageErrors || await page.getByRole('alert').count()) throw new Error();

    console.log('Smoke test passed. Sign-in, gallery and main controls are available.');
  } catch {
    // Playwright error details can include values passed to fill().
    console.error('Smoke test failed: could not ' + stage + '.');
    process.exitCode = 1;
  } finally {
    if (browser) {
      await browser.close().catch(() => {
        console.error('Smoke test failed: could not close Chromium.');
        process.exitCode = 1;
      });
    }
  }
}
