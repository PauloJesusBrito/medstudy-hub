import { expect, test } from '@playwright/test';

test('a busca e o treino exibem os capítulos e justificativas do lote consolidado', async ({ page }) => {
  await page.goto('/biblioteca/rastreamento-do-cancer-de-mama');
  await expect(page.getByRole('heading', { name: 'Programa populacional do SUS' })).toBeVisible();
  await expect(page.locator('#base-do-drive a')).toHaveAttribute('href', /1Dla3ajQYeiOap6E4qEJAC-qpefvDvbcq/);
  await page.getByRole('link', { name: 'Praticar 1 questão' }).click();
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await page.getByRole('radio').nth(1).check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(page.locator('.option-review li')).toHaveCount(4);
  await expect(page.locator('.option-review')).toContainText('limite adotado');
});

test('o caderno offline abre SDRA sem atribuir material não consultado ao Drive', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('link', { name: 'Áreas de Estudo', exact: true }).click();
  await page.locator('.offline-tile', { has: page.getByRole('heading', { name: 'Medicina Intensiva', exact: true }) }).getByRole('button').click();
  await page.locator('#capitulos-da-area .library-row', { has: page.getByRole('heading', { name: 'SDRA e ventilação protetora', exact: true }) }).getByRole('button', { name: 'Estudar teoria' }).click();
  await expect(page.getByRole('heading', { name: 'Escolher volume corrente', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Base consultada no Drive', exact: true })).toHaveCount(0);
});
