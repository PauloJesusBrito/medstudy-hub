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
const editions = [...amrigs, ...amp, ...fmusp, ...enare, ...uepa, ...suspe];
export function findOfficialSheet(id: string) { return editions.find(e => e.id === id); }
function toPublic(entry:typeof editions[number]) {
  const {id,title,paper,answerSource,alternatives,questions,minutes,edition,exam,officialTime}=entry;
  return {id,title,paper,answerSource,alternatives,questions,minutes,edition,exam,officialTime,
   rectification:'rectification' in entry && typeof entry.rectification==='string' ? entry.rectification:null};
}
export function publicOfficialSheets(exam?:string){ return editions.filter(e=>!exam||exam===e.exam).map(toPublic); }
export function publicOfficialSheet(id:string) {
  const found = findOfficialSheet(id);
  return found ? toPublic(found) : null;
}
