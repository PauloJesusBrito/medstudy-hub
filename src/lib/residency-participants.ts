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
export const amrigsParticipants = [
  ['RS','Hospital Virvi Ramos'], ['RS','Hospital São Vicente de Paulo de Cruz Alta'],
  ['RS','Hospital Santa Terezinha de Erechim'], ['RS','Hospital Unimed Erechim'],
  ['RS','Hospital Bruno Born'], ['RS','Hospital de Clínicas de Passo Fundo (UFFS)'],
  ['RS','Universidade Católica de Pelotas'], ['RS','Hospital Ernesto Dornelles'],
  ['RS','Hospital Nossa Senhora da Conceição'], ['RS','Hospital São Lucas da PUCRS'],
  ['SC','Hospital Santo Antônio Blumenau'], ['SC','Hospital Unimed Chapecó'],
  ['SC','Universidade Federal da Fronteira Sul'],
  ['MS','FUNSAU — Fundação em Serviços de Saúde MS'],
  ['RO','Hospital Regional de Cacoal'], ['RO','Hospital de Base Dr. Ary Pinheiro'],
  ['RJ','Hospital Santa Cecília (Volta Redonda)'], ['ES','Vila Velha Hospital'],
] as const;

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
