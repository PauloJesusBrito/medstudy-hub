import { describe, expect, it } from 'vitest';
import {exams,examsFor,residencyPool,specialties} from '../src/lib/residency';
import {residencyArchive} from '../src/lib/residency-archive';
import {practiceQuestions} from '../src/lib/content';
describe('Residência Médica',()=>{
  it('filtra estado e banca sem confundir processo regional e nacional',()=>{
    expect(examsFor('TO','','').map(e=>e.id)).toEqual(['palmas','unitins','prmmt']);
    expect(examsFor('','unificado','AREMG').map(e=>e.id)).toEqual(['psu-mg','psu-go']);
  });
  it('mantém as questões de Palmas equilibradas e não traz gabaritos',()=>{
    const selected=residencyPool(practiceQuestions(),'palmas');
    expect(selected.length).toBeGreaterThanOrEqual(50);
    expect(new Set(selected.map(q=>q.id)).size).toBe(selected.length);
    expect(specialties.map(a=>selected.filter(q=>q.area===a).length)).toEqual(specialties.map(()=>selected.length/5));
    expect(selected.every(q=>q.options.length===4 && !('answer' in q) && !('editorial' in q))).toBe(true);
  });
  it('liga os documentos a seleções e preserva as cinco edições verificadas para ENARE e FMUSP',()=>{
    expect(residencyArchive.every(row=>exams.some(e=>e.id===row.exam)&&row.link.startsWith('https://'))).toBe(true);
    for(const id of ['enare','fmusp']) expect(new Set(residencyArchive.filter(r=>r.exam===id).map(r=>r.year)).size).toBe(5);
  });
});
