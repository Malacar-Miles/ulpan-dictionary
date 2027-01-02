import { expect, test } from '@playwright/test';

test('aligns the first search card below sticky controls only on phones', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  const search = page.getByRole('searchbox');
  const pane = page.locator('[data-dictionary-scroll]');
  await expect(page.locator('article').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await search.fill('zzzznotaword');
  await expect(page.getByText('Ничего не нашлось')).toBeVisible();
  await search.fill('ללמוד');
  await expect(page.getByRole('button', { name: 'Формы слова ללמוד', exact: true })).toBeVisible();
  if (isMobile) {
    const gap = () =>
      pane.evaluate((el) =>
        Math.abs(
          el.querySelector('article')!.getBoundingClientRect().top -
            el.querySelector('main')!.previousElementSibling!.getBoundingClientRect().bottom,
        ),
      );
    await expect.poll(gap).toBeLessThan(2);
    // Start a broad search with the first rows of the dictionary unmounted.
    await search.clear();
    await expect.poll(() => pane.evaluate((el) => el.scrollTop)).toBe(0);
    await pane.evaluate((el) => el.scrollTo(0, 8000));
    await expect(pane.locator('[data-index="1"]')).toHaveCount(0);
    await search.fill('ל');
    await expect(pane.locator('[data-index="1"] article mark:visible').first()).toBeVisible();
    await expect.poll(gap).toBeLessThan(2);
    await expect(search).toBeFocused();

    await page.setViewportSize({ width: 390, height: 400 });
    await search.fill('תודה');
    await expect(page.locator('article mark:visible').first()).toBeVisible();
    await expect.poll(gap).toBeLessThan(2);
    await expect(search).toBeFocused();
    await search.clear();
    await expect.poll(() => pane.evaluate((el) => el.scrollTop)).toBe(0);
  } else {
    expect(await pane.evaluate((el) => el.scrollTop + window.scrollY)).toBe(0);
  }
});
