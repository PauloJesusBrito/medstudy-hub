import { amrigsParticipants } from './residency-participants';

export const regions = [
 ['AC','Acre'],['AL','Alagoas'],['AP','Amapá'],['AM','Amazonas'],['BA','Bahia'],['CE','Ceará'],['DF','Distrito Federal'],['ES','Espírito Santo'],['GO','Goiás'],['MA','Maranhão'],['MT','Mato Grosso'],['MS','Mato Grosso do Sul'],['MG','Minas Gerais'],['PA','Pará'],['PB','Paraíba'],['PR','Paraná'],['PE','Pernambuco'],['PI','Piauí'],['RJ','Rio de Janeiro'],['RN','Rio Grande do Norte'],['RS','Rio Grande do Sul'],['RO','Rondônia'],['RR','Roraima'],['SC','Santa Catarina'],['SP','São Paulo'],['SE','Sergipe'],['TO','Tocantins'],
] as const;
export const specialties = ['Clínica Médica', 'Cirurgia', 'Pediatria', 'Ginecologia e Obstetrícia', 'Medicina Preventiva e APS'] as const;
export const exams = [
  { id:'enare', uf:'BR', name:'ENARE / Enamed', group:'Seleção nacional', board:'HU Brasil / Inep (prova)', edition:'2026/27',
    type:'unificado', format:'Acesso direto · Enamed: 100 questões, 4 alternativas, 5h',
    source:'https://mecnormas.mec.gov.br/pesquisa/detalhar/12886', papers:'https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enamed/provas-e-gabaritos',
    model:'enamed', coverage:'Cinco cadernos de acesso direto analisados por inteiro entre 2022 e 2026. AOCP, FGV e Inep são apresentados separadamente.', seconds:180 },
  { id:'palmas', uf:'TO', name:'Residência em MFC — Palmas', group:'ESP Palmas / Secretaria Municipal da Saúde', board:'Processo seletivo municipal', edition:'2026/27',
    type:'institucional', format:'100 questões, 4 alternativas e 20 por grande área; Preventiva com ênfase em Saúde Coletiva e MFC',
    source:'https://diariooficial.palmas.to.gov.br/media/diario/4077-23-11-2026-22-33-19.pdf#page=27', papers:null,
    model:'palmas', coverage:'O edital de Palmas distribui 20 itens por grande área. O acervo distingue o caderno oficial dos temas com questões inéditas já disponíveis.', seconds:180 },
  { id:'unitins', uf:'TO', name:'Unitins / SES-TO — Augustinópolis', group:'Unitins Câmpus Augustinópolis · Hospital Regional de Augustinópolis', board:'Unitins', edition:'2026',
    type:'institucional', format:'Acesso direto: 80 questões, cinco alternativas, quatro horas.',
    source:'https://unitins.br/Concursos/download/arquivos/%5B639070325453895400%5Deditaldeaberturaatualizado.pdf', papers:'https://unitins.br/Concursos/Publico/Home/S/ac792085061268196305091824502997',
    model:null, coverage:'Os 80 itens da primeira edição foram classificados. Os quatro programas do edital usam o mesmo caderno, corrigível com o gabarito definitivo.', seconds:180 },
  { id:'fmusp', uf:'SP', name:'FMUSP / FUVEST', group:'Faculdade de Medicina da USP', board:'FUVEST', edition:'2026/27',
    type:'institucional', format:'1ª fase objetiva de múltipla escolha com 4 alternativas',
    source:'https://www.fuvest.br/residencia-medica/', papers:'https://www.fuvest.br/residencia-medica/',
    model:'objetivo', coverage:'Quatro cadernos corrigíveis e recorte de Cirurgia em cinco edições de ingresso (2023–2027). Em 2027, o caderno está em consulta até a chave definitiva.', seconds:180 },
  { id:'psu-mg', uf:'MG', name:'PSU Minas Gerais', group:'Instituições participantes do PSU-MG', board:'AREMG', edition:'2027',
    type:'unificado', format:'Processo unificado; confira etapas e modalidades no edital da edição',
    source:'https://www.aremg.org.br/detalhes-do-processo/editais-divulgados-psu-mg-2027/2378', papers:null,
    model:null, coverage:'Base oficial cadastrada. Perfil editorial da prova ainda não calibrado.', seconds:180 },
  { id:'psu-go', uf:'GO', name:'PSU Goiás', group:'Instituições participantes do PSU-GO', board:'AREMG', edition:'2027',
    type:'unificado', format:'Acesso direto e pré-requisito têm cadernos distintos',
    source:'https://www.aremg.org.br/detalhes-do-processo/editais-divulgados-psu-go-2027/2381', papers:'https://www.ceremgoias.org.br/psu-go/2024',
    model:null, coverage:'Folha disponível para o Tipo 2 de ingresso 2024, com os resultados dos dois recursos. Não confundir com o SES-GO/Instituto Verbena nem com pré-requisito.', seconds:180 },
  { id:'acm', uf:'SC', name:'Prova ACM', group:'Instituições participantes de Santa Catarina', board:'Associação Catarinense de Medicina', edition:'2026',
    type:'unificado', format:'Acesso direto e pré-requisito; consulte os editais',
    source:'https://www.acm.org.br/prova-e-exame-residencia-medica-2026-acm/', papers:null,
    model:null, coverage:'Base oficial cadastrada. Perfil editorial da prova ainda não calibrado.', seconds:180 },
  { id:'uepa', uf:'PA', name:'PSU Pará / UEPA', group:'UEPA, Hospital Ophir Loyola, Gaspar Vianna, Santa Casa, HMUE e Sesma Belém', board:'UEPA', edition:'2027',
    type:'unificado', format:'Seleção regional unificada, com publicações por modalidade',
    source:'https://prosel.uepa.br/rm2027/', papers:'https://prosel.uepa.br/rm2026/',
    model:null, coverage:'Cinco cadernos regulares de acesso direto (2022–2026) com correção. Análise parcial: 20 questões de abertura por edição.', seconds:180 },
  { id:'uepa-supl', uf:'PA', name:'UEPA — Suplementar de Residência Médica', group:'UEPA / COREME · Belém e Santarém', board:'UEPA', edition:'2026',
    type:'institucional', format:'Grupo A de acesso direto: 50 questões de cinco alternativas, quatro horas.',
    source:'https://prosel.uepa.br/psrm2026/', papers:'https://prosel.uepa.br/psrm2026/',
    model:null, coverage:'Certame suplementar, separado do PSU regular. O caderno de acesso direto e o gabarito definitivo já podem ser usados na folha.', seconds:180 },
  { id:'amrigs', uf:'RS', name:'Prova AMB/AMRIGS', group:'Processo compartilhado por instituições de seis estados', board:'AMB / AMRIGS / Fundatec', edition:'2026',
    type:'unificado', format:'Acesso direto · 100 questões das cinco grandes áreas, quatro alternativas nos cadernos de 2022 a 2025.',
    source:'https://www.amrigs.org.br/prova/', papers:'https://www.amrigs.org.br/prova-edic-anter/',
    model:null, coverage:'Correção oficial disponível para 2022–2025. O gabarito definitivo de 2026 está no acervo. A folha aguarda o caderno correspondente.', seconds:180 },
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
  { id:'ses-go', uf:'GO', name:'SES-GO — Residência Médica', group:'Secretaria de Estado da Saúde de Goiás e unidades participantes', board:'UFG / Instituto Verbena', edition:'2027',
    type:'unificado', format:'Acesso direto: 100 questões, quatro alternativas e quatro horas nos cinco editais conferidos.',
    source:'https://sistemas.institutoverbena.ufg.br/2027/coreme-ses/', papers:'https://sistemas.institutoverbena.ufg.br/2027/coreme-ses/sistema/provas_gabaritos/Provas_gabaritos_preliminares_COREME_SES-2027.html',
    model:null, coverage:'Cadernos corrigíveis de 2022 a 2026. Em 2027, o caderno Tipo A está em consulta, sem correção até a publicação da chave definitiva. O SES-GO não é o processo PSU-GO da AGRM.', seconds:180 },
  { id:'ses-df', uf:'DF', name:'SES-DF — Residência Médica', group:'Secretaria de Saúde do Distrito Federal / ESP-DF', board:'IADES', edition:'2026',
    type:'unificado', format:'No ingresso 2024, os dois cadernos verificados têm 100 questões, quatro alternativas e quatro horas.',
    source:'https://www.iades.com.br/inscricao/ProcessoSeletivo.aspx?id=6cd9442a18', papers:'https://www.iades.com.br/inscricao/ProcessoSeletivo.aspx?id=73e05dc0b0',
    model:null, coverage:'Em 2024, a prova regular RM-1 Tipo A e a de vagas remanescentes RM-2 Tipo U são processos distintos. O caderno regular de 2026 está no Ambiente do Candidato. Gabarito separado não habilita correção.', seconds:180 },
  { id:'resmed-ce', uf:'CE', name:'PSU-RESMED/CE — Ceará', group:'PSU Ceará / Residência Médica', board:'UFC / ARES', edition:'2024.2',
    type:'unificado', format:'Na aplicação suplementar de 2024.2, o acesso direto teve 20 questões, quatro alternativas e duas horas.',
    source:'https://www.resmedceara.ufc.br/ares/wp-content/uploads/2024/03/2o-PSU-RESMED-%E2%80%93-2024-EDITAL-No-012024-%E2%80%93-ACESSO-DIRETO-Retificado-na-data-de-16032024.pdf#page=1', papers:'https://www.resmedceara.ufc.br/ares/psu-resmed-ce-2024-acesso-direto-extra',
    model:null, coverage:'Um caderno suplementar com correção pós-recursos e classificação das 20 questões. A seleção regular de 2024 tem outro caderno e ainda não tem correção habilitada.', seconds:360 },
  { id:'hmtj', uf:'MG', name:'HMTJ — Juiz de Fora', group:'Hospital e Maternidade Therezinha de Jesus / COREME', board:'HMTJ (seleções próprias verificadas)', edition:'2025',
    type:'institucional', format:'Cadernos próprios de acesso direto de 2024 e 2025: 100 questões, quatro alternativas, 4h30.',
    source:'https://hmtj.org.br/wp-content/uploads/2024/11/EDITAL-PARA-O-PROCESSO-SELETIVO-DE-RESIDENCIA-MEDICA-2025.pdf', papers:'https://hmtj.org.br/residencia-medica/provas-realizadas/',
    model:null, coverage:'Duas provas regulares (2024 e 2025) e uma aplicação específica para Dermatologia (2024), cada uma com chave própria. Quando o hospital adere ao PSU-MG, o edital não equivale a outra prova do hospital.', seconds:162 },
  { id:'hcpa', uf:'RS', name:'HCPA — Porto Alegre', group:'Hospital de Clínicas de Porto Alegre / COREME', board:'HCPA / FundMed', edition:'2027',
    type:'institucional', format:'Prova regular de acesso direto: 100 questões, quatro alternativas e até cinco horas nas edições verificadas.',
    source:'https://fundmed.org.br/evento/residencia-medica-hcpa-2027/', papers:'https://fundmed.org.br/residencias/',
    model:null, coverage:'Cinco edições regulares de ingresso, 2023–2027, e a edição histórica de 2022. Não inclui provas multiprofissionais, suplementares, de pré-requisito ou de outros processos.', seconds:180 },
  { id:'unicamp', uf:'SP', name:'Unicamp / FCM — Campinas', group:'Faculdade de Ciências Médicas da Unicamp / COREME', board:'FCM / Comvest', edition:'2027',
    type:'institucional', format:'Acesso direto: múltipla escolha pela manhã e dissertativa à tarde em 2022–2023. De 2024 a 2027, respostas curtas de manhã e à tarde.',
    source:'https://intranet.fcm.unicamp.br/editais/residencia-medica', papers:'https://www.comvest.unicamp.br/residenciamedica/provas.html',
    model:null, coverage:'Cinco edições recentes de ingresso (2023–2027) e 2022 histórica. Folha automática disponível apenas para o Tipo W de múltipla escolha de 2022 e 2023. As provas abertas têm caderno e espelho oficiais para autocorreção.', seconds:180 },
  { id:'hcfmrp', uf:'SP', name:'USP Ribeirão Preto / HCFMRP', group:'Hospital das Clínicas da Faculdade de Medicina de Ribeirão Preto / COREME', board:'HCFMRP-USP / COREME', edition:'2027',
    type:'institucional', format:'Acesso direto: prova teórica com 100 questões de quatro alternativas e quatro horas, nos ingressos de 2026 e 2027.',
    source:'https://extranet.hcrp.usp.br/novorh/ListaArquivos.aspx?edital=3650&s=3', papers:'https://extranet.hcrp.usp.br/novorh/ListaArquivos.aspx?edital=3650&s=3&area=4',
    model:null, coverage:'Duas provas próprias corrigíveis (2026 e 2027). No arquivo público de 2023 a 2025 e no histórico de 2022, localizamos gabaritos retificados, mas não os cadernos correspondentes. Não é a seleção FMUSP/FUVEST.', seconds:144 },
  { id:'abaem', uf:'BA', name:'ABAEM / CEREM-BA — seleção regular', group:'Processo Seletivo Unificado de Residência Médica da Bahia · SUS-BA', board:'Strix Educação', edition:'2027',
    type:'unificado', format:'Acesso direto, 2026.1: 45 questões de múltipla escolha e 30 de resposta curta.',
    source:'https://strixeducacao.com.br/evento/abaem-processo-seletivo-unificado-de-residencia-medica-bahia-2027/', papers:'https://strixeducacao.com.br/evento/processo-seletivo-unificado-de-residencia-medica-bahia-2026/',
    model:null, coverage:'Cinco edições regulares de ingresso (2023–2027) catalogadas. A edição 2026.1 tem as 45 questões de múltipla escolha classificadas e folha corrigível. As outras edições estão em consulta.', seconds:180 },
  { id:'abaem-supl', uf:'BA', name:'ABAEM / CEREM-BA — seleção suplementar', group:'Processo Seletivo Unificado de Residência Médica da Bahia · vagas suplementares', board:'Strix Educação', edition:'2026.2',
    type:'unificado', format:'Acesso direto, 2026.2: folha para as 45 questões de múltipla escolha.',
    source:'https://strixeducacao.com.br/evento/abaem-processo-seletivo-unificado-de-residencia-medica-bahia-2026-2/', papers:'https://strixeducacao.com.br/evento/abaem-processo-seletivo-unificado-de-residencia-medica-bahia-2026-2/',
    model:null, coverage:'As 45 objetivas da edição 2026.2 foram classificadas e têm correção. Os suplementos da CEREM-BA 2024.2 e 2025.2 estão em consulta.', seconds:180 },
  { id:'fundhacre', uf:'AC', name:'FUNDHACRE — Residência Médica do Acre', group:'Fundação Hospital Estadual do Acre / SESACRE', board:'COREME / FUNDHACRE', edition:'2027',
    type:'institucional', format:'A seleção local usa nota do ENARE/Enamed no acesso direto dos ingressos 2026 e 2027; não é outro caderno.',
    source:'https://estado.ac.gov.br/acre/chamadas-publicas-e-editais/', papers:null,
    model:null, coverage:'Editais de 2022 a 2027 e gabaritos pós-recursos de 2022, 2023 e 2025. Os cadernos locais correspondentes não foram confirmados. Uso da nota Enamed em seleção própria não significa constar no Anexo I da FGV.', seconds:180 },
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
