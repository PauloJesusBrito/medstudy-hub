import type { OfficialMark, OfficialKeyEntry } from './official-sheet';
import year2022 from './official-data/amrigs-2022-gabarito-verificado.json';
import year2023 from './official-data/amrigs-2023-gabarito-verificado.json';
import year2024 from './official-data/amrigs-2024-gabarito-verificado.json';
import year2025 from './official-data/amrigs-2025-gabarito-verificado.json';

import amp2023 from './official-data/amp-2023-gabarito-verificado.json';
import amp2025 from './official-data/amp-2025-gabarito-verificado.json';
import amp2026 from './official-data/amp-2026-gabarito-verificado.json';

import fuvest2022 from './official-data/fuvest-2022-a-gabarito-verificado.json';
import fuvest2023 from './official-data/fuvest-2023-a1-gabarito-verificado.json';
import fuvest2024 from './official-data/fuvest-2024-a1-gabarito-verificado.json';
import fuvest2025 from './official-data/fuvest-2025-ad1-gabarito-verificado.json';

import enare2024 from './official-data/enare-2024-tipo2-gabarito-verificado.json';

import uepa2022 from './official-data/uepa-2022-grupo-a-gabarito-verificado.json';
import uepa2023 from './official-data/uepa-2023-grupo-a-gabarito-verificado.json';
import uepa2024 from './official-data/uepa-2024-grupo-a-gabarito-verificado.json';
import uepa2025 from './official-data/uepa-2025-grupo-a-gabarito-verificado.json';
import uepa2026 from './official-data/uepa-2026-grupo-a-gabarito-verificado.json';

import suspe2022 from './official-data/suspe-2022-grupo1-gabarito-verificado.json';
import suspe2023 from './official-data/suspe-2023-grupo1-gabarito-verificado.json';
import suspe2024 from './official-data/suspe-2024-grupo1-gabarito-verificado.json';
import suspe2025 from './official-data/suspe-2025-grupo1-gabarito-verificado.json';
import suspe2026 from './official-data/suspe-2026-grupo1-gabarito-verificado.json';

import sussp2022 from './official-data/sussp-2022-acesso-direto-gabarito-verificado.json';
import sussp2023 from './official-data/sussp-2023-acesso-direto-gabarito-verificado.json';
import sussp2024 from './official-data/sussp-2024-acesso-direto-gabarito-verificado.json';
import sussp2025 from './official-data/sussp-2025-acesso-direto-gabarito-verificado.json';
import sussp2026 from './official-data/sussp-2026-acesso-direto-gabarito-verificado.json';

import sesgo2022 from './official-data/sesgo-2022-acesso-direto-gabarito-verificado.json';
import sesgo2023 from './official-data/sesgo-2023-acesso-direto-gabarito-verificado.json';
import sesgo2024 from './official-data/sesgo-2024-acesso-direto-gabarito-verificado.json';
import sesgo2025 from './official-data/sesgo-2025-acesso-direto-gabarito-verificado.json';
import sesgo2026 from './official-data/sesgo-2026-acesso-direto-gabarito-verificado.json';
import psugo2024 from './official-data/psugo-2024-tipo2-gabarito-verificado.json';

import dfrm1 from './official-data/ses-df-2024-rm1-verificado.json';
import dfrm2 from './official-data/ses-df-2024-rm2-verificado.json';

import enamed2025 from './official-data/enamed-2025-caderno1-verificado.json';
import enamed2026 from './official-data/enamed-2026-caderno1-verificado.json';

