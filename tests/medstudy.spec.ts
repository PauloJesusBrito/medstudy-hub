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
  await page.getByRole('link', { name: 'Abrir caderno completo' }).click();
  await expect(page).toHaveURL(/\/caderno(?:\.html)?$/);
  await expect(page.getByRole('heading', { name: 'O seu caderno de medicina.' })).toBeVisible();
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

const chapterGroupSize = 25;
for (let start = 0; start < catalog.order.length; start += chapterGroupSize) {
  const group = catalog.order.slice(start, start + chapterGroupSize);
  test(`capítulos ${start + 1} a ${start + group.length} abrem em tela estreita sem transbordar`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 810 });
    for (const slug of group) {
      expect((await page.goto(`/biblioteca/${slug}`))?.status(), slug).toBe(200);
      await expect(page.getByRole('heading', { level: 1 }), slug).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), slug).toBe(true);
    }
  });
}

test('telas principais não transbordam em larguras de celular, tablet e desktop', async ({ page }) => {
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
  await expect(page.getByText(/26 coleções · 2\.861 arquivos/)).toBeVisible();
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

test('lote de teoria mostra os quatro casos e mantém a revisão clínica pendente', async ({ page }) => {
  const cases = [
    ['sepse-e-choque-septico', 'Antibiótico na sepse sem choque'],
    ['fraturas-e-avaliacao-inicial-do-trauma-de-extremidades', 'Radiografia normal após queda'],
    ['transtorno-depressivo-maior', 'Sinais de bipolaridade antes de prescrever'],
    ['ecg-na-dor-toracica-e-sindrome-coronariana-aguda', 'Primeiro ECG sem sinais conclusivos'],
  ];
  for (const [slug, title] of cases) {
    await page.goto(`/biblioteca/${slug}`);
    const vignette = page.locator('#casos article').filter({ hasText: title });
    await expect(vignette).toBeVisible();
    await expect(vignette.getByRole('radio')).toHaveCount(4);
    await page.getByRole('link', { name: 'Consultar revisão científica' }).click();
    await expect(page.getByText(/Revisão clínica independente pendente/).first()).toBeVisible();
  }
});

test('o arquivo portátil abre e exibe a teoria nova sem conexão', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('button', { name: 'Explorar áreas de estudo' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Urgência e Emergência', exact: true }) })
    .getByRole('button', { name: 'Ver especialidades' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Emergências infecciosas', exact: true }) })
    .getByRole('button', { name: 'Ver capítulos e materiais' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Sepse e choque séptico', exact: true }) })
    .getByRole('button', { name: 'Estudar teoria' }).click();
  await expect(page.getByText(/SSC 2026: em choque séptico possível/)).toBeVisible();
  await expect(page.getByText('Antibiótico na sepse sem choque', { exact: true })).toBeVisible();
});

test('lote 2: capítulos, fontes e casos guiados aparecem no navegador', async ({ page }) => {
  const topics = [
    ['avaliacao-do-transtorno-bipolar', 'Quatro dias de ativação na história', 0, 'NICE CG185'],
    ['monitorizacao-hemodinamica-e-vasopressores', 'PAM corrigida, perfusão ainda inadequada', 2, 'ESICM 2025'],
    ['parada-cardiorrespiratoria-e-acls-adulto', 'AESP durante a avaliação do ritmo', 1, 'AHA 2025'],
    ['avc-isquemico-agudo', 'TC inicial normal com afasia incapacitante', 1, 'AHA/ASA 2026'],
  ] as const;
  await page.setViewportSize({ width: 390, height: 810 });
  for (const [slug, title, answer, source] of topics) {
    expect((await page.goto(`/biblioteca/${slug}`))?.status()).toBe(200);
    const example = page.locator('#casos article').filter({ hasText: title });
    await expect(example.getByRole('radio')).toHaveCount(4);
    await example.getByRole('radio').nth(answer).check();
    await example.getByRole('button', { name: 'Analisar decisão' }).click();
    await expect(example.getByRole('status')).toContainText('Decisão adequada');
    await page.getByRole('link', { name: 'Consultar revisão científica' }).click();
    await expect(page.getByRole('heading', { name: 'Fontes de confronto editorial' })).toBeVisible();
    await expect(page.getByRole('link', { name: new RegExp(source) }).first()).toBeVisible();
  }
});

test('lote 2: a edição portátil mostra os novos casos sem acesso à rede', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('button', { name: 'Explorar áreas de estudo' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Psiquiatria', exact: true }) })
    .getByRole('button', { name: 'Ver especialidades' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Psiquiatria geral', exact: true }) })
    .getByRole('button', { name: 'Ver capítulos e materiais' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Avaliação do transtorno bipolar', exact: true }) })
    .getByRole('button', { name: 'Estudar teoria' }).click();
  await expect(page.getByText('Quatro dias de ativação na história', { exact: true })).toBeVisible();
});

test('lote 3: casos guiados e fontes de Pediatria e Obstetrícia em tela estreita', async ({ page }) => {
  const topics = [
    ['febre-na-crianca', 'Febre em lactente de 19 dias', 2, 'AAP 2021'],
    ['convulsao-febril', 'Crise breve que se repete no mesmo dia', 1, 'Royal Children'],
    ['sindromes-hipertensivas-da-gestacao', 'Proteinúria ausente, quadro grave', 1, 'Ministério da Saúde'],
    ['hemorragia-pos-parto', 'Resposta precoce antes de 500 mL', 1, 'OMS/FIGO/ICM 2025'],
  ] as const;
  await page.setViewportSize({ width: 390, height: 810 });
  for (const [slug, title, answer, source] of topics) {
    expect((await page.goto(`/biblioteca/${slug}`))?.status()).toBe(200);
    const example = page.locator('#casos article').filter({ hasText: title });
    await expect(example.getByRole('radio')).toHaveCount(4);
    await example.getByRole('radio').nth(answer).check();
    await example.getByRole('button', { name: 'Analisar decisão' }).click();
    await expect(example.getByRole('status')).toContainText('Decisão adequada');
    await page.getByRole('link', { name: 'Consultar revisão científica' }).click();
    await expect(page.getByRole('heading', { name: 'Trechos consultados do acervo' })).toBeVisible();
    await expect(page.getByRole('link', { name: new RegExp(source) }).first()).toBeVisible();
  }
});

test('lote 3: febre na criança fica disponível sem conexão', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('button', { name: 'Explorar áreas de estudo' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Pediatria', exact: true }) })
    .getByRole('button', { name: 'Ver especialidades' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Pediatria geral', exact: true }) })
    .getByRole('button', { name: 'Ver capítulos e materiais' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Febre na criança', exact: true }) })
    .getByRole('button', { name: 'Estudar teoria' }).click();
  await expect(page.getByText('Febre em lactente de 19 dias', { exact: true })).toBeVisible();
});

test('o ciclo editorial abre todos os casos novos e registra as fontes oficiais', async ({ page }) => {
  const cases = [
    ['diabetes-mellitus', 'Jejum e HbA1c discordantes', 2],
    ['doencas-da-hipofise-e-da-tireoide', 'TSH normal em doença hipofisária', 1],
    ['doencas-tubulointersticiais-e-glomerulares', 'Creatinina em rápida ascensão e hemoptise', 2],
    ['sindrome-metabolica-e-dislipidemias', 'LDL elevado com escore baixo em adulto jovem', 1],
    ['cirrose-e-complicacoes', 'Confusão e ascite sem febre', 0],
    ['hiv-e-criptococose', 'Cefaleia e visão turva durante a indução', 0],
    ['tuberculose', 'Contato sintomático com teste de infecção positivo', 1],
    ['dengue-zika-chikungunya-e-febre-amarela', 'Dor abdominal após a febre baixar', 1],
    ['infeccao-do-trato-urinario-e-nefrolitiase', 'Febre com cálculo obstrutivo', 2],
    ['doencas-do-pericardio-miocardites-e-endocardites', 'Prótese valvar e ecocardiograma inicial negativo', 1],
    ['trombose-venosa-profunda-e-tromboembolismo-pulmonar', 'D-dímero positivo não fecha TEP', 2],
    ['doencas-eritematodescamativas', 'Placa anular após corticoide tópico', 0],
    ['sus-atencao-primaria-e-coordenacao-do-cuidado', 'Seguimento após alta especializada', 1],
  ] as const;
  for (const [slug, title, answer] of cases) {
    expect((await page.goto(`/biblioteca/${slug}`))?.status()).toBe(200);
    const item = page.locator('#casos article').filter({ hasText: title });
    await expect(item.getByRole('radio')).toHaveCount(4);
    await item.getByRole('radio').nth(answer).check();
    await item.getByRole('button', { name: 'Analisar decisão' }).click();
    await expect(item.getByRole('status')).toContainText('Decisão adequada');
    await page.getByRole('link', { name: 'Consultar revisão científica' }).click();
    await expect(page.getByRole('heading', { name: 'Fontes de confronto editorial' })).toBeVisible();
  }
});

test('o pacote portátil final abre o novo caso de cirrose sem conexão', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('button', { name: 'Explorar áreas de estudo' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Clínica Médica', exact: true }) })
    .getByRole('button', { name: 'Ver especialidades' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Gastroenterologia', exact: true }) })
    .getByRole('button', { name: 'Ver capítulos e materiais' }).click();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: /^Cirrose/ }) })
    .getByRole('button', { name: 'Estudar teoria' }).click();
  await expect(page.getByText('Confusão e ascite sem febre', { exact: true })).toBeVisible();
});

test('todo o acervo inclui as provas e permite filtrar e paginar por tipo', async ({ page }) => {
  await page.goto('/cientifica/acervo');
  await expect(page.getByRole('link', { name: 'Todo o acervo (2.861)' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'Banco de questões estratégiamed COMPLETO' })).toBeVisible();
  await page.getByRole('link', { name: 'Listar arquivos' }).click();
  await expect(page.getByRole('status')).toHaveText('2861 materiais encontrados');
  await page.getByRole('link', { name: 'Próxima página' }).click();
  await expect(page.getByText('Página 2 de 72')).toBeVisible();
  await page.getByRole('link', { name: 'Materiais de estudo (2.321)' }).click();
  await expect(page.getByText(/24 coleções · 2\.321 arquivos/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Banco de questões estratégiamed COMPLETO' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Provas e questões (540)' }).click();
  await expect(page.getByRole('heading', { name: 'Provas e questões do Drive' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Banco de questões estratégiamed COMPLETO' })).toBeVisible();
});

test('o catálogo offline lista o acervo inteiro, inclusive as provas', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('link', { name: 'Central científica', exact: true }).click();
  await page.getByRole('button', { name: 'Consultar acervo do Drive' }).click();
  await expect(page.getByRole('button', { name: 'Todo o acervo (2.861)' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Banco de questões estratégiamed COMPLETO' })).toBeVisible();
  await page.getByRole('button', { name: 'Provas e questões (540)' }).click();
  await expect(page.getByRole('heading', { name: 'Provas e questões do Drive' })).toBeVisible();
  await page.getByRole('button', { name: 'Todo o acervo (2.861)' }).click();
  await expect(page.getByText(/26 coleções · 2\.861 arquivos/)).toBeVisible();
});

test('treino reformulado entrega quatro justificativas após responder', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 810 });
  await page.goto('/pratica');
  await page.getByRole('link', { name: /Treinar os \d+ casos reformulados/ }).click();
  await expect(page.getByLabel('Formato')).toHaveValue('casos');
  await page.goto('/pratica?tema=sepse-e-choque-septico&formato=casos');
  await expect(page.getByRole('status')).toHaveText('3 questões disponíveis');
  await page.getByRole('button', { name: 'Iniciar treino' }).click();
  await expect(page.getByText(/Uma mulher de 66 anos/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Análise das alternativas' })).toHaveCount(0);
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(page.getByRole('heading', { name: 'Resposta incorreta' })).toBeVisible();
  await expect(page.locator('.feedback')).toContainText('Gabarito: B');
  await expect(page.locator('.option-review li')).toHaveCount(4);
  await expect(page.locator('.option-review li').first()).toContainText('Febre persistente acompanhada de calafrios');
  await expect(page.locator('.option-review li').first()).toContainText('Incorreta · sua resposta');
  await expect(page.locator('.option-review li').nth(1)).toContainText('alteração neurológica');
  await expect(page.getByRole('link', { name: /Sepsis-3/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('versão offline filtra casos reformulados e corrige cada alternativa', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  await page.getByRole('link', { name: 'Banco de Questões', exact: true }).click();
  await page.getByLabel('Revisão científica').selectOption('vignette');
  const revised = catalog.order.flatMap(slug => {
    const topic: { questions: { editorial?: { format?: string } }[] } = JSON.parse(
      readFileSync(new URL(`../legacy/src/content/topics/${slug}.json`, import.meta.url), 'utf8'),
    );
    return topic.questions.filter(q => q.editorial?.format === 'clinical-vignette');
  }).length;
  await expect(page.locator('#bCount')).toContainText(`${revised} questões`);
  await page.getByRole('button', { name: 'Iniciar sessão' }).click();
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Corrigir', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Análise científica das alternativas' })).toBeVisible();
  await expect(page.locator('#result3 p').filter({ hasText: /./ })).toHaveCount(7);
});
