type Sample={exam:string;year:number;label:string;scope:string;source:string;groups:readonly [string, readonly number[]][]};
export const residencySamples:readonly Sample[]=[{
 exam:'palmas',year:2026,label:'Palmas · edital 2025/26, prova de fevereiro de 2026',
 scope:'Questões 1 a 20 de um único caderno. Classificação manual pelo assunto principal de cada item. Não representa a prova inteira nem permite afirmar o que mais cai em outros anos.',
 source:'https://fesp.palmas.to.gov.br/documents/f1ee12cfa31a5e3edd56c37762c854a8.pdf',
 groups:[
  ['Infecções e uso de antimicrobianos',[2,4,6,7,8,16,19]],['Neurologia e saúde mental',[3,12,13,20]],['Endocrinologia e metabolismo',[1,5,9]],['Doenças respiratórias crônicas',[15,18]],['Cardiologia',[17]],['Nefrologia',[14]],['Reumatologia',[11]],['Imunização',[10]],
 ],
},{
 exam:'enare',year:2024,label:'ENARE / FGV 2024/25, caderno Tipo 2',
 scope:'Questões 1 a 4 do bloco de Clínica Médica. Amostra exploratória, não é ranking e não representa o Enamed das edições posteriores.',
 source:'https://mapa-vagas-enare-ebserh.conhecimento.fgv.br/provas-gabaritos/medica/acesso-direto/ACESSO%20DIRETO%20%28ADACEDIRT02%29%20-%20Tipo%202.pdf',
 groups:[['Cardiologia',[1]],['Hematologia',[2]],['Hepatologia',[3]],['Infectologia',[4]]],
}];

export const historicalNotes:Record<string,string> = {
 enare:'Compare Enamed 2025/2026 com Enamed; as edições anteriores do Enare têm banca e matriz próprias. Não agregamos os dois períodos num ranking único.',
 palmas:'O edital vigente distribui 20 questões em cada uma das cinco áreas; a amostra abaixo descreve questões observadas, não a previsão do próximo edital.',
 fmusp:'Os acervos separam a prova objetiva por grupos e modalidades. As cinco edições estão catalogadas, mas ainda falta classificar as questões antes de indicar incidência por tema.',
};
