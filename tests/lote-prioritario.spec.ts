import { expect, test } from '@playwright/test';

test('lote priorizado junta teoria, prática e o registro do Drive', async ({ page }) => {
  await page.goto('/biblioteca/gasometria-na-terapia-intensiva');
  await expect(page.getByRole('heading', { name: 'Calcule a compensação' })).toBeVisible();
  await expect(page.locator('#base-do-drive').getByRole('link')).toHaveAttribute('href', /1n99mmYAgcFyPCR9G6kkcgVrRhZu2FM5K/);
  await page.getByRole('link', { name: 'Praticar 1 questão' }).click();
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await page.getByRole('radio').nth(2).check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(page.locator('.option-review li')).toHaveCount(4);
  await expect(page.getByRole('heading', { name: 'Resposta correta', exact: true })).toBeVisible();
});

test('consulta do novo conteúdo também funciona no caderno sem rede', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('link', { name: 'Áreas de Estudo', exact: true }).click();
  await page.locator('.offline-tile', { has: page.getByRole('heading', { name: 'Urgência e Emergência', exact: true }) }).getByRole('button').click();
  const target = page.locator('#capitulos-da-area .library-row', { has: page.getByRole('heading', { name: 'Anafilaxia na emergência', exact: true }) });
  await target.getByRole('button', { name: 'Estudar teoria' }).click();
  await expect(page.getByRole('heading', { name: 'Adrenalina não espera exame' })).toBeVisible();
});
