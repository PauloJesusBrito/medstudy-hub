'use client';

import { useState } from 'react';
import { specialtyId, studyAreas } from '@/lib/areas';
import type { StudySelection } from '@/lib/content';

type ChapterOption = { id: string; title: string; area: string; specialty: string };

export function PracticeFilter({ chapters, initial, initialFormat }: { chapters: ChapterOption[]; initial: StudySelection; initialFormat?: string }) {
  const [area, setArea] = useState(initial.area ?? '');
  const [specialty, setSpecialty] = useState(initial.specialty ?? '');
  const [chapter, setChapter] = useState(initial.chapter ?? '');
  const name = studyAreas.find(item => item.id === area)?.name;
  const chaptersInArea = chapters.filter(item => !name || item.area === name);
  const specialties = [...new Set(chaptersInArea.map(item => item.specialty))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const matching = chaptersInArea.filter(item => !specialty || specialtyId(item.specialty) === specialty);
  return <form action="/pratica" className="bank-filters">
    <label>Grande área<select name="area" aria-label="Grande área" value={area} onChange={event => {
      setArea(event.target.value); setSpecialty(''); setChapter('');
    }}>
      <option value="">Todas as áreas</option>
      {studyAreas.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
    </select></label>
    <label>Especialidade<select name="especialidade" aria-label="Especialidade" value={specialty} onChange={event => {
      setSpecialty(event.target.value); setChapter('');
    }}>
      <option value="">Todas as especialidades</option>
      {specialties.map(item => <option value={specialtyId(item)} key={item}>{item}</option>)}
    </select></label>
    <label>Capítulo<select name="tema" aria-label="Capítulo" value={chapter} onChange={event => setChapter(event.target.value)}>
      <option value="">Todos os capítulos</option>
      {matching.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
    </select></label>
    <label>Formato<select name="formato" defaultValue={initialFormat ?? ''}>
      <option value="">Todos os formatos</option>
      <option value="casos">Casos reformulados</option>
    </select></label>
    <button type="submit" className="button secondary">Aplicar filtros</button>
  </form>;
}
