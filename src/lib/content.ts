import data from '@/generated/content.json';
import type { MSHCore } from '@/generated/study-core';

export type Topic = MSHCore.Topic;
export type PracticeQuestion = Pick<MSHCore.Question, 'id' | 'stem' | 'options' | 'difficulty'> & {
  topic: string;
};

export const topics: readonly Topic[] = data as Topic[];
export const topicById = new Map(topics.map(topic => [topic.id, topic]));
const questionById = new Map(topics.flatMap(topic => topic.questions.map(question => [question.id, question] as const)));

export const identity = topics.map(({ id, legacyIndex, questions, flashcards }) => ({
  id, legacyIndex,
  questions: questions.map(({ id }) => ({ id })),
  flashcards: flashcards.map(({ id }) => ({ id })),
}));

export function practiceQuestions(selected?: string): PracticeQuestion[] {
  const available = selected ? topics.filter(topic => topic.id === selected) : topics;
  return available.flatMap(topic => topic.questions.map(({ id, stem, options, difficulty }) => ({
    id, stem, options, difficulty, topic: topic.title,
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
    } : null,
  };
}

export type Grade = NonNullable<ReturnType<typeof gradeAnswer>>;
export type LibraryCard = ReturnType<typeof libraryCards>[number];
export function libraryCards() {
  return topics.map(({ id, title, subtitle, area, specialty, sections, questions }) => ({
    id, title, subtitle, area, specialty, sections: sections.length, questions: questions.length,
  }));
}
