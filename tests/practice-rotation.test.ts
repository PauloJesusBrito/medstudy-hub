import { describe, expect, test } from 'vitest';
import { MSHCore } from '../src/generated/study-core';

const ids = (n: number) => Array.from({length: n}, (_,i)=>({id:`q-${i}`}));
const fixed = () => 0.21;

describe('rotação do banco geral',()=>{
  test('percorre todos os IDs antes de repetir, inclusive ao cruzar um ciclo',()=>{
    const pool=ids(17);
    let state: Parameters<typeof MSHCore.drawQuestionRotation>[2];
    const sequence: string[]=[];
    for(let i=0;i<6;i++){
      const result=MSHCore.drawQuestionRotation(pool, 6, state, fixed);
      const block=result.items.map(x=>x.id);
      expect(new Set(block).size).toBe(6);
      sequence.push(...block);
      state=result.next;
    }
    expect(new Set(sequence.slice(0,17)).size).toBe(17);
    expect(new Set(sequence.slice(17,34)).size).toBe(17);
  });

  test('evita o bloco imediatamente anterior na virada quando o recorte permite',()=>{
    const pool=ids(10);
    let state: Parameters<typeof MSHCore.drawQuestionRotation>[2];
    let prior: string[]=[];
    for(let i=0;i<10;i++){
      const result=MSHCore.drawQuestionRotation(pool, 4, state, fixed);
      const block=result.items.map(x=>x.id);
      expect(block.filter(id=>prior.includes(id))).toEqual([]);
      prior=block;
      state=result.next;
    }
  });

  test('limita bloco ao recorte e não usa IDs removidos ou duplicados',()=>{
    const pool=[{id:'a'},{id:'b'},{id:'a'}];
    const result=MSHCore.drawQuestionRotation(pool, 50, {seen:['fora','a'],recent:['fora','a']},fixed);
    expect(result.items.map(x=>x.id)).toEqual(['b','a']);
    expect(MSHCore.drawQuestionRotation([], 10, undefined, fixed).items).toEqual([]);
  });

  test('grava uma fila por recorte sem modificar tentativas',()=>{
    const data=new Map([['msh_v4_stable_state','histórico intacto']]);
    const storage={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>{data.set(key,value)}};
    const pool=ids(26);
    const first=MSHCore.drawGeneralPractice(pool,10,'filtro-a',storage,fixed).map(x=>x.id);
    const other=MSHCore.drawGeneralPractice(pool,10,'filtro-b',storage,fixed).map(x=>x.id);
    const second=MSHCore.drawGeneralPractice(pool,10,'filtro-a',storage,fixed).map(x=>x.id);
    expect(first).toEqual(other);
    expect(second.filter(id=>first.includes(id))).toEqual([]);
    expect(data.get('msh_v4_stable_state')).toBe('histórico intacto');
  });
});
