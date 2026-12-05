import type { StudyArea } from './areas';

type AreaId = StudyArea['id'];

export const placements: { startsWith: string; area: AreaId | null; specialty: string }[] = [
  { startsWith: 'banco', area: null, specialty: 'Questões e provas' },
  { startsWith: 'cadernos de quest', area: null, specialty: 'Questões e provas' },
  { startsWith: 'cardiologia', area: 'clinica-medica', specialty: 'Cardiologia' },
  { startsWith: 'ciclo basico', area: 'fundamentos-e-habilidades-medicas', specialty: 'Ciclo básico' },
  { startsWith: 'cirurgia', area: 'cirurgia', specialty: 'Cirurgia geral' },
  { startsWith: 'curso pratico', area: 'fundamentos-e-habilidades-medicas', specialty: 'Habilidades práticas' },
  { startsWith: 'dermatologia', area: 'clinica-medica', specialty: 'Dermatologia' },
  { startsWith: 'endocrinologia', area: 'clinica-medica', specialty: 'Endocrinologia' },
  { startsWith: 'gastroenterologia', area: 'clinica-medica', specialty: 'Gastroenterologia' },
  { startsWith: 'ginecologia', area: 'ginecologia-e-obstetricia', specialty: 'Ginecologia' },
  { startsWith: 'hematologia', area: 'clinica-medica', specialty: 'Hematologia' },
  { startsWith: 'hepatologia', area: 'clinica-medica', specialty: 'Gastroenterologia' },
  { startsWith: 'infectologia', area: 'clinica-medica', specialty: 'Infectologia' },
  { startsWith: 'medicina preventiva', area: 'medicina-preventiva-e-aps', specialty: 'Saúde coletiva' },
  { startsWith: 'nefrologia', area: 'clinica-medica', specialty: 'Nefrologia' },
  { startsWith: 'neurologia', area: 'clinica-medica', specialty: 'Neurologia' },
  { startsWith: 'obstetricia', area: 'ginecologia-e-obstetricia', specialty: 'Obstetrícia' },
  { startsWith: 'oftalmologia', area: 'cirurgia', specialty: 'Oftalmologia' },
  { startsWith: 'ortopedia', area: 'ortopedia-e-traumatologia', specialty: 'Trauma musculoesquelético' },
  { startsWith: 'otorrinolaringologia', area: 'cirurgia', specialty: 'Otorrinolaringologia' },
  { startsWith: 'pediatria', area: 'pediatria', specialty: 'Pediatria geral' },
  { startsWith: 'pneumologia', area: 'clinica-medica', specialty: 'Pneumologia' },
  { startsWith: 'psiquiatria', area: 'psiquiatria', specialty: 'Psiquiatria geral' },
  { startsWith: 'radiologia', area: 'fundamentos-e-habilidades-medicas', specialty: 'Radiologia' },
  { startsWith: 'reumatologia', area: 'clinica-medica', specialty: 'Reumatologia' },
];
