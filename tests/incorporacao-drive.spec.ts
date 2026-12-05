import { expect, test } from '@playwright/test';

test('a nova teoria de diabetes gestacional conecta fonte e comentário de cada alternativa', async ({ page }) => {
  await page.goto('/biblioteca/diabetes-gestacional');
  await expect(page.getByRole('heading', { name: 'Como interpretar o TOTG' })).toBeVisible();
  await expect(page.locator('#base-do-drive a')).toHaveAttribute('href', /1ZSCxpU225eFbP77jN-Shlbk34fkkeMZ2/);
  await page.getByRole('link', { name: 'Praticar 1 questão' }).click();
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await page.getByRole('radio').nth(2).check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(page.getByRole('heading', { name: 'Resposta correta', exact: true })).toBeVisible();
  await expect(page.locator('.option-review li')).toHaveCount(4);
});
