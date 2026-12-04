import { gradeAnswer } from '@/lib/content';

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || !('id' in body) || !('choice' in body) ||
      typeof body.id !== 'string' || body.id.length > 120 || typeof body.choice !== 'number' ||
      !Number.isInteger(body.choice) || body.choice < 0 || body.choice > 3) {
    return Response.json({ error: 'Selecione uma alternativa válida.' }, { status: 400 });
  }
  const result = gradeAnswer(body.id, body.choice);
  if (!result) return Response.json({ error: 'Questão não encontrada.' }, { status: 404 });
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
