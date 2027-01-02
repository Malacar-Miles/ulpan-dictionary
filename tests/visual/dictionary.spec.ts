import { expect, test } from '@playwright/test';

const copyPromptLabel = 'Скопировать запрос для перевода слов с фото';
const promptCopied = 'Скопирован запрос к чат-боту для перевода новых слов с фото.';

test('retry reloads the page after a dictionary load failure', async ({ page }) => {
  const localeAsset = '**/dictionary.ru*.json*';
  await page.route(localeAsset, (route) => {
    if (route.request().resourceType() === 'fetch') return route.fulfill({ status: 404 });
    return route.continue();
  });
  await page.goto('/');
  const retry = page.getByRole('alert').getByRole('button', { name: 'Перезагрузить страницу' });
  await expect(retry).toHaveCSS('padding-top', /^[1-9]\d*px$/);
  await expect(retry).toHaveCSS('padding-left', /^[1-9]\d*px$/);
  await page.unroute(localeAsset);
  await retry.click();
  await expect(page.getByRole('searchbox')).toBeEnabled();
  expect(
    await page.evaluate(() => performance.getEntriesByType('navigation')[0].toJSON().type),
  ).toBe('reload');
});

test('copies localized photo instructions followed by the entire Hebrew word list', async ({
  context,
  page,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('searchbox').fill('zzzznotaword');
  await expect(page.getByText('Ничего не нашлось')).toBeVisible();
  await page.getByRole('button', { name: copyPromptLabel }).click();
  await expect(page.getByText(promptCopied)).toBeVisible();

  const russianPrompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(russianPrompt).toMatch(/^Найди на приложенной фотографии/);
  expect(russianPrompt).toContain('Список знакомых слов и выражений (по одному на строку)\n\n');
  const wordList = russianPrompt.split('\n\n').pop()!;
  const lines = wordList.split('\n');
  expect(lines.length).toBeGreaterThan(1);
  expect(new Set(lines).size).toBe(lines.length);
  expect(lines.every((line) => /^[א-ת־׳]+(?: [א-ת־׳]+)*$/u.test(line))).toBe(true);
  expect(lines).toEqual(expect.arrayContaining(['מה נשמע', 'ללמוד', 'אותו', 'מורה', 'ז׳קט']));
  expect(lines).not.toContain('לומדת');

  await page.getByRole('button', { name: 'Язык интерфейса' }).click();
  await page.getByRole('button', { name: 'Español' }).click();
  await page.getByRole('checkbox', { name: 'Niqqud' }).uncheck();
  await page
    .getByRole('button', { name: 'Copiar instrucciones para traducir palabras de una foto' })
    .click();
  await expect(
    page.getByText(
      'Instrucciones copiadas para traducir palabras nuevas de una foto con un chatbot.',
    ),
  ).toBeVisible();
  const spanishPrompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(spanishPrompt).toMatch(/^Identifica las palabras y expresiones nuevas/);
  expect(spanishPrompt).toContain('Lista de palabras y expresiones conocidas (una por línea)\n\n');
  expect(spanishPrompt.split('\n\n').pop()).toBe(wordList);
});

test('recovers from clipboard rejection and gives neutral feedback when copying is unconfirmed', async ({
  context,
  page,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.clipboard.writeText('Previous clipboard contents');
    navigator.clipboard.writeText = async () => {
      throw new DOMException('Clipboard write rejected', 'NotAllowedError');
    };
  });

  const copy = page.getByRole('button', { name: copyPromptLabel });
  await copy.click();
  await expect(page.getByText(promptCopied)).toBeVisible();
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(prompt).toMatch(/^Найди на приложенной фотографии/);
  expect(prompt.split('\n')).toContain('ללמוד');

  await page.evaluate(async () => {
    await Clipboard.prototype.writeText.call(navigator.clipboard, 'Previous clipboard contents');
    navigator.clipboard.writeText = async (text) => {
      await Clipboard.prototype.writeText.call(navigator.clipboard, text);
      throw new DOMException('Clipboard write rejected', 'NotAllowedError');
    };
    document.execCommand = () => false;
  });

  await copy.click();
  await expect(page.getByText('Попробуй вставить запрос.', { exact: false })).toBeVisible();
  await expect(page.getByText(promptCopied)).toBeHidden();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(prompt);
});

