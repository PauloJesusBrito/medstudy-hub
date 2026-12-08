import fmusp2027 from './official-data/fmusp-2027-ad-meta.json';
import { publicOfficialSheets } from './official-sheets-data';
import { amrigsAnnex, susSp2024Annex, sesGo2022Annex } from './residency-participants';
import hcfmrpArchive from './official-data/hcfmrp-2022-2027-documentos.json';
import unicampOpen from './official-data/unicamp-2022-2027-respostas-abertas.json';
import palmasArchive from './official-data/palmas-2022-2027-documentos.json';
import uespiArchive from './official-data/uespi-documentos.json';
import sesPbArchive from './official-data/ses-pb-documentos.json';
import abaemArchive from './official-data/abaem-ba-documentos.json';
import rnArchive from './official-data/rn-uern-lmecc-documentos.json';
import esArchive from './official-data/es-unesc-emescam-documentos.json';
import uerjArchive from './official-data/uerj-2024-2027-documentos.json';
import sesRjArchive from './official-data/ses-rj-2022-2027-documentos.json';
import uemaArchive from './official-data/uema-documentos.json';
import prmmtArchive from './official-data/prmmt-documentos.json';
import jpArchive from './official-data/pb-joao-pessoa-documentos.json';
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
  {exam:'psu-mg',year:2026,edition:'Ingresso 2027',kind:'gabarito',link:'https://www.aremg.org.br/detalhes-do-processo/gabarito-preliminar-de-prova--psu-mg-2027/2415',notes:'Publicação preliminar, não usar como gabarito definitivo.'},
  {exam:'psu-mg',year:2025,edition:'Ingresso 2026',kind:'gabarito',link:'https://www.aremg.org.br/detalhes-do-processo/aremg-divulga-gabarito-preliminar-de-prova--psu-mg-2026/2061',notes:'Publicação preliminar, com prova geral e pré-requisitos rotulados.'},
  {exam:'psu-go',year:2026,edition:'Ingresso 2027',kind:'gabarito',link:'https://www.aremg.org.br/detalhes-do-processo/gabarito-preliminar-de-prova--psu-go-2027/2420',notes:'Publicação preliminar, com tipos distintos de provas.'},
  {exam:'acm',year:2026,edition:'Edição 2026',kind:'edital',link:'https://www.acm.org.br/prova-e-exame-residencia-medica-2026-acm/',notes:'Portal oficial com as publicações da edição.'},
  {exam:'acm',year:2025,edition:'Edição 2025',kind:'acervo',link:'https://sc.acm.org.br/prova-e-exame-residencia-medica-acm/',notes:'Arquivo oficial das publicações da edição.'},
  {exam:'uepa',year:2026,edition:'Ingresso 2027',kind:'edital',link:'https://prosel.uepa.br/rm2027/',notes:'Grupo A: 100 questões nas cinco áreas básicas. Prova em 17/01/2027 e gabarito definitivo previsto para 05/02/2027, segundo o cronograma do edital; confira as atualizações no portal.'},
  {exam:'uepa',year:2026,edition:'Ingresso 2026',kind:'acervo',link:'https://prosel.uepa.br/rm2026/',notes:'Publicações por modalidade, incluindo cadernos/gabaritos.'},
  {exam:'uepa',year:2022,edition:'Ingresso 2022',kind:'acervo',link:'https://daa.uepa.br/3327/',notes:'Acervo do edital, provas e gabaritos do PSU 2022.'},
  {exam:'uepa',year:2023,edition:'Ingresso 2023',kind:'acervo',link:'https://daa.uepa.br/processo-seletivo-unificado-para-os-programas-de-residencia-medica-do-estado-do-para-2023/',notes:'Acervo do edital e da prova de acesso direto do PSU 2023.'},
  {exam:'uepa',year:2024,edition:'Ingresso 2024',kind:'acervo',link:'https://daa.uepa.br/processo-seletivo-unificado-para-os-programas-de-residencia-medica-do-estado-do-para-2024/',notes:'Acervo do edital e da prova de acesso direto do PSU 2024.'},
  {exam:'uepa',year:2025,edition:'Ingresso 2025',kind:'acervo',link:'https://prosel.uepa.br/rm2025/',notes:'Processo regular de acesso direto e pré-requisito; não confundir com o suplementar.'},
  ...(hcfmrpArchive as ArchiveRow[]),
  ...(abaemArchive as ArchiveRow[]),
  ...(sesPbArchive as ArchiveRow[]),
  ...(uespiArchive as ArchiveRow[]),
  ...(palmasArchive as ArchiveRow[]),
  ...(rnArchive as ArchiveRow[]),
  ...(esArchive as ArchiveRow[]),
  ...(uerjArchive as ArchiveRow[]),
  ...(sesRjArchive as ArchiveRow[]),
  ...(uemaArchive as ArchiveRow[]),
  ...(jpArchive as ArchiveRow[]),
  ...(prmmtArchive as ArchiveRow[]),
  ...unicampOpen.flatMap((session):ArchiveRow[]=>[
   {exam:'unicamp',year:session.year,edition:session.year+' · '+session.turn,kind:'prova',link:session.paper,notes:session.format+' · '+session.questions+' questões · 4h no edital/caderno.'},
   {exam:'unicamp',year:session.year,edition:session.year+' · '+session.turn,kind:'gabarito',link:session.key,notes:'Respostas esperadas (autocorreção). '+session.note},
  ]),
  ...publicOfficialSheets().flatMap((sheet):ArchiveRow[] => [
    {exam:sheet.exam,year:Number(sheet.edition),edition:sheet.exam==='resmed-ce'?'2024.2 · suplementar':sheet.exam==='hmtj'?sheet.title:sheet.exam==='abaem'?'2026.1 · regular':sheet.exam==='abaem-supl'?'2026.2 · suplementar':sheet.exam==='uespi-supl'?'2026 · suplementar':sheet.exam==='uern'&&sheet.edition==='2021'?'2021 · histórica':sheet.edition,kind:'prova',link:sheet.paper,notes:sheet.paperFile ? 'ZIP da banca. Abra o arquivo '+sheet.paperFile : sheet.exam==='fmusp'?sheet.title:'Caderno de acesso direto.'},
    {exam:sheet.exam,year:Number(sheet.edition),edition:sheet.exam==='resmed-ce'?'2024.2 · suplementar':sheet.exam==='hmtj'?sheet.title:sheet.exam==='abaem'?'2026.1 · regular':sheet.exam==='abaem-supl'?'2026.2 · suplementar':sheet.exam==='uespi-supl'?'2026 · suplementar':sheet.exam==='uern'&&sheet.edition==='2021'?'2021 · histórica':sheet.edition,kind:'gabarito',link:sheet.answerSource,notes:(sheet.exam==='sus-sp'||sheet.exam==='psu-go'||sheet.exam==='ses-df'||sheet.exam==='hcfmrp'||sheet.exam==='ses-pb'||sheet.exam==='palmas'||sheet.exam==='uern'||sheet.exam==='lmecc'||sheet.exam==='resmed-ce-regular'||sheet.exam==='uerj'||sheet.exam==='ses-rj')?sheet.answerSourceLabel:sheet.exam==='fmusp'?sheet.title:'Gabarito definitivo de acesso direto.'},
  ]),
  {exam:'uepa-supl',year:2026,edition:'Suplementar 2026',kind:'prova',link:'https://prosel.uepa.br/wp-content/uploads/PSS_RM_2026_Boletim_Grupo-B-Cirurgia-Geral-2026-.pdf',notes:'Grupo B, pré-requisito em Cirurgia Geral ou área cirúrgica básica. Este documento não pertence ao Grupo A de acesso direto.'},
  {exam:'uepa-supl',year:2026,edition:'Suplementar 2026',kind:'gabarito',link:'https://prosel.uepa.br/wp-content/uploads/Grupo-B_GABDEF_Cirurgia-Geral_-PSSRM_UEPA_2026.pdf',notes:'Grupo B, pré-requisito em Cirurgia Geral ou área cirúrgica básica. Este documento não pertence ao Grupo A de acesso direto.'},
  {exam:'uepa-supl',year:2026,edition:'Suplementar 2026',kind:'prova',link:'https://prosel.uepa.br/wp-content/uploads/PSS_RM_2026_Boletim_Grupo-H-Cirurgia-de-mao.pdf',notes:'Grupo H, pré-requisito em Cirurgia Plástica ou Ortopedia e Traumatologia. Este documento não pertence ao Grupo A de acesso direto.'},
  {exam:'uepa-supl',year:2026,edition:'Suplementar 2026',kind:'gabarito',link:'https://prosel.uepa.br/wp-content/uploads/Grupo-H_GABDEF_Cirurgia-Geral_-PSSRM_UEPA_2026.pdf',notes:'Grupo H, pré-requisito em Cirurgia Plástica ou Ortopedia e Traumatologia. Este documento não pertence ao Grupo A de acesso direto.'},
  {"exam":"unitins","year":2026,"edition":"Ingresso 2026","kind":"edital","link":"https://unitins.br/Concursos/download/arquivos/%5B639070325453895400%5Deditaldeaberturaatualizado.pdf","notes":"Seleção Unitins/SES-TO. A Unitins forma; o Hospital Regional de Augustinópolis executa os programas. Item 17.6: ponto para todos nas anuladas."},
  {"exam":"unitins","year":2026,"edition":"Ingresso 2026","kind":"acervo","link":"https://unitins.br/Concursos/Publico/Home/S/ac792085061268196305091824502997","notes":"Portal do processo seletivo estadual; não confundir com FESP/ESPP de Palmas ou com os editais multiprofissionais."},
  {exam:'uepa-supl',year:2026,edition:'Suplementar 2026',kind:'edital',link:'https://prosel.uepa.br/psrm2026/',notes:'Edital 35/2026 e atualizações. Acesso direto e pré-requisitos têm cadernos diferentes; não confundir com o PSU regular.'},
  {exam:'amrigs',year:2026,edition:'2026',kind:'acervo',link:'https://www.amrigs.org.br/prova/',notes:'Portal da edição. Acesso direto com 100 itens A–D e cinco horas; a folha de 2026 aguarda o caderno correspondente.'},
  {exam:'amrigs',year:2026,edition:'2026',kind:'gabarito',link:'https://concursos-publicacoes.s3.amazonaws.com/1111/publico/1111_Edital_24-2026_GabaritosDefinitivosdasProvasTO-AcessoDiretoeAutoavaliaAAo_6b1713771fabd.pdf?idpub=511372#page=51',notes:'Gabarito definitivo de acesso direto (Anexo II do Edital 24/2026), com as anulações 57 e 74. Não é a chave de pré-requisito.'},
  {exam:'amrigs',year:2026,edition:'2026',kind:'anexo',link:amrigsAnnex,notes:'Anexo VI: instituições e especialidades de acesso direto em primeira oportunidade, atualizado em 23/11/2026.'},
  {exam:'enare',year:2024,edition:'2024/25',kind:'retificacao',link:'https://www.gov.br/hubrasil/pt-br/ensino-e-pesquisa/exame-nacional-de-residencia-enare/edicoes-anteriores/2024-2025/anexos-residencia-medica/Comunicadoanulacaomedica_retiricado.pdf',notes:'Retificação posterior ao primeiro gabarito definitivo: questão 17 no Tipo 2.'},
  {exam:'enare',year:2023,edition:'2023/24',kind:'prova',link:enareRoot+'/2023-2024/provas/area-medica/programa-de-residencia-com-acesso-direto-todos-os-programas-t361-tipo-1.pdf/view',notes:'Caderno Tipo 1 de acesso direto de 2023; gabarito arquivado com o caderno é preliminar.'},
  {exam:'enare',year:2022,edition:'2022/23',kind:'prova',link:enareRoot+'/2022-2023/provas/area-medica/prm-acesso-direto-todas-as-areas-t361-tipo-1.pdf/view',notes:'Caderno Tipo 1 de acesso direto de 2022; gabarito arquivado com o caderno é preliminar.'},
  ...[2022,2023,2024,2025].map((year):ArchiveRow=>({exam:'amp',year,edition:`Ingresso ${year+1}`,kind:'edital',link:`https://ucamp.org.br/pdf/editais/edital-${year}.pdf`,notes:'Edital arquivado no portal UCAMP. As instituições podem variar por edição.'})),
  {exam:'amp',year:2026,edition:'Ingresso 2027',kind:'edital',link:'https://ucamp.org.br/residencia-medica/531',notes:'Edital do Exame AMP de 2026; consulte retificações no portal.'},
  ...Object.entries(fmusp2027.types).map(([type,link]):ArchiveRow=>({exam:'fmusp',year:fmusp2027.year,edition:'Ingresso 2027',kind:'prova',link,notes:`Caderno ${type} de acesso direto; versão da mesma prova, não uma edição diferente. ${type==='AD1'?'Classificação completa no Hub.':'Disponível para consulta.'}`})),
  {exam:'fmusp',year:fmusp2027.year,edition:'Ingresso 2027',kind:'gabarito',link:fmusp2027.preliminary,notes:'Gabarito preliminar oficial das três versões. Não usado para corrigir no Hub.'},
  {exam:'amp',year:2026,edition:'Ingresso 2027',kind:'acervo',link:'https://ucamp.org.br/residencia-medica/539',notes:'Prova Geral, provas específicas e publicações oficiais da edição.'},

  {exam:'sus-sp',year:2022,edition:'Ingresso 2022',kind:'edital',link:'https://ses.saude.sp.gov.br/resources/crh/gsdrh/doe01-12-2021pp125-130residenciamedica.pdf',notes:'Abertura publicada no Diário Oficial do Estado.'},
  {exam:'sus-sp',year:2023,edition:'Ingresso 2023',kind:'edital',link:'https://saude.sp.gov.br/resources/crh/gsdrh/residencia-medica-cerm/ses-sp_rm_2023_edital_1_abertura11.pdf',notes:'Edital Quadrix e SES-SP; o cronograma foi retificado posteriormente.'},
  {exam:'sus-sp',year:2024,edition:'Ingresso 2024',kind:'edital',link:'https://quadrix.org.br/uploads/861/concursos/1129/anexos/3a35d987fe95b984adf9fca64df63da3.pdf',notes:'Edital de abertura atualizado.'},
  {exam:'sus-sp',year:2024,edition:'Ingresso 2024',kind:'anexo',link:susSp2024Annex,notes:'Lista oficial de instituições e programas de ingresso 2024; não vale automaticamente para outros anos.'},
  {exam:'sus-sp',year:2026,edition:'Ingresso 2026',kind:'edital',link:'https://doe.sp.gov.br/executivo/secretaria-da-saude/selecao-publica-para-residencia-medica-2026-2025093014341061374382',notes:'Edital oficial de ingresso 2026 organizado pela Vunesp.'},
  {exam:'sus-sp',year:2026,edition:'Ingresso 2026',kind:'retificacao',link:'https://documento.vunesp.com.br/documento/stream/NzU5MTQ4OA%3D%3D#page=1',notes:'Recursos oficiais do código 001, versão 1: anulações das questões 4, 21, 23 e 36.'},

  {"exam":"ses-go","year":2027,"edition":"Ingresso 2027","kind":"edital","link":"https://sistemas.institutoverbena.ufg.br/2027/coreme-ses/sistema/arquivos/editais/EDITAL_DE_ABERTURA_COREME_SES_2027_CONSOLIDADO_PELO_EDITAL_COMPLEMENTAR_01_26.pdf","notes":"Edital 24/2026 consolidado; Anexo II para vagas por unidade e Anexo I para cronograma."},
  {"exam":"ses-go","year":2027,"edition":"Ingresso 2027","kind":"prova","link":"https://sistemas.institutoverbena.ufg.br/2027/coreme-ses/sistema/provas_gabaritos/provas/Areas_Basicas_e_Especialidades_de_Acesso_Direto_R1_-_Tipo_A.pdf","notes":"Acesso direto R1 Tipo A, 100 itens A–D, quatro horas. Este é o caderno classificado no Hub."},
  {"exam":"ses-go","year":2027,"edition":"Ingresso 2027","kind":"prova","link":"https://sistemas.institutoverbena.ufg.br/2027/coreme-ses/sistema/provas_gabaritos/provas/Areas_Basicas_e_Especialidades_de_Acesso_Direto_R1_-_Tipo_B.pdf","notes":"Acesso direto R1 Tipo B, para consulta. Outra versão da mesma prova; não entra novamente na contagem."},
  {"exam":"ses-go","year":2027,"edition":"Ingresso 2027","kind":"prova","link":"https://sistemas.institutoverbena.ufg.br/2027/coreme-ses/sistema/provas_gabaritos/provas/Areas_Basicas_e_Especialidades_de_Acesso_Direto_R1_-_Tipo_C.pdf","notes":"Acesso direto R1 Tipo C, para consulta. Outra versão da mesma prova; não entra novamente na contagem."},
  {"exam":"ses-go","year":2027,"edition":"Ingresso 2027","kind":"gabarito","link":"https://sistemas.institutoverbena.ufg.br/2027/coreme-ses/sistema/provas_gabaritos/Provas_gabaritos_preliminares_COREME_SES-2027.html","notes":"Gabaritos preliminares, apenas consulta. O edital prevê a chave final em 17/12/2026, sujeita a retificação."},
  {exam:'ses-go',year:2022,edition:'Ingresso 2022',kind:'edital',link:'https://centrodeselecao.ufg.br/2022/coreme-ses/sistema/arquivos/editais/EDITAL_ABERTURA_COREME_SES_2022_retificado_n4.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2023,edition:'Ingresso 2023',kind:'edital',link:'https://goias.gov.br/saude/wp-content/uploads/sites/34/2022/09/Edital-18-aa2.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2024,edition:'Ingresso 2024',kind:'edital',link:'https://sistemas.institutoverbena.ufg.br/2024/coreme-ses/sistema/arquivos/anexos/EDITAL_ABERTURA_COMPILADO.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2025,edition:'Ingresso 2025',kind:'edital',link:'https://sistemas.institutoverbena.ufg.br/2025/coreme-ses/sistema/arquivos/editais/EDITAL_CONSOLIDADE_COREME_2025_EC6.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2026,edition:'Ingresso 2026',kind:'edital',link:'https://sistemas.institutoverbena.ufg.br/2026/coreme-ses/sistema/arquivos/editais/EDITAL_CONSOLIDADO_COREMEEC12026.pdf',notes:'Edital da seleção regular SES-GO. Tempo da prova: quatro horas.'},
  {exam:'ses-go',year:2022,edition:'Ingresso 2022',kind:'anexo',link:sesGo2022Annex,notes:'Lista das sete unidades da edição, publicada pelo Governo de Goiás.'},
  {exam:'psu-go',year:2024,edition:'Ingresso 2024',kind:'acervo',link:'https://www.ceremgoias.org.br/psu-go/2024',notes:'Cadernos e documentação do PSU-GO/AGRM, distinto do SES-GO.'},
  {exam:'psu-go',year:2024,edition:'Ingresso 2024',kind:'retificacao',link:'https://www.galaxcms.com.br/up_crud_comum/601/AlteracaodeGabaritoaposrecurso-PSUGoias2024-20231220093957.pdf',notes:'Primeira análise. Para o Tipo 2, 55, 58, 86 e 100 foram anuladas; Q81 foi alterada antes de ser anulada na revisão final.'},
  {exam:'psu-go',year:2024,edition:'Ingresso 2024',kind:'retificacao',link:'https://www.galaxcms.com.br/up_crud_comum/601/AlteracaofinaldeGabaritoaposfinalizacaoderecurso-PSUGO2024-20231229141416.pdf',notes:'Resultado após recursos finais: acrescenta Q18 e Q81 entre as anuladas do Tipo 2.'},

  {"exam": "fundhacre", "year": 2022, "edition": "Ingresso 2022", "kind": "edital", "link": "https://estado.ac.gov.br/edital-do-concurso-de-residencia-medica-da-coreme-fundhacre-2022/", "notes": "Edital oficial da seleção FUNDHACRE."},
  {"exam": "fundhacre", "year": 2022, "edition": "Ingresso 2022", "kind": "gabarito", "link": "https://estado.ac.gov.br/wp-content/uploads/2022/01/GABARITO-OFICIAL_POS-RECURSOS_PROVA-GERAL_2022.pdf", "notes": "Caderno de acesso direto correspondente não verificado; não incluir correção."},
  {"exam": "fundhacre", "year": 2023, "edition": "Ingresso 2023", "kind": "edital", "link": "https://estado.ac.gov.br/wp-content/uploads/2022/11/EDITAL_RESIDENCIA-MEDICA_COREME_FUNDHACRE_2023.pdf", "notes": "Edital oficial da seleção FUNDHACRE."},
  {"exam": "fundhacre", "year": 2023, "edition": "Ingresso 2023", "kind": "gabarito", "link": "https://estado.ac.gov.br/wp-content/uploads/2023/01/GABARITO-OFICIAL_POS_RECURSOS_30.01.2023.pdf", "notes": "Caderno de acesso direto correspondente não verificado; não incluir correção."},
  {"exam": "fundhacre", "year": 2024, "edition": "Ingresso 2024", "kind": "edital", "link": "https://estado.ac.gov.br/wp-content/uploads/2023/12/EDITAL_2023_ULTIMA_VERSAO_22.11.2023_compressed__1__compressed__2_-1.pdf", "notes": "Edital oficial da seleção FUNDHACRE."},
  {"exam": "fundhacre", "year": 2025, "edition": "Ingresso 2025", "kind": "edital", "link": "https://estado.ac.gov.br/wp-content/uploads/2024/11/EDITAL_PROCESSO-SELETIVO-DE-RESIDENCIA-MEDICA_COREME_FUNDHACRE_2025.pdf", "notes": "Edital oficial da seleção FUNDHACRE."},
  {"exam": "fundhacre", "year": 2025, "edition": "Ingresso 2025", "kind": "gabarito", "link": "https://estado.ac.gov.br/wp-content/uploads/2025/01/GABARITO-OFICIAL_PROVA-GERAL_POS-ANALISE-RECURSOS_CONFERENCIA-FINAL.pdf", "notes": "Caderno de acesso direto correspondente não verificado; não incluir correção."},
  {"exam": "fundhacre", "year": 2026, "edition": "Ingresso 2026", "kind": "edital", "link": "https://estado.ac.gov.br/wp-content/uploads/2025/09/EDITAL_PROCESSO-SELETIVO-RESID.pdf#page=26", "notes": "Acesso direto usa nota do ENARE/Enamed de 2025 como etapa de 90% e análise curricular, em seleção local própria."},
  {"exam": "fundhacre", "year": 2026, "edition": "Ingresso 2027", "kind": "edital", "link": "https://estado.ac.gov.br/wp-content/uploads/2026/09/Edital_RESIDENCIA-MEDICA_2027_COREME_FUNDHACRE.pdf#page=9", "notes": "Acesso direto usa nota Enamed 2026 conforme item 6.1.1. Não é constatação de adesão ao Anexo I da FGV."},
  {"exam": "resmed-ce", "year": 2024, "edition": "2024.2 · suplementar", "kind": "edital", "link": "https://www.resmedceara.ufc.br/ares/wp-content/uploads/2024/03/2o-PSU-RESMED-%E2%80%93-2024-EDITAL-No-012024-%E2%80%93-ACESSO-DIRETO-Retificado-na-data-de-16032024.pdf#page=1", "notes": "Edital 01/2024 retificado. O Anexo II indica vagas de Genética Médica da Escola de Saúde Pública do Ceará."},
  {"exam": "resmed-ce-regular", "year": 2024, "edition": "2024 · regular", "kind": "anexo", "link": "https://cdn.medblog.estrategiaeducacional.com.br/wp-content/uploads/2023/09/Edital-AD-2024-Retificado-em-11.09.2023-19h06.pdf#page=42", "notes": "29 quadros no Anexo II do edital de 11/09/2023, em cópia identificada do documento oficial. Aditivos podem mudar vagas."},
  {"exam": "resmed-ce-regular", "year": 2024, "edition": "2024 · regular", "kind": "edital", "link": "https://www.resmedceara.ufc.br/ares/wp-content/uploads/2023/09/Edital-AD-2024-Retificado-em-11.09.2023-19h06.pdf#page=1", "notes": "Edital 01/2023 de acesso direto; processo distinto de 2024.2."},
  {"exam": "resmed-ce-regular", "year": 2024, "edition": "2024 · regular", "kind": "prova", "link": "https://www.resmedceara.ufc.br/ares/wp-content/uploads/2023/11/PROVA-ACESSO-DIRETO.pdf#page=1", "notes": "Caderno no portal da banca; a folha usa uma cópia identificada do mesmo caderno."},
  {"exam": "resmed-ce-regular", "year": 2024, "edition": "2024 · regular", "kind": "acervo", "link": "https://www.resmedceara.ufc.br/ares/psu-resmed-ce2024-acesso-direto", "notes": "Publicações do processo regular. O gabarito preliminar de 2/11 não substitui o pós-recursos."},
  {"exam": "resmed-ce-regular", "year": 2024, "edition": "2024 · regular", "kind": "acervo", "link": "https://www.resmedceara.ufc.br/ares/processo_seletivo/gabarito-final-do-exame-escrito-objetivo-resmed-ce-2024", "notes": "Publicação de 14/11 da ARES/UFC; a folha usa o PDF oficial pós-recurso em cópia externa."},
  {"exam": "resmed-ce-regular", "year": 2023, "edition": "2023 · regular", "kind": "acervo", "link": "https://www.resmedceara.ufc.br/ares/psu-resmed-ce-2023-acesso-direto", "notes": "Arquivo de 2023; a folha corrigível usa a versão corretiva pós-recursos de 15/11/2022."},
  {"exam": "resmed-ce-regular", "year": 2020, "edition": "2020 · regular", "kind": "edital", "link": "https://www.resmedceara.ufc.br/ares/wp-content/uploads/2019/09/Edital_01.2019_AD_retificado.pdf", "notes": "Edital 01/2019 retificado, acesso direto. A prova foi aplicada em novembro de 2019 para ingresso em 2020."},
  {"exam": "resmed-ce-regular", "year": 2021, "edition": "2021 · regular", "kind": "edital", "link": "https://www.resmedceara.ufc.br/ares/wp-content/uploads/2020/09/Edital-n%C2%B0-01.2020-Acesso-Direto.pdf", "notes": "Edital 01/2020, acesso direto. A prova foi aplicada em novembro de 2020 para ingresso em 2021."},
  {"exam": "resmed-ce-regular", "year": 2022, "edition": "2022 · regular", "kind": "edital", "link": "https://www.resmedceara.ufc.br/ares/wp-content/uploads/2021/09/Edital-Acesso-Direto-2022.pdf#page=1", "notes": "Edital 02/2021, uma prova regular de acesso direto."},
  {"exam": "resmed-ce-regular", "year": 2023, "edition": "2023 · regular", "kind": "edital", "link": "https://med.estrategia.com/portal/wp-content/uploads/2022/09/editalsurceemed_acessodireto2023.pdf", "notes": "Edital 01/2022; consulte a versão e eventuais aditivos no portal da UFC."},
  {"exam": "resmed-ce", "year": 2023, "edition": "2023.2 · suplementar", "kind": "acervo", "link": "https://www.resmedceara.ufc.br/ares/psu-resmed-ce-20232-acesso-direto", "notes": "Catálogo do suplementar; não usar os documentos do processo regular."},

  {"exam": "hmtj", "year": 2023, "edition": "Ingresso 2023 · complementar", "kind": "acervo", "link": "https://hmtj.org.br/residencia-medica/provas-realizadas/", "notes": "Prova geral complementar listada pelo hospital; validar a data final da chave antes de habilitar correção."},
  {"exam": "hmtj", "year": 2024, "edition": "Ingresso 2024 · regular", "kind": "edital", "link": "https://hmtj.org.br/wp-content/uploads/2023/11/EDITAL-PARA-O-PROCESSO-SELETIVO-DE-RESIDENCIA-MEDICA-20241687265.pdf", "notes": "Seleção própria em janeiro; acesso direto e pré-requisito têm cadernos distintos."},
  {"exam": "hmtj", "year": 2024, "edition": "Ingresso 2024 · Dermatologia", "kind": "edital", "link": "https://hmtj.org.br/wp-content/uploads/2024/02/EDITAL-PARA-O-PROCESSO-SELETIVO-DE-RESIDENCIA-MEDICA-DERMATOLOGIA-2024.pdf", "notes": "Acesso direto de 25/02/2024, distinto da aplicação regular."},
  {"exam": "hmtj", "year": 2025, "edition": "Ingresso 2025 · regular", "kind": "edital", "link": "https://hmtj.org.br/wp-content/uploads/2024/11/EDITAL-PARA-O-PROCESSO-SELETIVO-DE-RESIDENCIA-MEDICA-2025.pdf", "notes": "Seleção própria de aplicação em 12/01/2025."},
  {"exam": "hmtj", "year": 2026, "edition": "Ingresso 2026 · PSU-MG", "kind": "edital", "link": "https://hmtj.org.br/wp-content/uploads/2025/09/EDITAL-PROCESSO-SELETIVO-RESIDENCIA-MEDICA-2026-PSU.pdf", "notes": "Edital do HMTJ no PSU-MG. Não representa um caderno separado da organizadora."},
  {exam:'hcpa',year:2027,edition:'Ingresso 2027 · regular',kind:'edital',link:'https://fundmed.org.br/evento/residencia-medica-hcpa-2027/',notes:'Editais do HCPA/FundMed; Anexo I do Edital 11 contém a chave definitiva.'},
  {exam:'hcpa',year:2026,edition:'Ingresso 2026 · regular',kind:'edital',link:'https://fundmed.org.br/evento/residencia-medica-hcpa-2026/',notes:'Processo de ingresso 2026, distinto do de 2027.'},
  {exam:'hcpa',year:2022,edition:'Arquivo histórico 2022–2026',kind:'acervo',link:'https://fundmed.org.br/residencias/',notes:'Consulte os itens de Residência Médica HCPA, sem misturar a prova multiprofissional.'},
  {exam:'ses-df',year:2024,edition:'Ingresso 2024 · RM-1',kind:'acervo',link:'https://www.iades.com.br/inscricao/ProcessoSeletivo.aspx?id=73e05dc0b0',notes:'Acervo do processo regular de 2024. O PDF de 09/01 ficou com o título preliminar no cabeçalho, mas a publicação e as alterações são pós-recursos.'},
  {exam:'ses-df',year:2024,edition:'Ingresso 2024 · RM-1',kind:'retificacao',link:'https://www.iades.com.br/inscricao/upload/1335/2024010981958595.pdf',notes:'Justificativas da alteração da questão 24 e das sete anulações no Tipo A.'},
  {exam:'ses-df',year:2024,edition:'Ingresso 2024 · RM-2',kind:'acervo',link:'https://www.iades.com.br/inscricao/ProcessoSeletivo.aspx?id=ff75e1453b',notes:'Vagas remanescentes: acesso direto nos códigos 401 e 423 no Tipo U. Não confundir com RM-1.'},
  {exam:'ses-df',year:2025,edition:'Ingresso 2025 · regular',kind:'acervo',link:'https://www.iades.com.br/inscricao/ProcessoSeletivo.aspx?id=75e25fc3b9',notes:'Documentação oficial; sem par caderno/gabarito conferido para o Hub.'},
  {exam:'ses-df',year:2026,edition:'Ingresso 2026 · RM-1',kind:'gabarito',link:'https://www.iades.com.br/inscricao/upload/1363/2026010603010364.pdf',notes:'Definitivo público, mas o caderno regular é acessível no Ambiente do Candidato. Folha não habilitada no Hub.'},

  ...([
    [2022,'https://www.upenet.com.br/concursos/22_Residencia%20Medica/RM_22_Provas_Gab.html'],
    [2023,'https://www.upenet.com.br/concursos/23_Resid_Med/RM_23_Provas_Gab.html'],
    [2024,'https://www.upenet.com.br/concursos/24_Resid_Med/'],
    [2025,'https://www.upenet.com.br/concursos/25_RED_MED/'],
    [2026,'https://www.upenet.com.br/concursos/2026/26_RED_MED/'],
  ] as const).map(([year,link]):ArchiveRow=>({exam:'sus-pe',year,edition:`Ingresso ${year}`,kind:'acervo',link,notes:'Arquivo oficial do processo principal. Ano de ingresso pode diferir do ano em que a prova foi aplicada.'})),
];
export const archiveLabels = {prova:'Caderno de prova',edital:'Edital',gabarito:'Gabarito',acervo:'Publicações da edição',anexo:'Anexo institucional',retificacao:'Retificação oficial'};
