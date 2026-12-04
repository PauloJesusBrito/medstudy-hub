import inventory from '../../legacy/src/content/drive-inventory.json';
import { normalize, type StudyArea } from './areas';

type InventoryFile = { id: string; title: string; path: string[]; mime: string; url: string };
type InventoryCollection = {
  id: string; title: string; url: string; folders: number; files: InventoryFile[];
  issues: { path: string[]; reason: string }[];
};
type AreaId = StudyArea['id'];

// As coleções do Drive têm a organização de origem. Esta tabela define onde cada
// coleção pode apoiar o percurso de estudo, sem transformar arquivos em capítulos.
const placements: { startsWith: string; area: AreaId | null; specialty: string }[] = [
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

export const inventoryDate = inventory.date;
export const collections = (inventory.collections as InventoryCollection[]).map(collection => {
  const placement = placements.find(entry => normalize(collection.title).startsWith(entry.startsWith));
  return { ...collection, area: placement?.area ?? null, specialty: placement?.specialty ?? 'Classificação pendente' };
}).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));

export const inventoryCounts = {
  files: new Set(collections.flatMap(group => group.files.map(file => file.id))).size,
  folders: collections.length + collections.reduce((total, group) => total + group.folders, 0),
  issues: collections.reduce((total, group) => total + group.issues.length, 0),
};