const amrigs = [year2025, year2024, year2023, year2022].map((edition) => ({
  ...edition,
  alternatives: 4 as const,
  questions: edition.answers.length,
  // Timer defaults to study mode until the edition's original duration is confirmed.
  minutes: edition.answers.length * 3,
  officialTime: false,
  answers: edition.answers as OfficialMark[],
}));
const amp = [amp2026, amp2025, amp2023].map((edition) => ({
  ...edition,
  alternatives: 5 as const,
  questions: edition.answers.length,
  officialTime: true,
  answers: edition.answers as OfficialMark[],
}));
const fmusp = [fuvest2025, fuvest2024, fuvest2023, fuvest2022].map(edition=>({
  ...edition,
  alternatives: 4 as const,
  questions: edition.answers.length,
  officialTime: true,
  answers: edition.answers as OfficialKeyEntry[],
}));
const enare = [{
 ...enare2024,
 alternatives:5 as const,
 questions:enare2024.answers.length,
 officialTime:true,
 answers:enare2024.answers as OfficialKeyEntry[],
}];
const uepa = [uepa2026,uepa2025,uepa2024,uepa2023,uepa2022].map(edition=>({
  ...edition, alternatives:5 as const, questions:edition.answers.length, officialTime:true, answers:edition.answers as OfficialKeyEntry[],
}));
const suspe=[suspe2026,suspe2025,suspe2024,suspe2023,suspe2022].map(edition=>({
 ...edition, alternatives:5 as const, questions:edition.answers.length, officialTime:false, answers:edition.answers as OfficialKeyEntry[],
}));
const sussp = [sussp2026,sussp2025,sussp2024,sussp2023,sussp2022].map(edition=>({
 ...edition, alternatives:5 as const, questions:edition.answers.length, officialTime:edition.id==='sus-sp-2026-acesso-direto' || edition.id==='sus-sp-2023-acesso-direto', answers:edition.answers as OfficialKeyEntry[],
}));
const goias=[sesgo2026,sesgo2025,sesgo2024,sesgo2023,sesgo2022,psugo2024].map(edition=>({
 ...edition, alternatives:4 as const, questions:edition.answers.length, officialTime:true, answers:edition.answers as OfficialKeyEntry[],
}));
const df=[dfrm1,dfrm2].map(edition=>({...edition,alternatives:4 as const,questions:edition.answers.length,officialTime:true,answers:edition.answers as OfficialKeyEntry[]}));
const enamed=[enamed2026,enamed2025].map(edition=>({...edition,alternatives:4 as const,questions:edition.answers.length,officialTime:true,answers:edition.answers as OfficialKeyEntry[]}));
import resmedCe20242 from './official-data/resmed-ce-2024-2-ad-verificado.json';
const ce=[{...resmedCe20242,alternatives:4 as const,questions:resmedCe20242.answers.length,officialTime:true,answers:resmedCe20242.answers as OfficialKeyEntry[]}];
import hmtjAnswers from './official-data/hmtj-2024-2025-gabaritos-verificados.json';
const hmtj=hmtjAnswers.map(e=>({...e,alternatives:4 as const,questions:e.answers.length,officialTime:true,answers:e.answers as OfficialKeyEntry[]}));
import hcpaKeys from './official-data/hcpa-2022-2027-gabaritos-verificados.json';
const hcpa=hcpaKeys.map(e=>({...e,alternatives:4 as const,questions:e.answers.length,officialTime:true,answers:e.answers as OfficialKeyEntry[]}));
import unicampKeys from './official-data/unicamp-2022-2023-tipo-w.json';
const unicamp=unicampKeys.map(e=>({...e,alternatives:4 as const,questions:e.answers.length,officialTime:true,answers:e.answers as OfficialKeyEntry[]}));
import hcfmrpKeys from './official-data/hcfmrp-2026-2027-gabaritos-verificados.json';
const hcfmrp=hcfmrpKeys.map(e=>({...e,alternatives:4 as const,questions:e.answers.length,officialTime:true,answers:e.answers as OfficialKeyEntry[]}));
import uepaSuplRaw from './official-data/uepa-supl-2026-grupo-a-verificado.json';
const uepaSupl = [{...uepaSuplRaw, alternatives:5 as const, answers:uepaSuplRaw.answers as OfficialKeyEntry[]}];
import unitinsRaw from './official-data/unitins-2026-acesso-direto-verificado.json';
const unitins=[{...unitinsRaw,alternatives:5 as const,answers:unitinsRaw.answers as OfficialKeyEntry[]}];
import abaemKeys from './official-data/abaem-ba-2026-folhas.json';
const abaem=abaemKeys.map(e=>({...e,alternatives:4 as const,questions:e.answers.length,answers:e.answers as OfficialKeyEntry[]}));
import sesPbKeys from './official-data/ses-pb-2022-2025-folhas.json';
const sesPb=sesPbKeys.map(e=>({...e,alternatives:e.alternatives===5 ? 5 as const : 4 as const,questions:e.answers.length,answers:e.answers as OfficialKeyEntry[]}));
import uespiKeys from './official-data/uespi-2022-2026-folhas.json';
const uespi=uespiKeys.map(e=>({...e,alternatives:5 as const,questions:e.answers.length,answers:e.answers as OfficialKeyEntry[]}));
import palmasKeys from './official-data/palmas-2023-2026-folhas.json';
const palmas=palmasKeys.map(e=>({...e,alternatives:4 as const,questions:e.answers.length,answers:e.answers as OfficialKeyEntry[]}));
import rnKeys from './official-data/rn-uern-lmecc-2021-2026-folhas.json';
const rn=rnKeys.map(e=>({...e,alternatives:e.alternatives===5 ? 5 as const : 4 as const,questions:e.answers.length,answers:e.answers as OfficialKeyEntry[]}));
import uerjKeys from './official-data/uerj-2023-2027-folhas.json';
const uerj=uerjKeys.map(e=>({...e,alternatives:4 as const,questions:e.answers.length,answers:e.answers as OfficialKeyEntry[]}));
import sesRjKeys from './official-data/ses-rj-2022-2026-folhas.json';
const sesRj=sesRjKeys.map(e=>({...e,alternatives:e.edition==='2022'?4 as const:5 as const,questions:e.answers.length,answers:e.answers as OfficialKeyEntry[]}));
import ceRegularKeys from './official-data/resmed-ce-regular-2022-2024-folhas.json';
const ceRegular=ceRegularKeys.map(e=>({...e,alternatives:4 as const,questions:e.answers.length,answers:e.answers as OfficialKeyEntry[]}));
const editions = [...ceRegular, ...sesRj, ...uerj, ...rn, ...palmas, ...uespi, ...sesPb, ...abaem, ...unitins, ...uepaSupl, ...amrigs, ...amp, ...fmusp, ...enare, ...uepa, ...suspe, ...sussp, ...goias, ...df, ...enamed, ...ce, ...hmtj, ...hcpa, ...unicamp, ...hcfmrp];
export function findOfficialSheet(id: string) { return editions.find(e => e.id === id); }
function toPublic(entry:typeof editions[number]) {
  const {id,title,paper,answerSource,alternatives,questions,minutes,edition,exam,officialTime}=entry;
  return {id,title,paper,answerSource,alternatives,questions,minutes,edition,exam,officialTime,
   note:'note' in entry && typeof entry.note==='string' ? entry.note:null,
   paperMirror:'paperMirror' in entry && typeof entry.paperMirror==='string' ? entry.paperMirror:null,
   paperFile:'paperFile' in entry && typeof entry.paperFile==='string' ? entry.paperFile:null,
   answerSourceLabel:'answerSourceLabel' in entry && typeof entry.answerSourceLabel==='string' ? entry.answerSourceLabel:'Gabarito definitivo oficial',
   rectificationLabel:'rectificationLabel' in entry && typeof entry.rectificationLabel==='string' ? entry.rectificationLabel:'Retificação posterior aplicada à correção',
   rectification:'rectification' in entry && typeof entry.rectification==='string' ? entry.rectification:null};
}
export function publicOfficialSheets(exam?:string){ return editions.filter(e=>!exam||exam===e.exam).map(toPublic); }
export function publicOfficialSheet(id:string) {
  const found = findOfficialSheet(id);
  return found ? toPublic(found) : null;
}
