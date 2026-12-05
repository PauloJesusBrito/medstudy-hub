import { expect, test } from '@playwright/test';

test('área dá acesso direto à teoria nova e discrimina a base do Drive', async ({ page }) => {
  await page.goto('/biblioteca/areas/pediatria');
  await expect(page.getByText(/\d+ capítulos publicados · 347 materiais/)).toBeVisible();
  await page.getByRole('link', { name: 'Icterícia neonatal', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Icterícia neonatal', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Base consultada no Drive' })).toBeVisible();
  await expect(page.locator('#base-do-drive').getByRole('link')).toHaveAttribute('href', /1GK5U6BGGiuu3MzqXQuubaSTkj8IB3P63/);
  await expect(page.locator('#referencias').getByRole('link', { name: /AAP/ })).toBeVisible();
  await page.getByRole('link', { name: 'Praticar 1 questão' }).click();
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await page.getByRole('radio').nth(1).check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(page.getByRole('heading', { name: 'Resposta correta', exact: true })).toBeVisible();
  await expect(page.locator('.option-review li')).toHaveCount(4);
});

test('edição autônoma inclui a teoria e mostra a procedência consultada', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('link', { name: 'Áreas de Estudo', exact: true }).click();
  await page.locator('.offline-tile', { has: page.getByRole('heading', { name: 'Pediatria', exact: true }) }).getByRole('button').click();
  const chapter = page.locator('#capitulos-da-area .library-row', { has: page.getByRole('heading', { name: 'Diarreia aguda na criança', exact: true }) });
  await chapter.getByRole('button', { name: 'Estudar teoria' }).click();
  await expect(page.getByRole('heading', { name: 'Plano B: reposição no serviço' })).toBeVisible();
  await expect(page.locator('#base-do-drive').getByRole('link')).toHaveAttribute('href', /1m5Rm1t8hI22jP6KcWjynmSWiunstCqQg/);
});
