import { expect, test } from '@playwright/test';
import catalog from '../legacy/src/content/catalog.json';

test('fluxo do estudante com correção pela API e progresso acessível nas duas edições', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explorar biblioteca' }).click();
  await page.getByRole('searchbox', { name: 'Buscar capítulo ou especialidade' }).fill('derrame pleural');
  await expect(page.getByRole('status')).toHaveText('1 de 27 capítulos');
  await page.getByRole('link', { name: 'Derrame pleural', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Marcar como estudado' }).check();
  await expect(page.locator('#casos article')).toHaveCount(5);
  const firstCase = page.locator('#casos article').first();
  await firstCase.getByRole('radio').first().check();
  await firstCase.getByRole('button', { name: 'Analisar decisão' }).click();
  await expect(firstCase.getByRole('status')).toContainText('Decisão adequada');
  await page.getByRole('link', { name: 'Consultar revisão científica' }).click();
  await expect(page.getByRole('heading', { name: 'Trechos consultados do acervo' })).toBeVisible();
  await page.getByRole('link', { name: 'Abrir capítulo' }).click();
  await page.getByRole('link', { name: 'Praticar 50 questões' }).click();
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await page.getByRole('radio').first().check();
  const correction = page.waitForResponse(response => response.url().endsWith('/api/respostas') && response.request().method() === 'POST');
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  expect((await correction).status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Análise das alternativas' })).toBeVisible();
  await page.getByRole('button', { name: 'Próxima questão' }).click();
  await expect(page.getByText('Questão 2 de 50')).toBeVisible();
  await page.getByRole('link', { name: 'Caderno completo' }).click();
  await expect(page).toHaveURL(/caderno\.html$/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('msh_v4_stable_state')!).msh_attempts_3))
    .toHaveLength(1);
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Seu progresso neste navegador' })).toContainText('1/27');
});

test('importa backup 4.4 após confirmação e mantém estado ao recarregar', async ({ page }) => {
  await page.goto('/');
  const backup = {
    version: 4, format: 'medstudy-stable-ids',
    state: { cmA_read_v2: { 'derrame-pleural': true }, cmA_notes_v1: { 'derrame-pleural': 'Nota anterior' } },
  };
  const upload = { name: 'backup-4.4.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) };
  const input = page.getByLabel('Selecionar backup');
  await input.setInputFiles(upload);
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('region', { name: 'Seu progresso neste navegador' })).toContainText('0/27');
  await input.setInputFiles(upload);
  await page.getByRole('button', { name: 'Confirmar importação' }).click();
  await expect(page.getByRole('status')).toHaveText('Progresso importado.');
  await page.reload();
  await expect(page.getByRole('region', { name: 'Seu progresso neste navegador' })).toContainText('1/27');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('msh_v4_stable_state')!).cmA_notes_v1['derrame-pleural'])).toBe('Nota anterior');
});

test('todas as rotas de capítulos abrem em tela estreita e as telas principais não transbordam', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 810 });
  for (const slug of catalog.order) {
    expect((await page.goto(`/biblioteca/${slug}`))?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), slug).toBe(true);
  }
  for (const width of [320, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/biblioteca', '/biblioteca/derrame-pleural', '/pratica', '/cientifica']) {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width} ${route}`).toBe(true);
    }
  }
});
