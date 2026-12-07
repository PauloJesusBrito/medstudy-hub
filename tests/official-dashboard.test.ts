import {expect,test} from 'vitest';
import {officialResultFromStorage,summarizeOfficialScores} from '../src/lib/official-dashboard';
const paper={id:'t',title:'Exame',exam:'amp',edition:'2025',questions:100};
test('não usa dados de folhas abertas ou corrompidas',()=>{
 for(const input of [null,'!',JSON.stringify({marks:[]}),JSON.stringify({submitted:{hits:1,wrong:1,blank:1,annulled:1}})])
  expect(officialResultFromStorage(input,paper)).toBeNull();
});
test('compara cadernos com denominadores diferentes sem fazer uma média simples',()=>{
 const one=officialResultFromStorage(JSON.stringify({submitted:{hits:90,wrong:0,blank:6,annulled:4}}),paper)!;
 const two=officialResultFromStorage(JSON.stringify({submitted:{hits:60,wrong:55,blank:2,annulled:3}}),{...paper,questions:120})!;
 expect(one.rate).toBe(94);
 expect(two.rate).toBe(51);
 expect(summarizeOfficialScores([one,two])).toEqual({hits:150,wrong:55,blank:8,annulled:7,valid:213,rate:70});
});
