import annex from './official-data/enare-2026-27-r1-participants.json';
import {normalize} from './areas';

type Institution={uf:string;city:string;institution:string};
const all:Institution[]=Object.entries(annex.states).flatMap(([uf,rows])=>rows.map(([city,institution])=>({uf,city,institution})));
export const enareInstitutionAnnex={source:annex.source,edition:annex.edition,updated:annex.checkedThrough,count:all.length,states:Object.keys(annex.states).length};
export function findEnareInstitutions(uf:string,term:string) {
 const query=normalize(term.trim()).split(/\s+/).filter(Boolean);
 return all.filter(i=>(!uf||uf===i.uf)&&query.every(t=>normalize(i.city+' '+i.institution).includes(t)));
}
