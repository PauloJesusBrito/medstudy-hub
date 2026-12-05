import { expect, it } from 'vitest';
import { collections, inventoryCounts } from '@/lib/acervo';
import { specialtyId, studyAreas, studyGroups } from '@/lib/areas';
import { practiceQuestions, specialtiesForArea, topics, topicsForSelection } from '@/lib/content';

it('encaixa cada capítulo em um único percurso, com cinco áreas em cada grupo', () => {
  expect(studyGroups.map(group => group.areas.length)).toEqual([5, 5]);
  for (const topic of topics) {
    const areas = studyAreas.filter(area => area.name === topic.area);
    expect(areas).toHaveLength(1);
    expect(specialtiesForArea(areas[0].id)).toContain(topic.specialty);
    expect(topicsForSelection({ area: areas[0].id, specialty: specialtyId(topic.specialty), chapter: topic.id })).toEqual([topic]);
  }
});

it('usa a interseção de filtros para o treino e deixa o catálogo original fora do banco', () => {
  expect(practiceQuestions({ area: 'pediatria', chapter: 'derrame-pleural' })).toEqual([]);
  expect(practiceQuestions({ area: 'clinica-medica', specialty: 'pneumologia', chapter: 'derrame-pleural' })).toHaveLength(50);
  expect(practiceQuestions()).toHaveLength(topics.reduce((sum, topic) => sum + topic.questions.length, 0));
  expect(collections.filter(collection => collection.area === null).map(collection => collection.specialty)).toEqual(['Questões e provas','Questões e provas']);
});

it('inclui as 26 coleções do Drive, com arquivos únicos e links do provedor', () => {
  expect(collections).toHaveLength(26);
  expect(inventoryCounts).toEqual({ files: 2861, folders: 768, issues: 0 });
  expect(collections.flatMap(group => group.files).every(file => /^https:\/\/(?:drive|docs)\.google\.com\//.test(file.url))).toBe(true);
});


it('entrega o lote de Cardiologia com prática autoral nas quatro dificuldades', () => {
  for (const id of ['hipertensao-arterial-sistemica', 'insuficiencia-cardiaca']) {
    const [chapter] = topicsForSelection({ area: 'clinica-medica', specialty: 'cardiologia', chapter: id });
    expect(chapter.questions).toHaveLength(50);
    expect(new Set(chapter.questions.map(question => question.stem)).size).toBe(50);
    expect(new Set(chapter.questions.map(question => question.difficulty))).toEqual(new Set(['Fácil', 'Médio', 'Difícil', 'Avançado']));
    expect(chapter.questions.every(question => question.editorial?.why.length === 4)).toBe(true);
    expect(chapter.provenance.reviewStatus).toBe('independent-review-pending');
  }
});

it('oferece pelo menos um capítulo teórico em toda especialidade do acervo de estudo', () => {
  for (const collection of collections) {
    if (collection.area === null) continue;
    const chapters = topicsForSelection({ area: collection.area, specialty: specialtyId(collection.specialty) });
    expect(chapters.some(chapter => chapter.sections.length > 0), collection.title).toBe(true);
  }
});

it('acompanha consulta ao acervo e revisão independente como dimensões distintas', async () => {
  const { MSHCore } = await import('@/generated/study-core');
  const records = [
    { provenance: { acervoConsultado: true, reviewStatus: 'independent-review-pending' } },
    { provenance: { reviewStatus: 'independently-reviewed' } },
    { provenance: { acervoConsultado: false } },
  ];
  expect(MSHCore.editorialCounts(records)).toEqual({ total: 3, consulted: 1, withoutConsultation: 2, pending: 1, reviewed: 1 });
  expect(MSHCore.editorialCounts([])).toEqual({ total: 0, consulted: 0, withoutConsultation: 0, pending: 0, reviewed: 0 });
});

it('a conferência do Drive cobre exatamente o inventário publicado', async () => {
  const { createHash } = await import('node:crypto');
  const { inventoryAudit, studyCollections, practiceCollections } = await import('@/lib/acervo');
  const key = collections.flatMap(group => group.files.map(file => `${group.id}/${file.id}`)).sort().join('\n');
  expect(createHash('sha256').update(key).digest('hex')).toBe(inventoryAudit.manifestSha256);
  expect(inventoryAudit).toMatchObject({ complete: true, collections: 26, folders: 768, files: 2861, missing: 0, obsolete: 0, inaccessible: 0 });
  expect(studyCollections.flatMap(group => group.files)).toHaveLength(2321);
  expect(practiceCollections.flatMap(group => group.files)).toHaveLength(540);
});
