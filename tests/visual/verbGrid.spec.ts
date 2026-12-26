import { expect, test } from '@playwright/test';
import data from '../../src/data/dictionary.core.json' with { type: 'json' };
import { formatUpdatedDate } from '../../src/helpers/dictionary';
import { catalogs } from '../../src/localization/catalogs';

for (const locale of ['en', 'ru', 'es'] as const) {
  test('verb grid keeps its size and follows inflected searches in ' + locale, async ({ page }) => {
    await page.addInitScript(
      (lang) => localStorage.setItem('ulpan-dictionary-language', lang),
      locale,
    );
    await page.goto('/');
    const total = data.sections.reduce((n, s) => n + s.entries.length, 0);
    await expect(
      page.getByText(catalogs[locale].records(total, formatUpdatedDate(data.updatedAt, locale))),
    ).toBeVisible();
    const search = page.getByRole('searchbox');
    await search.fill('ללמוד');
    const card = page.getByRole('article').first();
    const tabs = card.getByRole('tab');
    await card.getByRole('button').click();
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await search.fill('למדנו');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(card.getByRole('tabpanel').locator('mark').first()).toBeVisible();
    await search.fill('כתבנו');
    await expect(tabs).toHaveCount(3);
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.last()).toBeDisabled();
    await expect(card.getByRole('tabpanel').locator('mark').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const size = () => card.evaluate((el) => el.getBoundingClientRect().height);
    const initial = await size();
    await tabs.first().click();
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    expect(await size()).toBe(initial);
    await tabs.first().press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    expect(await size()).toBe(initial);
    await search.fill('כותבת');
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await search.fill('הייתי');
    await expect(tabs.first()).toBeDisabled();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  });
}

test('both panels crossfade in place, including on a narrow card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const input = page.getByRole('searchbox');
  await input.fill('כתבנו');
  const article = page.getByRole('article').first();
  await expect(article.getByRole('tabpanel')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const metrics = await article.evaluate(async (el) => {
    const height = () => el.getBoundingClientRect().height;
    const initial = height();
    el.querySelector<HTMLButtonElement>('[role=tab]')!.click();
    await new Promise(requestAnimationFrame);
    const fades = Array.from(el.querySelectorAll('[role=tabpanel]'))
      .flatMap((panel) => panel.getAnimations())
      .filter((a) => a instanceof CSSTransition && a.transitionProperty === 'opacity');
    const during = height();
    await Promise.all(fades.map((f) => f.finished));
    return { count: fades.length, initial, during, after: height() };
  });
  expect(metrics.count).toBe(2);
  expect(metrics.during).toBe(metrics.initial);
  expect(metrics.after).toBe(metrics.initial);
  for (const width of [320, 751]) {
    await page.setViewportSize({ width, height: 850 });
    await input.fill('התגעגענו');
    await expect(article.getByRole('tabpanel').locator('mark')).toBeVisible();
    expect(await article.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    const spellings = article.getByRole('tabpanel').locator('span[lang="he"]');
    await expect(spellings).toHaveCount(9);
    expect(
      await spellings.evaluateAll((nodes) =>
        nodes.every(
          (node) =>
            node.getBoundingClientRect().height <=
            parseFloat(getComputedStyle(node).lineHeight) + 2,
        ),
      ),
    ).toBe(true);
  }
});
