import unitinsComplete from './official-data/unitins-2026-caderno-completo.json';
import sesGo2027 from './official-data/sesgo-2027-tipo-a-completo.json';
import fmusp2027OtherAreas from './official-data/fmusp-2027-ad1-quatro-blocos.json';
import fmuspSurgery from './official-data/fmusp-2022-2026-cirurgia.json';
import hcfmrpSamples from './official-data/hcfmrp-2026-2027-amostras-iniciais.json';
import unicampSamples from './official-data/unicamp-2023-2027-amostras-manha.json';
import hcpaSamples from './official-data/hcpa-2022-2027-analise-inicial.json';
import hmtjSamples from './official-data/hmtj-2024-2025-analise-cirurgia.json';
import ceSamples from './official-data/resmed-ce-2024-2-classificacao.json';
import enamedComplete from './official-data/enamed-2025-2026-classificacao-completa.json';
import dfSamples from './official-data/ses-df-2024-analise-inicial.json';
import sesgoSamples from './official-data/sesgo-2022-2026-amostras-iniciais.json';
import susspSamples from './official-data/sussp-2022-2026-amostras-clinica-medica.json';
import suspeSamples from './official-data/suspe-2022-2026-amostras-clinica-medica.json';
import uepaSamples from './official-data/uepa-2022-2026-amostras-questoes-iniciais.json';
import enareClinica from './official-data/enare-2024-tipo2-amostra-clinica.json';
import enareAocp from './official-data/enare-aocp-2022-2023-cadernos-completos.json';
import enareCirurgia from './official-data/enare-2024-tipo2-amostra-cirurgia.json';
import enareFgvFinalBlocks from './official-data/enare-2024-tipo2-ped-go-preventiva.json';
import ampSamples from './official-data/amp-2025-2026-amostras-cirurgia.json';
import uepaSupplemental from './official-data/uepa-supl-2026-classificacao.json';
import abaem from './official-data/abaem-ba-2026-classificacao.json';
import sesPb from './official-data/ses-pb-2022-2025-classificacao.json';
import uespi from './official-data/uespi-2022-2026-classificacao.json';
import palmas from './official-data/palmas-2023-2026-classificacao.json';
import rn from './official-data/rn-uern-lmecc-2021-2026-abertura.json';
import unesc from './official-data/unesc-es-2022-2026-cirurgia.json';
import uerj from './official-data/uerj-2023-2027-cirurgia.json';
import sesRj from './official-data/ses-rj-2022-2026-cirurgia.json';
import ceRegular from './official-data/resmed-ce-regular-2022-2024-cirurgia.json';
import unimedJp from './official-data/unimed-jp-2027-classificacao.json';
type Sample={exam:string;year:number;area?:string;label:string;scope:string;source:string;groups:readonly [string, readonly number[]][]};
export const residencySamples:readonly Sample[]=[{
 exam:'palmas',year:2026,area:'Clínica Médica',label:'Palmas 2026 · Clínica Médica',
 scope:'Bloco integral de Clínica Médica: 20 de 20, posições 1–20. Classificação pelo assunto principal de cada item.',
 source:'https://esp.palmas.to.gov.br/media/public/files/2026/11/caderno-de-prova-compressed-1-62fa0fd7.pdf',
 groups:[
  ['Infecções e uso de antimicrobianos',[2,4,6,7,8,16,19]],['Neurologia e saúde mental',[3,12,13,20]],['Endocrinologia e metabolismo',[1,5,9]],['Doenças respiratórias crônicas',[15,18]],['Cardiologia',[17]],['Nefrologia',[14]],['Reumatologia',[11]],['Imunização',[10]],
 ],
},...[...enareAocp,enareClinica,enareCirurgia,...enareFgvFinalBlocks,...ampSamples,...uepaSamples,...uepaSupplemental,...suspeSamples,...susspSamples,...sesgoSamples,...sesGo2027,...dfSamples,...enamedComplete,...ceSamples,...hmtjSamples,...hcpaSamples,...unicampSamples,...hcfmrpSamples,...fmuspSurgery,...fmusp2027OtherAreas,...unitinsComplete,...abaem,...sesPb,...uespi,...palmas,...rn,...unesc,...uerj,...sesRj,...ceRegular,...unimedJp].map(s=>({...s,groups:s.groups.filter(g=>(g[1] as number[]).length) as [string, number[]][] }))];

