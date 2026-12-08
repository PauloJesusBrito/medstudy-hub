import secondAuthorialSeries from './official-data/residency-original-temas-recorrentes-02.json';
import replacements from './official-data/residency-original-questoes-reformuladas.json';
import firstAuthorialSeries from './official-data/residency-original-temas-recorrentes-01.json';
import raw from './official-data/residency-original-v1.json';
import ceRegular from './official-data/residency-original-resmed-ce-2023-2024.json';
import sesRj from './official-data/residency-original-ses-rj-2025-2026.json';
import uerj from './official-data/residency-original-uerj-2027.json';
import unesc from './official-data/residency-original-unesc-es-2025.json';
import uern from './official-data/residency-original-uern-2023-2026.json';
import palmas from './official-data/residency-original-palmas-2026.json';
import uespi from './official-data/residency-original-uespi.json';
import sesPb from './official-data/residency-original-ses-pb.json';
import abaem from './official-data/residency-original-abaem-2026.json';
import extendedReviews from './official-data/residency-extended-reviews.json';
import type { ResidencyEvidence, ResidencyGrade, ResidencyPrompt } from './residency-training';
type Verified=ResidencyPrompt&{answer:number;explanations:string[];evidence:ResidencyEvidence;reviewedOn?:string};
const content:readonly Verified[]=[...raw,...abaem,...sesPb,...uespi,...palmas,...uern,...unesc,...uerj,...sesRj,...ceRegular,...firstAuthorialSeries,...secondAuthorialSeries,...replacements];
const index=new Map(content.map(q=>[q.id,q]));
type ExtendedReview={checkedOn:string;explanations:string[]};
const reviews:Readonly<Record<string,ExtendedReview>>=extendedReviews;
export const authorialSeriesId='temas-recorrentes-01';
export const secondAuthorialSeriesId='temas-recorrentes-02';
export const authorialSeriesTitles = {
 [authorialSeriesId]:'primeira série autoral',
 [secondAuthorialSeriesId]:'segunda série autoral',
} as const;
const seriesQuestions:ReadonlyMap<string,ReadonlySet<string>>=new Map([
 [authorialSeriesId,new Set(firstAuthorialSeries.map(q=>q.id))],
 [secondAuthorialSeriesId,new Set(secondAuthorialSeries.map(q=>q.id))],
]);
const retiredIds=new Set(['res-enamed-2026-calor-vigilancia-territorio']);
const activeContent=content.filter(q=>!retiredIds.has(q.id));
export const countExtendedResidencyReviews=()=>activeContent.filter(q=>q.reviewedOn || Object.hasOwn(reviews,q.id)).length;
export const residencyTrainingHistoryCatalog=()=>content.map(({id,area,theme})=>({id,area,theme}));
export const publicResidencyTraining = (series?:string):ResidencyPrompt[]=>{
 const ids=series?seriesQuestions.get(series):undefined;
 return activeContent.filter(q=>!ids || ids.has(q.id)).map(({id,area,theme,stem,options,origins})=>({id,area,theme,stem,options,origins}));
};
export function gradeResidencyTraining(ids:readonly string[], choices:readonly (number|null)[]):ResidencyGrade[]|null {
 if(!ids.length||ids.length!==choices.length||new Set(ids).size!==ids.length)return null;
 const out:ResidencyGrade[]=[];
 for(const [pos,id] of ids.entries()){
  const data=index.get(id); const choice=choices[pos];
  if(!data||(choice!==null&&(!Number.isInteger(choice)||choice<0||choice>=data.options.length)))return null;
  const revision=Object.hasOwn(reviews,id)?reviews[id]:undefined;
  const reviewedOn=revision?.checkedOn??data.reviewedOn;
  out.push({id,choice,answer:data.answer,correct:choice===null?null:choice===data.answer,explanations:revision?.explanations??data.explanations,evidence:data.evidence,...(reviewedOn?{reviewedOn}:{})});
 }
 return out;
}
