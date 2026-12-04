export const studyGroups = [
  {
    title: 'Grandes áreas',
    areas: [
      { id: 'clinica-medica', name: 'Clínica Médica', description: 'Doenças do adulto organizadas por especialidade.' },
      { id: 'cirurgia', name: 'Cirurgia', description: 'Raciocínio cirúrgico, perioperatório e especialidades.' },
      { id: 'pediatria', name: 'Pediatria', description: 'Da assistência neonatal à saúde do adolescente.' },
      { id: 'ginecologia-e-obstetricia', name: 'Ginecologia e Obstetrícia', description: 'Saúde ginecológica, gestação, parto e puerpério.' },
      { id: 'medicina-preventiva-e-aps', name: 'Medicina Preventiva e APS', description: 'SUS, atenção primária, epidemiologia e vigilância.' },
    ],
  },
  {
    title: 'Áreas complementares',
    areas: [
      { id: 'urgencia-e-emergencia', name: 'Urgência e Emergência', description: 'Avaliação inicial, estabilização e reanimação.' },
      { id: 'medicina-intensiva', name: 'Medicina Intensiva', description: 'Monitorização e suporte ao paciente crítico.' },
      { id: 'psiquiatria', name: 'Psiquiatria', description: 'Avaliação e manejo dos transtornos mentais.' },
      { id: 'ortopedia-e-traumatologia', name: 'Ortopedia e Traumatologia', description: 'Trauma e doenças do sistema musculoesquelético.' },
      { id: 'fundamentos-e-habilidades-medicas', name: 'Fundamentos e habilidades médicas', description: 'Exames, raciocínio clínico e habilidades práticas.' },
    ],
  },
] as const;

export type StudyArea = (typeof studyGroups)[number]['areas'][number];
export const studyAreas = studyGroups.flatMap<StudyArea>(group => [...group.areas]);

export const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
export const specialtyId = (value: string) => normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const areaPath = (id: string) => `/biblioteca/areas/${id}`;
export const specialtyPath = (areaId: string, name: string) => `${areaPath(areaId)}/${specialtyId(name)}`;
