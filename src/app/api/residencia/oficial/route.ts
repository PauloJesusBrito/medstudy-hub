import { findOfficialSheet } from '@/lib/official-sheets-data';
import { gradeOfficialSheet, type OfficialMark } from '@/lib/official-sheet';

const headers = { 'Cache-Control': 'no-store' };
export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > 3000)
    return Response.json({error:'Folha inválida.'},{status:413,headers});
  const raw = await request.text().catch(()=>'');
  if(raw.length>3000) return Response.json({error:'Folha inválida.'},{status:413,headers});
  let body: unknown;
  try { body=JSON.parse(raw); } catch { body=null; }
  if(!body || typeof body!=='object' || !('id' in body) || typeof body.id!=='string' || body.id.length>60 ||
    !('marks' in body) || !Array.isArray(body.marks))
    return Response.json({error:'Folha inválida.'},{status:400,headers});
  const exam=findOfficialSheet(body.id);
  if(!exam) return Response.json({error:'Caderno não encontrado.'},{status:404,headers});
  if(body.marks.length!==exam.questions||body.marks.some(m=>m!==null && !['A','B','C','D','E'].slice(0,exam.alternatives).includes(m)))
    return Response.json({error:'Confira as alternativas e a quantidade de respostas.'},{status:400,headers});
  return Response.json(gradeOfficialSheet(exam.answers,body.marks as OfficialMark[], 'excluded' in exam && Array.isArray(exam.excluded) ? exam.excluded : []),{headers});
}
