import { describe, expect, it } from 'vitest';
import { POST } from '@/app/api/respostas/route';
import { gradeAnswer, identity, practiceQuestions, topics } from '@/lib/content';
import { MSHCore } from '@/generated/study-core';

const id = 'derrame-pleural:q023';

describe('Questões e correção', () => {
  it('fornece apenas os campos do enunciado ao treino', () => {
    const questions = practiceQuestions('derrame-pleural');
    expect(questions).toHaveLength(50);
    expect(Object.keys(questions.find(question => question.id === id)!).sort()).toEqual(
      ['difficulty', 'id', 'options', 'stem', 'topic']);
  });

  it('calcula o resultado no servidor e retorna as quatro justificativas', async () => {
    const response = await POST(new Request('http://localhost/api/respostas', {
      method: 'POST', body: JSON.stringify({ id, choice: 1, correct: true }),
    }));
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toMatchObject({
      correct: false, answer: 0, editorial: { why: expect.arrayContaining([expect.any(String)]) },
    });
    expect(gradeAnswer(id, 0)?.editorial?.why).toHaveLength(4);
  });

  it.each([null, {}, { id, choice: -1 }, { id, choice: 4 }, { id, choice: 0.5 }, { id, choice: '0' }])('rejeita dados inválidos: %j', async (body) => {
    const response = await POST(new Request('http://localhost/api/respostas', { method: 'POST', body: JSON.stringify(body) }));
    expect(response.status).toBe(400);
  });

  it('distingue JSON malformado de questão inexistente', async () => {
    for (const [body, expected] of [['{', 400], [JSON.stringify({ id: 'desconhecida', choice: 0 }), 404]] as const) {
      const response = await POST(new Request('http://localhost/api/respostas', { method: 'POST', body }));
      expect(response.status).toBe(expected);
    }
  });
});

describe('Compatibilidade do progresso', () => {
  it('preserva notas e salva tentativa e resposta com uma única gravação', () => {
    const data = new Map<string, string>();
    let writes = 0;
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { writes++; data.set(k, v); } };
    const repo = MSHCore.createStorage(storage, identity);
    const index = identity.findIndex(topic => topic.id === 'derrame-pleural');
    repo.set('cmA_notes_v1', { [index]: 'Rever os critérios' });
    writes = 0;
    repo.recordAttempt({ key: `${index}_22`, choice: 0, correct: true, date: '2026-12-04T12:00:00.000Z', mode: 'study', seconds: 6 });
    expect(writes).toBe(1);
    const exported = MSHCore.createStorage(storage, identity).exportBackup();
    expect(exported.state.cmA_quiz_v2[id]).toEqual({ choice: 0, correct: true });
    expect(exported.state.msh_attempts_3[0].key).toBe(id);
    expect(exported.state.cmA_notes_v1['derrame-pleural']).toBe('Rever os critérios');
  });
});

describe('Padrão de casos reformulados', () => {
  it('marcador novo permite filtrar, sem revelar correção antes da resposta', () => {
    const questions = practiceQuestions();
    expect(questions).toHaveLength(topics.reduce((total, topic) => total + topic.questions.length, 0));
    const cases = questions.filter(question => question.format === 'clinical-vignette');
    expect(cases.length).toBeGreaterThanOrEqual(15);
    expect(new Set(cases.map(question => question.topic)).size).toBeGreaterThanOrEqual(5);
    for (const question of cases) {
      expect(question.stem).toContain('\n\n');
      expect(question).not.toHaveProperty('answer');
      expect(question).not.toHaveProperty('editorial');
      const grade = gradeAnswer(question.id, 0)!;
      expect(grade.editorial?.why).toHaveLength(4);
      expect(new Set(grade.editorial!.why).size).toBe(4);
      expect(grade.editorial?.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

it('entrega quatro justificativas distintas para cada questão do banco', () => {
  const questions = practiceQuestions();
  expect(questions.length).toBeGreaterThanOrEqual(391);
  for (const question of questions) {
    const result = gradeAnswer(question.id, 0);
    const reasons = result?.editorial?.why ?? [];
    expect(reasons, question.id).toHaveLength(question.options.length);
    expect(new Set(reasons.map(reason => reason.trim().toLowerCase())).size, question.id).toBe(4);
    for (const reason of reasons) expect(reason.trim().split(/\s+/).length, question.id).toBeGreaterThanOrEqual(4);
  }
});
