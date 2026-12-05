import { expect, test } from '@playwright/test';
import type { Grade } from '../src/lib/content';

declare const session3: { q: [string, string, string[]] }[];
declare const pos3: number;

test('seleção neutra, erro vermelho e gabarito verde após corrigir', async ({ page }) => {
  const radios = page.getByRole('radio');
  const options = page.locator('.answers label');
  async function start() {
    await page.goto('/pratica?tema=sepse-e-choque-septico&formato=casos');
    await page.getByRole('button', { name: 'Iniciar treino' }).click();
  }
  async function submit(index: number): Promise<Grade> {
    await radios.nth(index).check();
    await expect(options.nth(index)).toHaveCSS('background-color', 'rgb(237, 241, 246)');
    await expect(page.locator('.answers [data-verdict]')).toHaveCount(0);
    const correction = page.waitForResponse(response => response.url().endsWith('/api/respostas') && response.request().method() === 'POST');
    await page.getByRole('button', { name: 'Conferir resposta' }).click();
    return (await correction).json();
  }

  await start();
  const grade = await submit(0);
  if (grade.correct) await start();
  const wrong = grade.correct ? 1 : 0;
  if (grade.correct) await submit(wrong);

  await expect(page.getByRole('heading', { name: 'Resposta incorreta' })).toBeVisible();
  await expect(page.locator('.feedback')).toHaveCSS('background-color', 'rgb(252, 235, 236)');
  await expect(options.nth(wrong)).toHaveCSS('background-color', 'rgb(252, 235, 236)');
  await expect(options.nth(wrong)).toContainText('Incorreta · sua resposta');
  await expect(options.nth(grade.answer)).toHaveCSS('background-color', 'rgb(232, 244, 236)');
  await expect(page.locator('.answers [data-verdict]')).toHaveCount(2);

  await start();
  await submit(grade.answer);
  await expect(page.getByRole('heading', { name: 'Resposta correta', exact: true })).toBeVisible();
  await expect(page.locator('.feedback')).toHaveCSS('background-color', 'rgb(232, 244, 236)');
  await expect(options.nth(grade.answer)).toContainText('Correta · sua resposta');
  await expect(page.locator('.answers [data-verdict]')).toHaveCount(1);
});

test('caderno offline também colore a alternativa marcada e o gabarito', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('link', { name: 'Banco de Questões', exact: true }).click();
  await page.getByLabel('Revisão científica').selectOption('vignette');
  await page.getByRole('button', { name: 'Iniciar sessão' }).click();
  const answer = await page.evaluate(() => {
    const { q } = session3[pos3];
    return q[2].indexOf(q[1]);
  });
  const options = page.locator('.question3 label');
  const wrong = (answer + 1) % 4;
  await options.nth(wrong).getByRole('radio').check();
  await expect(page.locator('.question3 [data-verdict]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Corrigir', exact: true }).click();
  await expect(page.locator('#result3 .call.danger')).toContainText('Resposta incorreta');
  await expect(options.nth(wrong)).toHaveCSS('background-color', 'rgb(255, 240, 240)');
  await expect(options.nth(answer)).toHaveCSS('background-color', 'rgb(234, 246, 239)');
});
