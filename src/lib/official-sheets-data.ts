import type { OfficialMark } from './official-sheet';
import year2022 from './official-data/amrigs-2022-gabarito-verificado.json';
import year2023 from './official-data/amrigs-2023-gabarito-verificado.json';
import year2024 from './official-data/amrigs-2024-gabarito-verificado.json';
import year2025 from './official-data/amrigs-2025-gabarito-verificado.json';

const editions = [year2025, year2024, year2023, year2022].map((edition) => ({
  ...edition,
  alternatives: 4 as const,
  questions: edition.answers.length,
  // Timer defaults to study mode until the edition's original duration is confirmed.
  minutes: edition.answers.length * 3,
  answers: edition.answers as OfficialMark[],
}));
export function findOfficialSheet(id: string) { return editions.find(e => e.id === id); }
function toPublic({id,title,paper,answerSource,alternatives,questions,minutes,edition}:typeof editions[number]) {
  return {id,title,paper,answerSource,alternatives,questions,minutes,edition};
}
export function publicOfficialSheets(){ return editions.map(toPublic); }
export function publicOfficialSheet(id:string) {
  const found = findOfficialSheet(id);
  return found ? toPublic(found) : null;
}
