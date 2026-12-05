import inventory from '../../legacy/src/content/drive-inventory.json';
import audit from '../../legacy/src/content/drive-audit.json';
import { normalize } from './areas';
import { placements } from './acervo-placements';

type InventoryFile = { id: string; title: string; path: string[]; mime: string; url: string };
type InventoryCollection = {
  id: string; title: string; url: string; folders: number; files: InventoryFile[];
  issues: { path: string[]; reason: string }[];
};
export const inventoryAudit = audit;
export const inventoryDate = audit.date;
export const collections = (inventory.collections as InventoryCollection[]).map(collection => {
  const placement = placements.find(entry => normalize(collection.title).startsWith(entry.startsWith));
  return { ...collection, area: placement?.area ?? null, specialty: placement?.specialty ?? 'Classificação pendente' };
}).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));

export const inventoryCounts = {
  files: new Set(collections.flatMap(group => group.files.map(file => file.id))).size,
  folders: collections.length + collections.reduce((total, group) => total + group.folders, 0),
  issues: collections.reduce((total, group) => total + group.issues.length, 0),
};


export const studyCollections = collections.filter(collection => collection.specialty !== 'Questões e provas');
export const practiceCollections = collections.filter(collection => collection.specialty === 'Questões e provas');

export function materialPreview(file: InventoryFile) {
  if (file.mime === 'application/vnd.google-apps.document') {
    return `https://docs.google.com/document/d/${encodeURIComponent(file.id)}/preview`;
  }
  if (file.mime === 'application/pdf' || file.mime.startsWith('video/') || file.mime === 'text/plain') {
    return `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/preview`;
  }
}
