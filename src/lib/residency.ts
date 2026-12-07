import { amrigsParticipants } from './residency-participants';

export const regions = [
 ['AC','Acre'],['AL','Alagoas'],['AP','Amapá'],['AM','Amazonas'],['BA','Bahia'],['CE','Ceará'],['DF','Distrito Federal'],['ES','Espírito Santo'],['GO','Goiás'],['MA','Maranhão'],['MT','Mato Grosso'],['MS','Mato Grosso do Sul'],['MG','Minas Gerais'],['PA','Pará'],['PB','Paraíba'],['PR','Paraná'],['PE','Pernambuco'],['PI','Piauí'],['RJ','Rio de Janeiro'],['RN','Rio Grande do Norte'],['RS','Rio Grande do Sul'],['RO','Rondônia'],['RR','Roraima'],['SC','Santa Catarina'],['SP','São Paulo'],['SE','Sergipe'],['TO','Tocantins'],
] as const;
export const specialties = ['Clínica Médica', 'Cirurgia', 'Pediatria', 'Ginecologia e Obstetrícia', 'Medicina Preventiva e APS'] as const;
export const exams = [
  { id:'enare', uf:'BR', name:'ENARE / Enamed', group:'Seleção nacional', board:'HU Brasil / Inep (prova)', edition:'2026/27',
    type:'unificado', format:'Acesso direto · Enamed: 100 questões, 4 alternativas, 5h',
    source:'https://mecnormas.mec.gov.br/pesquisa/detalhar/12886', papers:'https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enamed/provas-e-gabaritos',
    model:'enamed', coverage:'Vinhetas de acesso direto. O Enare passou a usar o Enamed nesta modalidade a partir de 2025/26. Não misturamos frequência histórica da FGV com a matriz do Inep.', seconds:180 },
  { id:'palmas', uf:'TO', name:'Residência em MFC — Palmas', group:'ESP Palmas / Secretaria Municipal da Saúde', board:'Processo seletivo municipal', edition:'2026/27',
    type:'institucional', format:'100 questões, 4 alternativas e 20 por grande área; Preventiva com ênfase em Saúde Coletiva e MFC',
    source:'https://diariooficial.palmas.to.gov.br/media/diario/4077-23-11-2026-22-33-19.pdf#page=27', papers:null,
    model:'palmas', coverage:'Bloco com as cinco áreas em proporções iguais, seguindo a distribuição do edital. A seleção de temas é editorial; não é um caderno oficial.', seconds:180 },
  { id:'fmusp', uf:'SP', name:'FMUSP / FUVEST', group:'Faculdade de Medicina da USP', board:'FUVEST', edition:'2026/27',
    type:'institucional', format:'1ª fase objetiva de múltipla escolha com 4 alternativas',
    source:'https://www.fuvest.br/residencia-medica/', papers:'https://www.fuvest.br/residencia-medica/',
    model:'objetivo', coverage:'Treino da etapa objetiva. A distribuição de temas é editorial; não há ainda recorte de incidência histórica.', seconds:180 },
  { id:'psu-mg', uf:'MG', name:'PSU Minas Gerais', group:'Instituições participantes do PSU-MG', board:'AREMG', edition:'2027',
    type:'unificado', format:'Processo unificado; confira etapas e modalidades no edital da edição',
    source:'https://www.aremg.org.br/detalhes-do-processo/editais-divulgados-psu-mg-2027/2378', papers:null,
    model:null, coverage:'Base oficial cadastrada. Perfil editorial da prova ainda não calibrado.', seconds:180 },
  { id:'psu-go', uf:'GO', name:'PSU Goiás', group:'Instituições participantes do PSU-GO', board:'AREMG', edition:'2027',
    type:'unificado', format:'Acesso direto e pré-requisito têm cadernos distintos',
    source:'https://www.aremg.org.br/detalhes-do-processo/editais-divulgados-psu-go-2027/2381', papers:'https://www.aremg.org.br/detalhes-do-processo/gabarito-preliminar-de-prova--psu-go-2027/2420',
    model:null, coverage:'Base oficial cadastrada. Perfil editorial da prova ainda não calibrado.', seconds:180 },
  { id:'acm', uf:'SC', name:'Prova ACM', group:'Instituições participantes de Santa Catarina', board:'Associação Catarinense de Medicina', edition:'2026',
    type:'unificado', format:'Acesso direto e pré-requisito; consulte os editais',
    source:'https://www.acm.org.br/prova-e-exame-residencia-medica-2026-acm/', papers:null,
    model:null, coverage:'Base oficial cadastrada. Perfil editorial da prova ainda não calibrado.', seconds:180 },
  { id:'uepa', uf:'PA', name:'PSU Pará / UEPA', group:'UEPA, Hospital Ophir Loyola, Gaspar Vianna, Santa Casa, HMUE e Sesma Belém', board:'UEPA', edition:'2027',
    type:'unificado', format:'Seleção regional unificada, com publicações por modalidade',
    source:'https://prosel.uepa.br/rm2027/', papers:null,
    model:null, coverage:'Base oficial cadastrada. Perfil editorial da prova ainda não calibrado.', seconds:180 },
  { id:'amrigs', uf:'RS', name:'Prova AMB/AMRIGS', group:'Processo compartilhado por instituições de seis estados', board:'AMB / AMRIGS / Fundatec', edition:'2026',
    type:'unificado', format:'Acesso direto · 100 questões das cinco grandes áreas, quatro alternativas nos cadernos de 2022 a 2025.',
    source:'https://www.amrigs.org.br/prova/', papers:'https://www.amrigs.org.br/prova-edic-anter/',
    model:null, coverage:'Correção oficial disponível para 2022–2025. O gabarito de 2026 disponível na conferência era preliminar; por isso a edição não tem correção habilitada.', seconds:180 },
  { id:'amp', uf:'PR', name:'Exame AMP — Paraná', group:'Associação Médica do Paraná / UCAMP e COREME participantes', board:'AMP / UCAMP', edition:'2026/27',
    type:'unificado', format:'Prova Geral para acesso direto: 100 questões de cinco alternativas, quatro horas de prova e 15 minutos de marcação nas edições verificadas.',
    source:'https://ucamp.org.br/residencia-medica/539', papers:'https://ucamp.org.br/residencia-medica',
    model:null, coverage:'Correção disponível para as edições 2023, 2025 e 2026. O catálogo reúne editais de 2022 a 2026; não confirma todos os cadernos dessas cinco edições.', seconds:180 },
  { id:'sus-pe', uf:'PE', name:'SUS Pernambuco — Residência Médica', group:'SES-PE e instituições participantes', board:'IAUPE / UPENET', edition:'2026',
    type:'unificado', format:'Grupo 01 de acesso direto: 100 questões, cinco alternativas e 20 itens por grande área nas edições verificadas.',
    source:'https://www.upenet.com.br/concursos/2026/26_RED_MED/', papers:'https://www.upenet.com.br/concursos/2026/26_RED_MED/',
    model:null, coverage:'Cinco edições de ingresso, 2022 a 2026, com cadernos e gabaritos definitivos. Não inclui seleções suplementares ou grupos de pré-requisito.', seconds:180 },
  { id:'sus-sp', uf:'SP', name:'SUS-SP — Residência Médica', group:'SES-SP e instituições participantes', board:'Quadrix (2022–2025) / Vunesp (2026)', edition:'2026',
    type:'unificado', format:'Acesso direto: 100 questões de cinco alternativas. O caderno Vunesp de 2026 prevê cinco horas.',
    source:'https://doe.sp.gov.br/executivo/secretaria-da-saude/selecao-publica-para-residencia-medica-2026-2025093014341061374382', papers:'https://www.vunesp.com.br/SESA2504',
    model:null, coverage:'Cinco edições de ingresso de 2022 a 2026. Em 2026, a correção considera o gabarito original e o edital de recursos, com quatro anulações. Pré-requisitos não incluídos.', seconds:180 },
] as const;

export type ResidencyExam = (typeof exams)[number];
export type ModeledExam = Extract<ResidencyExam,{model: string}>;
export function isModeled(e: ResidencyExam): e is ModeledExam { return e.model !== null; }

export function examsFor(uf: string, type: string, board: string) {
  return exams.filter(e => (!uf || uf===e.uf || (e.id==='amrigs' && amrigsParticipants.some(([state])=>state===uf))) && (!type || type===e.type) && (!board || board===e.board));
}

type BankItem = { id: string; area: string; format?: string; };
export function residencyPool<T extends BankItem>(items: readonly T[], model: ModeledExam['model']) {
  const included = items.filter(q => (specialties as readonly string[]).includes(q.area) && q.format === 'clinical-vignette');
  if (model !== 'palmas') return included;
  const buckets = specialties.map(area => included.filter(q=>q.area===area));
  const max = Math.min(...buckets.map(b=>b.length));
  return Array.from({length:max}, (_, round)=>buckets.map(b=>b[round])).flat();
}
