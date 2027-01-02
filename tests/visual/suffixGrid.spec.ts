import { expect, test } from '@playwright/test';
import { catalogs } from '../../src/localization/catalogs';

for (const locale of ['en', 'es', 'ru'] as const) {
  test('pronoun suffixes use a tabless grid in ' + locale, async ({ page }, testInfo) => {
    await page.addInitScript(
      (lang) => localStorage.setItem('ulpan-dictionary-language', lang),
      locale,
    );
    await page.goto('/');
    const search = page.getByRole('searchbox');
    await search.fill('איתכם');
    const grid = page
      .locator('[data-suffix-grid]')
      .filter({ hasText: /אִתְּכֶם|איתכם/ })
      .first();
    const card = page.getByRole('article').filter({ has: grid }).first();
    await expect(grid).toBeVisible();
    await expect(card.getByRole('tablist')).toHaveCount(0);
    await expect(card.getByRole('table')).toHaveCount(0);
    await expect(grid.locator('bdi')).toHaveCount(10);
    await expect(grid.locator('mark').first()).toBeVisible();
    await expect(grid.locator('bdi').first()).toHaveText('אֲנִי');
    const labels = catalogs[locale];
    await page.getByRole('checkbox', { name: labels.niqqud, exact: true }).uncheck();
    await expect(grid.locator('bdi')).toHaveText([
      'אני',
      'אתה',
      'את',
      'הוא',
      'היא',
      'אנחנו',
      'אתם',
      'אתן',
      'הם',
      'הן',
    ]);
    await expect(grid.locator('span[lang=he]')).toHaveText([
      'איתי',
      'איתך',
      'איתך',
      'איתו',
      'איתה',
      'איתנו',
      'איתכם',
      'איתכן',
      'איתם',
      'איתן',
    ]);
    await card.screenshot({ path: testInfo.outputPath('suffixes.png') });
    await page.getByRole('checkbox', { name: labels.translation, exact: true }).uncheck();
    const covers = grid.getByRole('button', { name: labels.revealTranslation });
    await expect(covers).toHaveCount(10);
    await covers.first().click();
    await expect(covers.first()).toHaveAttribute('aria-expanded', 'true');
    await expect(covers.last()).toHaveAttribute('aria-expanded', 'false');
    await page.getByRole('checkbox', { name: labels.handwriting, exact: true }).check();
    await expect(grid).toBeVisible();
    expect(await grid.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}

test('keeps base forms and separate third-person plurals', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('searchbox');
  const grid = page.locator('[data-suffix-grid]').first();
  await page.getByRole('checkbox', { name: catalogs.ru.niqqud, exact: true }).uncheck();
  await search.fill('אתכם');
  await expect(grid.locator('bdi')).toHaveCount(10);
  await expect(grid.locator('..').getByText('את', { exact: true }).first()).toBeVisible();
  await expect(grid.locator('span[lang=he]').last()).toHaveText('אותן');
  for (const form of ['שלכם', 'שלכן']) {
    await search.fill(form);
    await expect(grid.locator('bdi')).toHaveCount(10);
    await expect(grid.locator('mark')).toHaveText(form);
    await expect(grid.getByText('—', { exact: true })).toHaveCount(0);
  }
  for (const form of ['שלומכן', 'יש להם', 'אצלכם', 'חוץ מאיתנו']) {
    await search.fill(form);
    const match = page.locator('[data-suffix-grid]').filter({ hasText: form }).first();
    await expect(match).toBeVisible();
    await expect(match.locator(':scope > div > div')).toHaveCount(10);
    await expect(match.getByText('—', { exact: true })).toHaveCount(0);
  }
  await search.fill('שמות');
  const names = page.locator('[data-suffix-grid]').filter({ hasText: 'שמי' }).first();
  await expect(names.locator('bdi')).toHaveCount(10);
  await expect(names.locator('..').getByText('שמות', { exact: true })).toBeVisible();
  await expect(names.locator(':scope > div')).toHaveCount(2);
});
