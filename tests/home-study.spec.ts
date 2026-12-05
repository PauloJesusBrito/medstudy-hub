import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const chapterCount = JSON.parse(readFileSync(new URL('../legacy/src/content/catalog.json', import.meta.url), 'utf8')).order.length;

test('resgata a última leitura e continua um treino web após sair', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('complementary', { name: 'Capítulo em destaque' })).toContainText('Derrame pleural');
  await expect(page.getByRole('region', { name: 'Últimos exercícios' })).toContainText('primeira resposta');
  await page.goto('/biblioteca/sepse-e-choque-septico');
  await expect(page.getByRole('checkbox', { name: 'Marcar como estudado' })).toBeEnabled();
  await page.getByRole('link', { name: 'Painel', exact: true }).click();
  await expect(page.getByRole('complementary', { name: 'Último capítulo aberto' })).toContainText(/sepse/i);
  await expect(page.getByRole('region', { name: 'Seu progresso neste navegador' })).toContainText(`0/${chapterCount}`);
  await page.goto('/pratica?tema=sepse-e-choque-septico&formato=casos');
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(page.getByRole('heading', { name: 'Análise das alternativas' })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Últimos exercícios' })).toContainText('1 de 3 respondidas');
  await page.getByRole('link', { name: 'Continuar treino' }).click();
  await expect(page.getByText(/Questão 2 de 3/)).toBeVisible();
});

test('caderno abre na nova home e conecta ferramentas reais por atalhos', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Flashcards Revise/ }).click();
  await expect(page).toHaveURL(/caderno(?:\.html)?\?painel=flashcards/);
  await expect(page.getByRole('heading', { name: /flashcards/i }).first()).toBeVisible();
  await page.goto('/caderno.html?painel=notas');
  await expect(page.getByRole('heading', { name: 'Anotações' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar ao painel' }).click();
  await expect(page.getByRole('heading', { name: 'O seu caderno de medicina.' })).toBeVisible();
  await page.getByRole('button', { name: /Simulados Faça/ }).click();
  await expect(page.getByLabel('Modo')).toHaveValue('Simulado');
});

test('guarda o treino do caderno no próprio navegador', async ({ page }) => {
  await page.goto('/caderno.html');
  await page.getByRole('button', { name: 'Abrir banco de questões' }).click();
  await page.getByRole('button', { name: 'Iniciar sessão' }).click();
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Corrigir', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Análise científica das alternativas' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Últimos exercícios' })).toContainText('1 de 10 respondidas');
  await page.getByRole('button', { name: 'Continuar treino' }).click();
  await expect(page.getByText('Treino comentado / 2 de 10')).toBeVisible();
});
