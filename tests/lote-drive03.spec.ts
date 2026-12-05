import { expect, test } from '@playwright/test';

test('reanimação neonatal mostra a base do Drive e a diretriz nacional no capítulo', async ({ page }) => {
  await page.goto('/biblioteca/reanimacao-neonatal-sala-de-parto');
  await expect(page.getByRole('heading', { name: 'Ventile no primeiro minuto' })).toBeVisible();
  await expect(page.locator('#base-do-drive').getByRole('link')).toHaveAttribute('href', /1BJ90AWS8qXHdXO6gGDcUfcTr6L-DHw41/);
  await expect(page.locator('#referencias').getByRole('link', { name: /SBP 2026/ })).toBeVisible();
  await page.getByRole('link', { name: 'Praticar 1 questão' }).click();
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await page.getByRole('radio').nth(1).check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(page.getByRole('heading', { name: 'Resposta correta', exact: true })).toBeVisible();
  await expect(page.locator('.option-review li')).toHaveCount(4);
});

test('a edição offline mostra hiponatremia na área de Intensiva', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('link', { name: 'Áreas de Estudo', exact: true }).click();
  await page.locator('.offline-tile', { has: page.getByRole('heading', { name: 'Medicina Intensiva', exact: true }) }).getByRole('button').click();
  await page.locator('#capitulos-da-area .library-row', { has: page.getByRole('heading', { name: 'Hiponatremia sintomática na UTI', exact: true }) }).getByRole('button', { name: 'Estudar teoria' }).click();
  await expect(page.getByRole('heading', { name: 'Alívio inicial não é normalização' })).toBeVisible();
  await expect(page.locator('#base-do-drive').getByRole('link')).toHaveAttribute('href', /1jUCuwqATaq8D9fP2uMUThAJG0WcMMf1n/);
});