export const historicalNotes:Record<string,string> = {
 enare:'Cinco edições de acesso direto com 100 posições por caderno: AOCP (2022 e 2023), FGV (2024) e Enamed/Inep (2025 e 2026). As três matrizes ficam em análises separadas; a AOCP está em consulta, sem correção automática.',
 'resmed-ce-regular':'Os cinco blocos de Cirurgia têm 20 questões (posições 1–20). O comparativo não indica a frequência nas outras áreas nem nas edições suplementares.',
 'resmed-ce':'As frequências descrevem apenas o caderno suplementar 2024.2. O exame regular e a seleção multiprofissional são processos distintos.',
 'ses-rj':'As posições 13–24 são o bloco de Cirurgia dos três cadernos analisados. O comparativo usa somente Fundatec 2025 e 2026; 2022, CEPUERJ, fica separado. Não inclui itens de outras áreas ou de pré-requisito.',
 uerj:'A prova de 2027 mudou a ordem das áreas. Cirurgia aparece nas posições 41–60 em 2027 e 21–40 nos ingressos de 2023 a 2026. Estes blocos integram a prova de acesso direto, não o caderno de pré-requisito em Cirurgia.',
 'unesc-es':'Os dez itens de Cirurgia Geral foram classificados em cada edição. A comparação não descreve as outras disciplinas nem outras seleções capixabas.',
 uern:'São cinco questões de abertura de cada caderno confirmado, todas de Clínica Médica. Não representam a prova inteira e 2021 é uma edição histórica.',
 lmecc:'O recorte é das cinco primeiras questões da prova da Liga. O caderno e o recorte não integram a seleção da UERN.',
 palmas:'Em 2026, a ESP aplicou 100 questões, contra 60 em 2023 e 2025. As análises de 2023 e 2025 são recortes de abertura. Use o edital vigente para planejar a próxima prova.',
 'ses-go':'A frequência histórica compara somente as dez questões de abertura de cinco cadernos. A classificação completa do Tipo A de 2027 é mostrada à parte. A edição 2022 fica como histórica; o PSU-GO da AGRM é outra seleção.',
 'sus-sp':'As quatro provas Quadrix (2022–2025) têm o bloco completo de Clínica Médica classificado. Vunesp (2026) aparece separadamente, com cinco itens; não somamos as duas bancas.',
 'sus-pe':'O gabarito oficial identifica em todas as cinco edições as cinco grandes áreas, com 20 questões por bloco. Classificamos os 100 itens de Clínica Médica ao longo das cinco edições, não as 500 questões totais.',
 uepa:'As cinco edições analisadas são do Grupo A de acesso direto, não dos grupos de pré-requisito ou dos certames suplementares. As questões anuladas podem contar como tema que apareceu, mas não afetam a nota da folha.',
 amp:'A prova geral não é a prova de pré-requisito. A análise abaixo usa apenas os blocos de Cirurgia das provas gerais de 2025 e 2026, com 20 questões de cada ano.',
 fmusp:'A análise usa um caderno de acesso direto por edição de ingresso (2023–2027). O AD1 de ingresso 2027 tem as cinco áreas classificadas; nas outras edições, somente Cirurgia. A posição de Cirurgia muda entre os cadernos.',
};

export function compareSesPbSurgery() {
 return compareSamples('ses-pb',s=>sesPb.some(b=>b.exam===s.exam && b.year===s.year && b.area==='Cirurgia' && b.label===s.label));
}
export function compareFmuspSurgery() { return compareSamples('fmusp',s=>fmuspSurgery.some(b=>b.year===s.year && b.label===s.label)); }
export function compareHmtjSurgery() { return compareSamples('hmtj'); }
export function compareHcpaOpening() { return compareSamples('hcpa', s=>s.year>=2023); }
export function compareUnicampShortOpening() { return compareSamples('unicamp',s=>s.year>=2024); }
export function compareResmedCeRegularSurgery() { return compareSamples('resmed-ce-regular'); }
export function compareSesRjSurgery() { return compareSamples('ses-rj',s=>s.year===2025||s.year===2026); }
export function compareUerjSurgery() { return compareSamples('uerj'); }
export function compareUnescEsSurgery() { return compareSamples('unesc-es'); }
export function compareAmpSurgery() { return compareSamples('amp'); }
export function compareSesGoOpening() { return compareSamples('ses-go',s=>s.year>=2023,10); }
export function compareSusSpClinical() { return compareSamples('sus-sp', s=>s.year<=2025); }
export function compareSusPeClinical() { return compareSamples('sus-pe'); }
export function compareUepaOpening() { return compareSamples('uepa'); }
function compareSamples(exam:string,filter:(s:Sample)=>boolean=()=>true,maxPosition=Infinity) {
 const samples=residencySamples.filter(s=>s.exam===exam && filter(s) && s.groups.some(([,numbers])=>numbers.some(n=>n<=maxPosition)));
 const counts=new Map<string,number>();
 let total=0;
 for(const sample of samples) for(const [topic,numbers] of sample.groups) {
  const n=numbers.filter(pos=>pos<=maxPosition).length;
  if(!n)continue;
  counts.set(topic,(counts.get(topic)??0)+n);
  total+=n;
 }
 return {total,years:samples.map(s=>s.year).sort(),topics:[...counts].sort((a,b)=>b[1]-a[1])};
}