test('copy feedback fades through a single toast and dismisses automatically', async ({
  context,
  page,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.evaluate(() => {
    document.addEventListener('transitionrun', (event) => {
      const target = event.target;
      if (
        event.propertyName === 'opacity' &&
        target instanceof HTMLElement &&
        target.parentElement?.matches('[aria-live="polite"][aria-atomic="true"]')
      ) {
        target.dataset.fade = target.hasAttribute('data-leaving') ? 'out' : 'in';
      }
    });
  });

  const copy = page.getByRole('button', { name: copyPromptLabel });
  const toast = page.getByText(promptCopied, { exact: true });
  await copy.click();
  await expect(toast).toHaveAttribute('data-fade', 'in');
  await expect(toast).toHaveCSS('opacity', '1');
  await expect(toast).toHaveCSS('pointer-events', 'none');
  expect(
    await toast.evaluate((element) => {
      const { left, top, width } = element.getBoundingClientRect();
      return top > 0 && top < 32 && Math.abs(left + width / 2 - window.innerWidth / 2) < 1;
    }),
  ).toBe(true);

  const firstToast = await toast.elementHandle();
  await copy.click();
  await expect.poll(() => firstToast.getAttribute('data-fade')).toBe('out');
  await expect.poll(() => firstToast.evaluate((element) => element.isConnected)).toBe(false);
  await expect(toast).toHaveCount(1);
  await expect(toast).toHaveAttribute('data-fade', 'in');
  await expect(toast).toHaveCSS('opacity', '1');
  await expect(toast).toHaveCount(0, { timeout: 4000 });
});

test('dictionary appearance and display states', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('article').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot('initial.png');
  await page.getByRole('button', { name: /Все темы|По темам/ }).click();
  await expect(page).toHaveScreenshot('topics.png');
  await page.getByRole('button', { name: 'Глаголы и состояния', exact: true }).click();
  await page.getByRole('button', { name: 'Все', exact: true }).click();
  await page.getByRole('searchbox').fill('ללמוד');
  await page.getByRole('button', { name: 'Формы слова ללמוד', exact: true }).click();
  await expect(page.getByRole('tabpanel').first()).toBeVisible();
  await expect(page).toHaveScreenshot('forms.png');
  await page.getByRole('checkbox', { name: 'Пропись' }).check();
  await page.getByRole('checkbox', { name: 'Никуд' }).uncheck();
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot('handwriting.png');
  await page.getByRole('button', { name: 'Язык интерфейса' }).click();
  await expect(page).toHaveScreenshot('languages.png');
  await page.getByRole('button', { name: 'Español' }).click();
  await expect(page).toHaveScreenshot('spanish.png');
  await page.getByRole('searchbox').fill('zzzznotaword');
  await expect(page.getByText('No se encontraron resultados')).toBeVisible();
  await expect(page).toHaveScreenshot('empty.png');
});

test('card motion and selection survive expansion and searching', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const search = page.getByRole('searchbox');
  await search.fill('ללמוד');
  const toggle = page.getByRole('button', { name: 'Формы слова ללמוד', exact: true });
  const card = page.locator('article').filter({ has: toggle });
  const panel = card.locator('div[aria-hidden="false"]:not([role="tabpanel"])');
  await expect(card).toHaveCSS('user-select', 'text');
  await expect(search).toHaveCSS('user-select', 'text');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toHaveCSS('transition-duration', '0.252s, 0s');
  await expect(card.getByRole('tabpanel')).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toHaveCSS('transition-duration', '0.168s, 0s');
  await expect(card.getByRole('tabpanel')).toBeHidden();
  await search.fill('לומדת');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toHaveCSS('transition-duration', '0s, 0s');
  await expect(card.getByRole('tabpanel')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await toggle.click();
  await expect(panel).toHaveCSS('transition-duration', '0s');
});

test('sticky controls preserve scrolling and touch search focus', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.locator('article').first()).toBeVisible();
  const search = page.getByRole('searchbox');
  await page.evaluate((touch) => {
    const scroller = document.querySelector('[data-dictionary-scroll]')!;
    (touch ? scroller : window).scrollTo(0, 1800);
  }, isMobile);
  await expect.poll(() => search.evaluate((el) => el.getBoundingClientRect().top)).toBeLessThan(20);
  await search.fill('תודה');
  await expect(page.locator('article').first()).toBeVisible();
  await search.focus();
  // Dispatch the cancelable touch pointer event that must preserve keyboard focus.
  const canceled = await page.getByRole('checkbox', { name: 'Никуд' }).evaluate((input) => {
    const label = input.closest('label')!;
    return !label.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        pointerType: 'touch',
      }),
    );
  });
  expect(canceled).toBe(true);
  await expect(search).toBeFocused();
  await page.getByRole('button', { name: /Все темы|По темам/ }).click();
  if (isMobile) {
    await expect(page.locator('[data-dictionary-scroll] > div').first()).toHaveCSS(
      'max-height',
      '100%',
    );
  }
  await expect(
    page.getByRole('button', { name: 'Глаголы и состояния', exact: true }),
  ).toBeVisible();
});

test('binyan filter opens inside topics and resets with All', async ({ page }) => {
  await page.goto('/');
  const trigger = page.locator('[data-topic-trigger]');
  await trigger.click();
  await page.getByRole('button', { name: 'Глаголы и состояния', exact: true }).click();
  const group = page.getByRole('group', { name: 'Биньян' });
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await group.getByRole('button', { name: 'הִפְעִיל' }).click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('article [title="Биньян"]').first()).toHaveText('הִפְעִיל');
  await page.getByRole('checkbox', { name: 'Никуд' }).uncheck();
  await expect(page.locator('article [title="Биньян"]').first()).toHaveText('הפעיל');
  await trigger.click();
  await expect(group.getByRole('button', { name: 'הפעיל' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await group.getByRole('button', { name: 'Все' }).click();
  await expect(page.locator('article [title="Биньян"]').first()).toHaveText('פעל');
});
