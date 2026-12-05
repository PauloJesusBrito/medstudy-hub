import { expect, test } from '@playwright/test';

test('caso reformulado de asma exibe a justificativa correta e as três incorretas', async ({ page }) => {
  await page.goto('/pratica?tema=asma-e-dpoc');
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await expect(page.getByText(/Uma professora de 34 anos/)).toBeVisible();
  await expect(page.locator('.option-review')).toHaveCount(0);
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  const reviews = page.locator('.option-review li');
  await expect(reviews).toHaveCount(4);
  await expect(reviews.nth(0)).toContainText('não demonstra a variabilidade');
  await expect(reviews.nth(1)).toContainText('superando os dois limiares');
  await expect(reviews.nth(2)).toContainText('não documenta melhora objetiva');
  await expect(reviews.nth(3)).toContainText('não mede o fluxo expiratório');
});
