import sesGo2027Data from './official-data/sesgo-2027-unidades-acesso-direto.json';
import amrigs2026Data from './official-data/amrigs-2026-instituicoes-amostra.json';
import susSp2024Data from './official-data/sussp-2024-instituicoes.json';

export const sesGo2022Annex='https://agencia.go.gov.br/governo-abre-processo-seletivo-com-152-vagas-para-programa-de-residencia-medica/';
export const sesGo2022Participants=[
 'Hospital Estadual de Aparecida de Goiânia Caio Louzada (HEAPA)','Centro Estadual de Reabilitação e Readaptação Dr. Henrique Santillo (CRER)','Hospital Estadual Dr. Alberto Rassi (HGG)',
 'Hospital Estadual de Doenças Tropicais Dr. Anuar Auad (HDT)','Hospital de Urgências de Goiás Dr. Valdemiro Cruz (HUGO)','Hospital Estadual de Urgências Governador Otávio Lage de Siqueira (HUGOL)',
 'Hospital Estadual Materno Infantil Dr. Jurandir do Nascimento (HMI)',
] as const;

export const susSp2024Participants:readonly string[]=susSp2024Data;
export const susSp2024Annex='https://quadrix.org.br/uploads/861/concursos/1129/anexos/da342949129156fd63e0f06f5eb66895.pdf';
export const amrigsAnnex = 'https://concursos-publicacoes.s3.amazonaws.com/1111/publico/Anexo_edital23.11.2026_6b0440df3bfd0.pdf';
// Selected institutions manually confirmed in access-direct Annex VI, first opportunity.
// A reference is to the same process, not an additional exam or a history of participation.
export const amrigsParticipants=amrigs2026Data as [string,string,string][];

export const ampCoremes='https://ucamp.org.br/residencia-medica/530';
// A COREME listing is a source for that edition, not proof of a place in every modality.
export const ampParticipants=[
 'Universidade Estadual do Oeste do Paraná — Francisco Beltrão (UNIOESTE)',
 'Universidade Estadual do Centro-Oeste (UNICENTRO)',
 'Hospital Vita Curitiba','Hospital São Vicente — Curitiba','Hospital São Lucas de Pato Branco',
 'Hospital Santa Casa de Ponta Grossa','Hospital Regional do Litoral','Hospital Santa Casa de Curitiba',
 'Hospital Evangélico de Londrina','Hospital Erasto Gaertner','Hospital do Rocio','Hospital Adauto Botelho',
] as const;

export const resmedCe20242Annex='https://www.resmedceara.ufc.br/ares/wp-content/uploads/2024/03/2o-PSU-RESMED-%E2%80%93-2024-EDITAL-No-012024-%E2%80%93-ACESSO-DIRETO-Retificado-na-data-de-16032024.pdf#page=28';
export const resmedCe20242Participant='Escola de Saúde Pública do Ceará (ESP/REDE)';

export const sesGo2027Annex='https://sistemas.institutoverbena.ufg.br/2027/coreme-ses/sistema/arquivos/editais/EDITAL_DE_ABERTURA_COREME_SES_2027_CONSOLIDADO_PELO_EDITAL_COMPLEMENTAR_01_26.pdf#page=37';
export const sesGo2027Participants=sesGo2027Data;

export const sesPb2024CirurgiaAnnex='https://esp.pb.gov.br/editais-em-andamento/EditalCOREMESESPB2024Republicadoporincorreo1.pdf';
export const sesPb2024Cirurgia=['João Pessoa','Campina Grande','Patos','Sousa'] as const;
export const abaem20261CirurgiaAnnex="https://strixeducacao.com.br/wp-content/uploads/2026/03/ABAEM_20261-ANEXO_II_20260313_1701.pdf#page=2";
export const abaem20261Cirurgia=[
  "Hospital Calixto Midlej Filho – Itabuna",
  "Hospital da Cidade",
  "Hospital de Base Luís Eduardo Magalhães – Itabuna",
  "Hospital Santa Izabel – Santa Casa de Misericórdia da Bahia",
  "Hospital Santo Antônio – Obras Sociais de Irmã Dulce",
  "Hospital São Vicente de Paulo – Santa Casa de Misericórdia – Vitória da Conquista",
  "Sociedade de Ensino Superior Estácio de Sá – Alagoinhas"
] as const;

export const prmmt2027Annex='https://prmmt.com.br/programa-de-residencia-medica-2027/';
export const prmmtPalmas2027Edict='https://prmmt.com.br/wp-content/uploads/2026/09/Hospital_Medical.pdf';
export const prmmt2027Participants=[
  {uf:'MT',name:'Hospital de Câncer de Mato Grosso (HCanMT)',note:''},
  {uf:'MT',name:'Hospital São Mateus',note:'Anestesiologia listada como estágio prático em serviço, não como residência.'},
  {uf:'DF',name:'Hospital Anchieta — Taguatinga',note:''},
  {uf:'GO',name:'Hospital Encore',note:'Cardiologia com pré-requisito em Clínica Médica; sem vaga de acesso direto nesta lista.'},
  {uf:'ES',name:'Hospital Meridional Cariacica',note:''},
  {uf:'ES',name:'Hospital Meridional Serra',note:''},
  {uf:'TO',name:'Hospital Palmas Medical',note:'Acesso direto: Anestesiologia (3), Medicina de Emergência (1) e Medicina Intensiva (1).'},
] as const;
