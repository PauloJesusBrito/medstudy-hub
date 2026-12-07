import { describe, expect, test } from 'vitest';
import inventory from '../legacy/src/content/drive-inventory.json';
import catalog from '../legacy/src/content/catalog.json';
import snapshot from '../src/lib/acervo-reconciliacao.json';

describe('reconciliação do acervo', () => {
  test('classifica uma vez cada grupo de estudo e preserva todos os destinos', () => {
    const titleGroup = (collection: string, group: string) => JSON.stringify([collection, group]);
    const expected = new Set(inventory.collections
      .filter(c => !/^(banco|cadernos de quest)/i.test(c.title))
      .flatMap(c => c.files.map(f => titleGroup(c.title, f.path[0] || '(raiz da coleção)'))));
    const keys = snapshot.groups.map(row => titleGroup(row.collection, row.group));
    expect(keys.length).toBe(expected.size);
    expect(new Set(keys)).toEqual(expected);
    const valid = new Set(catalog.order);
    for (const row of snapshot.groups) {
      expect(['leitura', 'espelho', 'excluido', 'sem-texto', 'sem-acesso']).toContain(row.status);
      expect(row.reading > 0).toBe(row.status === 'leitura');
      expect(row.chapters.every(chapter => valid.has(chapter.id))).toBe(true);
      if (row.status !== 'espelho') expect(row.chapters.length > 0 || Boolean(row.note)).toBe(true);
    }
  });
});
