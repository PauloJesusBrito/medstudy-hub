import { expect, test } from '@playwright/test';

test('cobertura distingue leitura e limite temático, com busca e links', async ({ page }) => {
  await page.goto('/cientifica/acervo');
  await page.getByRole('link', { name: 'Ver cobertura do acervo' }).click();
  await expect(page.getByRole('heading', { name: 'Cobertura do acervo' })).toBeVisible();
  await page.getByLabel('Situação').selectOption('sem-vinculo');
  await page.getByRole('button', { name: 'Filtrar grupos' }).click();
  await expect(page.getByText('2 grupos encontrados', { exact: true })).toBeVisible();
  await expect(page.getByText('O único arquivo é um vídeo sem título temático.', { exact: false })).toBeVisible();
  await page.getByLabel('Situação').selectOption('leitura');
  await page.getByLabel('Buscar grupo ou tema').fill('cardiopatias congênitas');
  await page.getByRole('button', { name: 'Filtrar grupos' }).click();
  await expect(page.getByText('1 grupo encontrado', { exact: true })).toBeVisible();
  await page.getByText('Capítulos com registro de leitura', { exact: true }).click();
  await expect(page.getByRole('link', { name: /Tetralogia de Fallot/ })).toHaveAttribute('href', /tetralogia-fallot-crise/);
});
