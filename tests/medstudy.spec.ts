import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const catalog: { order: string[] } = JSON.parse(
  readFileSync(new URL('../legacy/src/content/catalog.json', import.meta.url), 'utf8'),
);

test('fluxo do estudante com correção pela API e progresso acessível nas duas edições', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explorar áreas de estudo' }).click();
  await expect(page.getByRole('region', { name: 'Grandes áreas', exact: true }).getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('region', { name: 'Áreas complementares' }).getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('link', { name: 'Derrame pleural', exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Clínica Médica', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Ortopedia e Traumatologia', exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Pneumologia', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Hipertensão arterial sistêmica', exact: true })).toHaveCount(0);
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
  await page.getByRole('link', { name: 'Painel', exact: true }).click();
  await page.getByRole('link', { name: 'Abrir caderno anterior' }).click();
  await expect(page).toHaveURL(/\/caderno(?:\.html)?$/);
  await expect(page.getByRole('heading', { name: 'Central de estudos' })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('msh_v4_stable_state')!).msh_attempts_3))
    .toHaveLength(1);
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Seu progresso neste navegador' })).toContainText(`1/${catalog.order.length}`);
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
  await expect(page.getByRole('region', { name: 'Seu progresso neste navegador' })).toContainText(`0/${catalog.order.length}`);
  await input.setInputFiles(upload);
  await page.getByRole('button', { name: 'Confirmar importação' }).click();
  await expect(page.getByRole('status')).toHaveText('Progresso importado.');
  await page.reload();
  await expect(page.getByRole('region', { name: 'Seu progresso neste navegador' })).toContainText(`1/${catalog.order.length}`);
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

test('consulta acervo por coleção e mantém filtros do banco independentes da biblioteca', async ({ page }) => {
  await page.goto('/cientifica/acervo');
  await expect(page.getByText(/24 coleções · 2\.321 arquivos/)).toBeVisible();
  await page.getByRole('searchbox', { name: 'Título ou subpasta' }).fill('Derrame pleural');
  await page.getByRole('button', { name: 'Buscar materiais' }).click();
  await expect(page.getByRole('status')).toContainText('materiais encontrados');
  await expect(page.getByText('Consulta registrada em Derrame pleural').first()).toBeVisible();
  await page.getByRole('link', { name: 'Banco de Questões', exact: true }).click();
  await page.getByLabel('Grande área').selectOption('clinica-medica');
  await page.getByLabel('Especialidade', { exact: true }).selectOption('pneumologia');
  await expect(page.getByLabel('Capítulo', { exact: true }).locator('option', { hasText: 'Bronquiolite viral aguda' })).toHaveCount(0);
  await page.getByLabel('Capítulo', { exact: true }).selectOption('derrame-pleural');
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page.getByRole('status')).toHaveText('50 questões disponíveis');
});
