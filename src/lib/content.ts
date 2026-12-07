import { studyAreas, specialtyId } from './areas';
import { collections } from './acervo';
import data from '@/generated/content.json';
import type { MSHCore } from '@/generated/study-core';

export type Topic = MSHCore.Topic;
export type PracticeQuestion = Pick<MSHCore.Question, 'id' | 'stem' | 'options' | 'difficulty'> & {
  topic: string;
  area: string;
  chapter: string;
  format?: NonNullable<MSHCore.Question['editorial']>['format'];
};

export const topics: readonly Topic[] = data as Topic[];
export const topicById = new Map(topics.map(topic => [topic.id, topic]));
const questionById = new Map(topics.flatMap(topic => topic.questions.map(question => [question.id, question] as const)));

export const identity = topics.map(({ id, legacyIndex, questions, flashcards }) => ({
  id, legacyIndex,
  questions: questions.map(({ id }) => ({ id })),
  flashcards: flashcards.map(({ id }) => ({ id })),
}));

export type StudySelection = { area?: string; specialty?: string; chapter?: string };

export function topicsForSelection({ area, specialty, chapter }: StudySelection) {
  return topics.filter(topic => (!area || studyAreas.some(entry => entry.id === area && entry.name === topic.area))
    && (!specialty || specialtyId(topic.specialty) === specialty)
    && (!chapter || topic.id === chapter));
}

export function specialtiesForArea(area: string) {
  const names = new Set([
    ...topicsForSelection({ area }).map(topic => topic.specialty),
    ...collections.filter(group => group.area === area).map(group => group.specialty),
  ]);
  return [...names].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export function practiceQuestions(selected?: string | StudySelection): PracticeQuestion[] {
  const selection = typeof selected === 'string' ? { chapter: selected } : selected ?? {};
  const available = topicsForSelection(selection);
  return available.flatMap(topic => topic.questions.map(({ id, stem, options, difficulty, editorial }) => ({
    id, stem, options, difficulty, topic: topic.title, area: topic.area, chapter: topic.id,
    ...(editorial?.format ? { format: editorial.format } : {}),
  })));
}

export function gradeAnswer(id: string, choice: number) {
  const question = questionById.get(id);
  if (!question) return null;
  return {
    correct: question.answer === choice,
    answer: question.answer,
    explanation: question.explanation,
    editorial: question.editorial ? {
      why: question.editorial.why,
      key: question.editorial.key,
      ref: question.editorial.ref,
      url: question.editorial.url,
      checkedOn: question.editorial.checkedOn,
    } : null,
  };
}

export type Grade = NonNullable<ReturnType<typeof gradeAnswer>>;
export type LibraryCard = ReturnType<typeof libraryCards>[number];
export function libraryCards() {
  return topics.map(({ id, title, subtitle, area, specialty, sections, questions }, index) => ({
    index, id, title, subtitle, area, specialty, sections: sections.length, questions: questions.length,
  }));
}
