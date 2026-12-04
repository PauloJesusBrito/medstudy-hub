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
  expect(practiceQuestions()).toHaveLength(227);
  expect(collections.filter(collection => collection.area === null).map(collection => collection.specialty)).toEqual(['Questões e provas','Questões e provas']);
});

it('inclui as 26 coleções do Drive, com arquivos únicos e links do provedor', () => {
  expect(collections).toHaveLength(26);
  expect(inventoryCounts).toEqual({ files: 2861, folders: 768, issues: 0 });
  expect(collections.flatMap(group => group.files).every(file => /^https:\/\/(?:drive|docs)\.google\.com\//.test(file.url))).toBe(true);
});
