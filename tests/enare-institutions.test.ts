import {expect,test} from 'vitest';
import {enareInstitutionAnnex,findEnareInstitutions} from '../src/lib/enare-institutions';
test('índice oficial de acesso direto ENARE 2026/27 sem contar instituições como provas',()=>{
 expect(enareInstitutionAnnex).toMatchObject({count:228,states:26,edition:'2026/27'});
 expect(findEnareInstitutions('TO','')).toHaveLength(2);
 expect(findEnareInstitutions('TO','araguaina')).toMatchObject([{city:'Araguaína',uf:'TO'}]);
 expect(findEnareInstitutions('AC','')).toEqual([]);
 expect(findEnareInstitutions('TO','instituição inexistente')).toEqual([]);
});
