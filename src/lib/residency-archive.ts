import { publicOfficialSheets } from './official-sheets-data';
import { amrigsAnnex, susSp2024Annex, sesGo2022Annex } from './residency-participants';
type ArchiveRow = {exam:string;year:number;edition:string;notes:string;link:string;kind:'prova'|'edital'|'gabarito'|'acervo'|'anexo'|'retificacao'};
const enareRoot='https://www.gov.br/hubrasil/pt-br/ensino-e-pesquisa/exame-nacional-de-residencia-enare/edicoes-anteriores';
const enamed='https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enamed/provas-e-gabaritos';
const archiveFuvest='https://www.fuvest.br/residencia-medica-provas-gabarito/';
export const residencyArchive: readonly ArchiveRow[] = [
  {exam:'enare',year:2026,edition:'2026/27',kind:'acervo',link:enamed+'/2026-1',notes:'Enamed: provas e gabaritos definitivos publicados pelo Inep. Aplicação regular e reaplicação aparecem separadas.'},
  {exam:'enare',year:2025,edition:'2025/26',kind:'acervo',link:enamed+'/2025-1',notes:'Enamed: acervo do Inep de 2025. Não confundir com os cadernos de pré-requisito do Enare.'},
  {exam:'enare',year:2024,edition:'2024/25',kind:'acervo',link:enareRoot+'/2024-2025/area-do-candidato',notes:'Enare/Ebserh com FGV; a página reúne o edital e o atalho a provas e gabaritos.'},
  {exam:'enare',year:2023,edition:'2023/24',kind:'acervo',link:enareRoot+'/2023-2024/provas',notes:'Cadernos de acesso direto identificados separadamente dos demais grupos.'},
  {exam:'enare',year:2022,edition:'2022/23',kind:'acervo',link:enareRoot+'/2022-2023/provas',notes:'Cadernos e gabaritos; versões de um caderno não são provas adicionais para análise de frequência.'},
  {exam:'fmusp',year:2026,edition:'Ingresso 2027',kind:'acervo',link:archiveFuvest,notes:'Edital 02/2026; escolha o grupo de acesso direto e confira retificações.'},
  {exam:'fmusp',year:2025,edition:'Ingresso 2026',kind:'acervo',link:'https://www.fuvest.br/acervo-residencia-coreme-sp-2026/',notes:'Acervo da seleção regular com provas e gabaritos da primeira fase.'},
  {exam:'fmusp',year:2024,edition:'Ingresso 2025',kind:'acervo',link:'https://www.fuvest.br/acervo-residencia-coreme-sp-2025/',notes:'Acervo da seleção regular.'},
  {exam:'fmusp',year:2023,edition:'Ingresso 2024',kind:'acervo',link:'https://www.fuvest.br/acervo-residencia-coreme-sp-2024/',notes:'Acervo com provas e gabaritos retificados.'},
  {exam:'fmusp',year:2022,edition:'Ingresso 2023',kind:'acervo',link:'https://www.fuvest.br/acervo-residencia-coreme-sp-2023/',notes:'Acervo de provas e gabaritos por grupo de seleção.'},
  {exam:'palmas',year:2026,edition:'2026/27',kind:'edital',link:'https://diariooficial.palmas.to.gov.br/media/diario/4077-23-11-2026-22-33-19.pdf#page=27',notes:'Edital da Escola de Saúde Pública de Palmas: 20 questões por área.'},
  {exam:'palmas',year:2026,edition:'2025/26',kind:'prova',link:'https://fesp.palmas.to.gov.br/documents/f1ee12cfa31a5e3edd56c37762c854a8.pdf',notes:'Caderno publicado pela Escola de Saúde Pública de Palmas.'},
  {exam:'palmas',year:2025,edition:'2025/26',kind:'edital',link:'https://fesp.palmas.to.gov.br/documents/c864214af6f370241c55ca85559da917.pdf',notes:'Edital da seleção municipal com ingresso em 2026; confira retificações no processo.'},
  {exam:'psu-mg',year:2026,edition:'Ingresso 2027',kind:'gabarito',link:'https://www.aremg.org.br/detalhes-do-processo/gabarito-preliminar-de-prova--psu-mg-2027/2415',notes:'Publicação preliminar, não usar como gabarito definitivo.'},
  {exam:'psu-mg',year:2025,edition:'Ingresso 2026',kind:'gabarito',link:'https://www.aremg.org.br/detalhes-do-processo/aremg-divulga-gabarito-preliminar-de-prova--psu-mg-2026/2061',notes:'Publicação preliminar, com prova geral e pré-requisitos rotulados.'},
  {exam:'psu-go',year:2026,edition:'Ingresso 2027',kind:'gabarito',link:'https://www.aremg.org.br/detalhes-do-processo/gabarito-preliminar-de-prova--psu-go-2027/2420',notes:'Publicação preliminar, com tipos distintos de provas.'},
  {exam:'acm',year:2026,edition:'Edição 2026',kind:'edital',link:'https://www.acm.org.br/prova-e-exame-residencia-medica-2026-acm/',notes:'Portal oficial com as publicações da edição.'},
  {exam:'acm',year:2025,edition:'Edição 2025',kind:'acervo',link:'https://sc.acm.org.br/prova-e-exame-residencia-medica-acm/',notes:'Arquivo oficial das publicações da edição.'},
  {exam:'uepa',year:2026,edition:'Ingresso 2027',kind:'edital',link:'https://prosel.uepa.br/rm2027/',notes:'Edital e documentação do processo unificado do Pará.'},
  {exam:'uepa',year:2026,edition:'Ingresso 2026',kind:'acervo',link:'https://prosel.uepa.br/rm2026/',notes:'Publicações por modalidade, incluindo cadernos/gabaritos.'},
  {exam:'uepa',year:2022,edition:'Ingresso 2022',kind:'acervo',link:'https://daa.uepa.br/3327/',notes:'Acervo do edital, provas e gabaritos do PSU 2022.'},
  {exam:'uepa',year:2023,edition:'Ingresso 2023',kind:'acervo',link:'https://daa.uepa.br/processo-seletivo-unificado-para-os-programas-de-residencia-medica-do-estado-do-para-2023/',notes:'Acervo do edital e da prova de acesso direto do PSU 2023.'},
  {exam:'uepa',year:2024,edition:'Ingresso 2024',kind:'acervo',link:'https://daa.uepa.br/processo-seletivo-unificado-para-os-programas-de-residencia-medica-do-estado-do-para-2024/',notes:'Acervo do edital e da prova de acesso direto do PSU 2024.'},
  {exam:'uepa',year:2025,edition:'Ingresso 2025',kind:'acervo',link:'https://prosel.uepa.br/rm2025/',notes:'Processo regular de acesso direto e pré-requisito; não confundir com o suplementar.'},
  ...publicOfficialSheets().flatMap((sheet):ArchiveRow[] => [
    {exam:sheet.exam,year:Number(sheet.edition),edition:sheet.edition,kind:'prova',link:sheet.paper,notes:sheet.paperFile ? 'ZIP da banca. Abra o arquivo '+sheet.paperFile : sheet.exam==='fmusp'?sheet.title:'Caderno de acesso direto.'},
    {exam:sheet.exam,year:Number(sheet.edition),edition:sheet.edition,kind:'gabarito',link:sheet.answerSource,notes:(sheet.exam==='sus-sp'||sheet.exam==='psu-go')?sheet.answerSourceLabel:sheet.exam==='fmusp'?sheet.title:'Gabarito definitivo de acesso direto.'},
  ]),
  {exam:'amrigs',year:2026,edition:'2026',kind:'acervo',link:'https://www.amrigs.org.br/prova/',notes:'Publicações, cadernos e gabaritos preliminares da edição. Sem correção no Hub enquanto não houver gabarito definitivo conferido.'},
  {exam:'amrigs',year:2026,edition:'2026',kind:'anexo',link:amrigsAnnex,notes:'Anexo VI: instituições e especialidades de acesso direto em primeira oportunidade, atualizado em 23/11/2026.'},
  {exam:'enare',year:2024,edition:'2024/25',kind:'retificacao',link:'https://www.gov.br/hubrasil/pt-br/ensino-e-pesquisa/exame-nacional-de-residencia-enare/edicoes-anteriores/2024-2025/anexos-residencia-medica/Comunicadoanulacaomedica_retiricado.pdf',notes:'Retificação posterior ao primeiro gabarito definitivo: questão 17 no Tipo 2.'},
  {exam:'enare',year:2023,edition:'2023/24',kind:'prova',link:enareRoot+'/2023-2024/provas/area-medica/programa-de-residencia-com-acesso-direto-todos-os-programas-t361-tipo-1.pdf/view',notes:'Caderno Tipo 1 de acesso direto de 2023; gabarito arquivado com o caderno é preliminar.'},
  {exam:'enare',year:2022,edition:'2022/23',kind:'prova',link:enareRoot+'/2022-2023/provas/area-medica/prm-acesso-direto-todas-as-areas-t361-tipo-1.pdf/view',notes:'Caderno Tipo 1 de acesso direto de 2022; gabarito arquivado com o caderno é preliminar.'},
  ...[2022,2023,2024,2025].map((year):ArchiveRow=>({exam:'amp',year,edition:`Ingresso ${year+1}`,kind:'edital',link:`https://ucamp.org.br/pdf/editais/edital-${year}.pdf`,notes:'Edital arquivado no portal UCAMP. As instituições podem variar por edição.'})),
  {exam:'amp',year:2026,edition:'Ingresso 2027',kind:'edital',link:'https://ucamp.org.br/residencia-medica/531',notes:'Edital do Exame AMP de 2026; consulte retificações no portal.'},
  {exam:'fmusp',year:2026,edition:'Ingresso 2027',kind:'prova',link:'https://www.fuvest.br/wp-content/uploads/rm2027-prova-AD1-areasbasicas-acessodireto.pdf',notes:'Grupo AD1; caderno oficial, sem correção no Hub até conferir o gabarito definitivo.'},
  {exam:'amp',year:2026,edition:'Ingresso 2027',kind:'acervo',link:'https://ucamp.org.br/residencia-medica/539',notes:'Prova Geral, provas específicas e publicações oficiais da edição.'},

  {exam:'sus-sp',year:2022,edition:'Ingresso 2022',kind:'edital',link:'https://ses.saude.sp.gov.br/resources/crh/gsdrh/doe01-12-2021pp125-130residenciamedica.pdf',notes:'Abertura publicada no Diário Oficial do Estado.'},
  {exam:'sus-sp',year:2023,edition:'Ingresso 2023',kind:'edital',link:'https://saude.sp.gov.br/resources/crh/gsdrh/residencia-medica-cerm/ses-sp_rm_2023_edital_1_abertura11.pdf',notes:'Edital Quadrix e SES-SP; o cronograma foi retificado posteriormente.'},
  {exam:'sus-sp',year:2024,edition:'Ingresso 2024',kind:'edital',link:'https://quadrix.org.br/uploads/861/concursos/1129/anexos/3a35d987fe95b984adf9fca64df63da3.pdf',notes:'Edital de abertura atualizado.'},
  {exam:'sus-sp',year:2024,edition:'Ingresso 2024',kind:'anexo',link:susSp2024Annex,notes:'Lista oficial de instituições e programas de ingresso 2024; não vale automaticamente para outros anos.'},
  {exam:'sus-sp',year:2026,edition:'Ingresso 2026',kind:'edital',link:'https://doe.sp.gov.br/executivo/secretaria-da-saude/selecao-publica-para-residencia-medica-2026-2025093014341061374382',notes:'Edital oficial de ingresso 2026 organizado pela Vunesp.'},
  {exam:'sus-sp',year:2026,edition:'Ingresso 2026',kind:'retificacao',link:'https://documento.vunesp.com.br/documento/stream/NzU5MTQ4OA%3D%3D#page=1',notes:'Recursos oficiais do código 001, versão 1: anulações das questões 4, 21, 23 e 36.'},

  {exam:'ses-go',year:2022,edition:'Ingresso 2022',kind:'edital',link:'https://centrodeselecao.ufg.br/2022/coreme-ses/sistema/arquivos/editais/EDITAL_ABERTURA_COREME_SES_2022_retificado_n4.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2023,edition:'Ingresso 2023',kind:'edital',link:'https://goias.gov.br/saude/wp-content/uploads/sites/34/2022/09/Edital-18-aa2.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2024,edition:'Ingresso 2024',kind:'edital',link:'https://sistemas.institutoverbena.ufg.br/2024/coreme-ses/sistema/arquivos/anexos/EDITAL_ABERTURA_COMPILADO.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2025,edition:'Ingresso 2025',kind:'edital',link:'https://sistemas.institutoverbena.ufg.br/2025/coreme-ses/sistema/arquivos/editais/EDITAL_CONSOLIDADE_COREME_2025_EC6.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2026,edition:'Ingresso 2026',kind:'edital',link:'https://sistemas.institutoverbena.ufg.br/2026/coreme-ses/sistema/arquivos/editais/EDITAL_CONSOLIDADO_COREMEEC12026.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2022,edition:'Ingresso 2022',kind:'anexo',link:sesGo2022Annex,notes:'Lista das sete unidades da edição, publicada pelo Governo de Goiás.'},
  {exam:'psu-go',year:2024,edition:'Ingresso 2024',kind:'acervo',link:'https://www.ceremgoias.org.br/psu-go/2024',notes:'Cadernos e documentação do PSU-GO/AGRM, distinto do SES-GO.'},
  {exam:'psu-go',year:2024,edition:'Ingresso 2024',kind:'retificacao',link:'https://www.galaxcms.com.br/up_crud_comum/601/AlteracaodeGabaritoaposrecurso-PSUGoias2024-20231220093957.pdf',notes:'Primeira análise. Para o Tipo 2, 55, 58, 86 e 100 foram anuladas; Q81 foi alterada antes de ser anulada na revisão final.'},
  {exam:'psu-go',year:2024,edition:'Ingresso 2024',kind:'retificacao',link:'https://www.galaxcms.com.br/up_crud_comum/601/AlteracaofinaldeGabaritoaposfinalizacaoderecurso-PSUGO2024-20231229141416.pdf',notes:'Resultado após recursos finais: acrescenta Q18 e Q81 entre as anuladas do Tipo 2.'},

  ...([
    [2022,'https://www.upenet.com.br/concursos/22_Residencia%20Medica/RM_22_Provas_Gab.html'],
    [2023,'https://www.upenet.com.br/concursos/23_Resid_Med/RM_23_Provas_Gab.html'],
    [2024,'https://www.upenet.com.br/concursos/24_Resid_Med/'],
    [2025,'https://www.upenet.com.br/concursos/25_RED_MED/'],
    [2026,'https://www.upenet.com.br/concursos/2026/26_RED_MED/'],
  ] as const).map(([year,link]):ArchiveRow=>({exam:'sus-pe',year,edition:`Ingresso ${year}`,kind:'acervo',link,notes:'Arquivo oficial do processo principal. Ano de ingresso pode diferir do ano em que a prova foi aplicada.'})),
];
export const archiveLabels = {prova:'Caderno de prova',edital:'Edital',gabarito:'Gabarito',acervo:'Publicações da edição',anexo:'Anexo institucional',retificacao:'Retificação oficial'};
