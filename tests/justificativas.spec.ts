import { expect, test } from '@playwright/test';

test('questão antes legada exibe a justificativa correta e as três incorretas', async ({ page }) => {
  await page.goto('/pratica?tema=asma-e-dpoc');
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await expect(page.getByText(/episódios variáveis de sibilância/)).toBeVisible();
  await expect(page.locator('.option-review')).toHaveCount(0);
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  const reviews = page.locator('.option-review li');
  await expect(reviews).toHaveCount(4);
  await expect(reviews.nth(0)).toContainText('não demonstra a variabilidade');
  await expect(reviews.nth(1)).toContainText('documenta reversibilidade');
  await expect(reviews.nth(2)).toContainText('não mede variação');
  await expect(reviews.nth(3)).toContainText('pode faltar na asma');
});
