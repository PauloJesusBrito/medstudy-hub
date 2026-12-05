import { expect, test } from '@playwright/test';

test('gestação ectópica conecta a leitura do Drive à correção comentada', async ({ page }) => {
  await page.goto('/biblioteca/gestacao-ectopica');
  await expect(page.getByRole('heading', { name: 'Gestação ectópica e localização indeterminada', exact: true })).toBeVisible();
  await expect(page.locator('#base-do-drive').getByRole('link')).toHaveAttribute('href', /1Nea5_IAy-0m9DKXsvOzV7nm-fjP9rXMW/);
  await page.getByRole('link', { name: 'Praticar 1 questão' }).click();
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await page.getByRole('radio').nth(3).check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(page.getByRole('heading', { name: 'Resposta correta', exact: true })).toBeVisible();
  await expect(page.locator('.option-review li')).toHaveCount(4);
});

test('edição offline conserva o capítulo de crescimento e a revisão clínica delimitada', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('link', { name: 'Central científica', exact: true }).click();
  await expect(page.getByText(/Revisão clínica informada pelo responsável em 05\/12\/2026: edição de 80 capítulos/)).toBeVisible();
  await page.getByRole('link', { name: 'Áreas de Estudo', exact: true }).click();
  await page.locator('.offline-tile', { has: page.getByRole('heading', { name: 'Pediatria', exact: true }) }).getByRole('button').click();
  const chapter = page.locator('#capitulos-da-area .library-row', { has: page.getByRole('heading', { name: 'Crescimento infantil: medidas, curvas e sinais de alerta', exact: true }) });
  await chapter.getByRole('button', { name: 'Estudar teoria' }).click();
  await expect(page.getByRole('heading', { name: 'Antes de interpretar, confira as medidas' })).toBeVisible();
  await expect(page.locator('#base-do-drive').getByRole('link')).toHaveAttribute('href', /1GBXxb-i5bVCUZmOwPgNa7xwlpLeKXU0m/);
});
