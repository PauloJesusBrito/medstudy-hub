import {expect,test} from '@playwright/test';

test('filtra Palmas e mantém links oficiais, sem reaproveitar o treino geral',async({page})=>{
 await page.goto('/residencia');
 await page.getByLabel('Estado').selectOption('TO');
 await page.getByRole('button',{name:'Filtrar seleções'}).click();
 await expect(page.getByRole('status')).toHaveText('3 seleções cadastradas');
 await page.getByRole('link',{name:'Residência em MFC — Palmas',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Modelo: Residência em MFC — Palmas'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Fonte oficial da edição'})).toHaveAttribute('href',/diariooficial.palmas/);
 await expect(page.getByRole('link',{name:'Simulado cronometrado',exact:true})).toHaveCount(0);
 await page.getByRole('link',{name:'Treinar com questões inéditas'}).click();
 await expect(page.getByRole('heading',{name:'Questões inéditas de Residência'})).toBeVisible();
});

test('novo simulado guarda dados no banco exclusivo e mantém as evidências fechadas até a entrega',async({page})=>{
 await page.goto('/residencia/treino?modo=simulado');
 await page.getByLabel('Até quantas questões').selectOption('5');
 await page.getByRole('button',{name:'Iniciar simulado'}).click();
 await expect(page.getByRole('timer')).toBeVisible();
 await page.getByRole('radio').first().check();
 await expect(page.getByText(/Gabarito:/)).toHaveCount(0);
 await page.getByRole('button',{name:'Entregar simulado'}).click();
 await expect(page.getByRole('heading',{name:'Resultado do simulado'})).toBeVisible();
 await expect(page.getByText(/4 em branco · 5 no bloco/)).toBeVisible();
 const ids=await page.evaluate(()=>JSON.parse(localStorage.getItem('medstudy:residencia:treino:v1')!).attempts.map((a:{id:string})=>a.id));
 expect(ids.length).toBe(5);
 expect(ids.every((id:string)=>id.startsWith('res-'))).toBe(true);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('msh_attempts_3')??'[]').length)).toBe(0);
 await page.getByRole('link',{name:'Ver meu desempenho de Residência'}).click();
 await expect(page.getByRole('heading',{name:'Acertos e erros por área'})).toBeVisible();
 await expect(page.getByRole('progressbar').first()).toBeVisible();
 await page.getByRole('link',{name:'Histórico do treino anterior'}).click();
 await expect(page.getByRole('heading',{name:'Histórico do treino anterior'})).toBeVisible();
});

test('marcação de revisão usa histórico compartilhado e sobrevive a recarga',async({page})=>{
 await page.goto('/pratica?tema=cetoacidose-diabetica-no-adulto');
 await page.getByRole('button',{name:'Iniciar treino'}).click();
 await page.getByRole('radio').first().check();
 await page.getByRole('button',{name:'Conferir resposta'}).click();
 await page.getByRole('button',{name:'Quero rever'}).click();
 await expect(page.getByRole('button',{name:'Quero rever'})).toHaveAttribute('aria-pressed','true');
 await page.goto('/pratica?retomar=revisar');
 await expect(page.getByRole('heading',{name:'Revisar erros e dúvidas'})).toBeVisible();
 await page.getByLabel('Filtrar revisão').selectOption('duvidas');
 await expect(page.getByText('1 questão disponível',{exact:true})).toBeVisible();
});

test('acha instituição AMRIGS por UF e corrige caderno sem mostrar o gabarito antes da entrega',async({page})=>{
 await page.goto('/residencia?uf=RO&busca=Ary+Pinheiro');
 await expect(page.getByRole('status')).toHaveText('1 seleção cadastrada');
 await page.getByRole('link',{name:'Prova AMB/AMRIGS',exact:true}).click();
 await expect(page.getByText('RO · Porto Velho · Hospital de Base Dr. Ary Pinheiro')).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await page.getByRole('link',{name:'AMB/AMRIGS 2022 — Acesso Direto',exact:true}).click();
 await page.getByRole('button',{name:'Iniciar folha'}).click();
 await page.getByLabel('Questão 1',{exact:true}).selectOption('B');
 await page.reload();
 await expect(page.getByLabel('Questão 1',{exact:true})).toHaveValue('B');
 await expect(page.getByRole('link',{name:'Gabarito definitivo oficial'})).toHaveCount(0);
 await page.getByRole('button',{name:'Entregar folha'}).click();
 await page.getByRole('button',{name:'Confirmar entrega'}).click();
 await expect(page.getByText('1 corretas · 0 erradas · 96 em branco · 3 anuladas')).toBeVisible();
 await page.getByLabel('Filtrar resultado').selectOption('anulada');
 const rows = page.locator('#folha .file-list li');
 await expect(rows).toHaveCount(3);
 await expect(rows.first()).toContainText('14. anulada');
});

test('AMP separa cadernos e mostra o recorte de cirurgia de duas edições',async({page})=>{
 await page.goto('/residencia?uf=PR');
 await page.getByRole('link',{name:'Exame AMP — Paraná',exact:true}).click();
 await expect(page.getByText('Cirurgia digestiva e parede abdominal não oncológica: 15/40',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/AMB\/AMRIGS 2022/})).toHaveCount(0);
 await page.getByRole('link',{name:'AMP 2025 — Prova Geral (ingresso 2026)',exact:true}).click();
 await page.getByRole('button',{name:'Iniciar folha'}).click();
 await page.getByLabel('Questão 1',{exact:true}).selectOption('E');
 await page.getByRole('button',{name:'Entregar folha'}).click();
 await page.getByRole('button',{name:'Confirmar entrega'}).click();
 await expect(page.getByText('1 corretas · 0 erradas · 95 em branco · 4 anuladas')).toBeVisible();
});

test('FMUSP 2022 respeita duas alternativas aceitas em gabarito e mantém o acervo oficial acessível',async({page})=>{
 await page.goto('/residencia?uf=SP&selecao=fmusp');
 await expect(page.getByRole('link',{name:'Treinar com questões inéditas',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await page.getByRole('link',{name:'FMUSP/FUVEST 2022 — A (ingresso 2023)',exact:true}).click();
 await page.getByRole('button',{name:'Iniciar folha'}).click();
 const next = page.getByRole('button',{name:'Próxima',exact:true});
 for(let index=0;index<5;index++) await next.click();
 await page.getByLabel('Questão 60',{exact:true}).selectOption('D');
 await page.getByRole('button',{name:'Entregar folha'}).click();
 await page.getByRole('button',{name:'Confirmar entrega'}).click();
 await expect(page.getByText('1 corretas · 0 erradas · 116 em branco · 3 anuladas')).toBeVisible();
 await page.getByLabel('Filtrar resultado').selectOption('correta');
 await expect(page.getByText('Sua resposta: D · Gabarito: A ou D',{exact:true})).toBeVisible();
});

test('classificação integral do Enare FGV fica separada do Enamed',async({page})=>{
 await page.goto('/residencia?uf=BR&selecao=enare&ano=2024');
 await expect(page.getByRole('heading',{name:'Enare 2024/25 (FGV): caderno completo analisado'})).toBeVisible();
 await expect(page.getByText('Pediatria: 20/100',{exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'Abrir a folha oficial do Tipo 2 (FGV)'})).toHaveAttribute('href','/residencia/oficial?banca=enare&prova=enare-2024-tipo-2');
 await page.goto('/residencia?uf=BR&selecao=enare&ano=2026');
 await expect(page.getByRole('heading',{name:'Enare 2024/25 (FGV): caderno completo analisado'})).toHaveCount(0);
});

test('Enamed mostra temas completos por ano e preserva a folha oficial correta',async({page})=>{
 await page.goto('/residencia?uf=BR&selecao=enare&ano=2026');
 await expect(page.getByRole('heading',{name:'Enamed 2026 (Inep): 100 questões classificadas'})).toBeVisible();
 await expect(page.getByText('Pediatria, neonatologia e puericultura: 17/100',{exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'Corrigir Enamed 2026'})).toHaveAttribute('href','/residencia/oficial?banca=enare&prova=enamed-2026-caderno-1');
 await expect(page.getByRole('link',{name:'Corrigir Enamed 2025'})).toHaveCount(0);
 await page.goto('/residencia?uf=BR&selecao=enare');
 await expect(page.getByRole('heading',{name:'Enamed (Inep): 200 questões em dois cadernos'})).toBeVisible();
});

test('Enare AOCP por ano mostra a análise de 100 itens sem folha de preliminar',async({page})=>{
 await page.goto('/residencia?uf=BR&selecao=enare&ano=2022');
 await expect(page.getByRole('heading',{name:'Enare 2022/23 (AOCP): 100 questões classificadas'})).toBeVisible();
 await expect(page.getByText('Cardiologia, vascular e reanimação: 9/20',{exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
 await page.goto('/residencia?uf=BR&selecao=enare&ano=2023');
 await expect(page.getByRole('heading',{name:'Enare 2023/24 (AOCP): 100 questões classificadas'})).toBeVisible();
 await expect(page.getByText('Cardiologia, vascular e reanimação: 4/20',{exact:true})).toBeVisible();
});

test('ENARE aplica retificação posterior e agrega somente folhas oficiais entregues',async({page})=>{
 await page.goto('/residencia/oficial?banca=enare&prova=enare-2024-tipo-2');
 await page.getByRole('button',{name:'Iniciar folha'}).click();
 await page.getByLabel('Questão 1',{exact:true}).selectOption('D');
 await page.getByRole('button',{name:'Entregar folha'}).click();
 await page.getByRole('button',{name:'Confirmar entrega'}).click();
 await expect(page.getByText('1 corretas · 0 erradas · 95 em branco · 4 anuladas')).toBeVisible();
 await expect(page.getByRole('link',{name:'Retificação posterior aplicada à correção'})).toHaveAttribute('href',/Comunicadoanulacao/);
 await page.getByRole('link',{name:'Ver desempenho nas provas oficiais'}).click();
 await expect(page.getByRole('heading',{name:'Desempenho em provas oficiais'})).toBeVisible();
 await page.getByLabel('Banca ou seleção').selectOption('enare');
 await expect(page.getByText('1/96 acertos · 0 erros · 95 em branco')).toBeVisible();
 await expect(page.getByRole('progressbar',{name:'Percentual agregado de acertos nas questões válidas'})).toHaveAttribute('value','1');
});

test('UEPA filtra cinco cadernos e usa a resposta retificada da questão 73',async({page})=>{
 await page.goto('/residencia?uf=PA&selecao=uepa');
 await expect(page.getByText('SUS, políticas e organização da atenção primária: 23/100',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByText('100 questões · Gabarito definitivo disponível')).toHaveCount(5);
 await page.getByRole('link',{name:'UEPA/PSU 2026 — Grupo A, Acesso Direto',exact:true}).click();
 await page.getByRole('button',{name:'Iniciar folha'}).click();
 for(let p=0;p<7;p++) await page.getByRole('button',{name:'Próxima',exact:true}).click();
 await page.getByLabel('Questão 73',{exact:true}).selectOption('D');
 await page.getByRole('button',{name:'Entregar folha'}).click();
 await page.getByRole('button',{name:'Confirmar entrega'}).click();
 await expect(page.getByText('1 corretas · 0 erradas · 90 em branco · 9 anuladas')).toBeVisible();
});

test('Pernambuco lista cinco cadernos e compara o bloco de Clínica por cinco anos',async({page})=>{
 await page.goto('/residencia?uf=PE&selecao=sus-pe');
 await expect(page.getByText('Endocrinologia e metabolismo: 15/100',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByText('100 questões · Gabarito definitivo disponível')).toHaveCount(5);
 await page.getByRole('link',{name:'SUS Pernambuco 2026 — Grupo 01, Acesso Direto',exact:true}).click();
 await page.getByRole('button',{name:'Iniciar folha'}).click();
 await page.getByLabel('Questão 1',{exact:true}).selectOption('B');
 await page.getByRole('button',{name:'Entregar folha'}).click();
 await page.getByRole('button',{name:'Confirmar entrega'}).click();
 await expect(page.getByText('1 corretas · 0 erradas · 95 em branco · 4 anuladas')).toBeVisible();
});
test('SUS-SP identifica ZIP, edital de recursos e separa organizadoras',async ({page})=>{
 await page.goto('/residencia?uf=SP&busca=Emilio+Ribas');
 await expect(page.getByRole('link',{name:'SUS-SP — Residência Médica',exact:true})).toBeVisible();
 await page.goto('/residencia?uf=SP&ano=2025&busca=Emilio+Ribas');
 await expect(page.getByRole('link',{name:'SUS-SP — Residência Médica',exact:true})).toHaveCount(0);
 await page.goto('/residencia?uf=SP&selecao=sus-sp');
 await expect(page.getByRole('heading',{name:'Temas observados no SUS-SP · Quadrix'})).toBeVisible();
 await expect(page.getByText(/80 questões classificadas: 20 de cada bloco/)).toBeVisible();
 await expect(page.getByText('Cardiologia, vascular e ressuscitação: 21/80',{exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:/SUS-SP 2026 · Vunesp · abertura de Clínica Médica/})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await page.getByRole('link',{name:'SUS-SP 2025 — Acesso Direto (Quadrix)',exact:true}).click();
 await expect(page.getByRole('link',{name:'Baixar ZIP oficial da banca'})).toHaveAttribute('href',/selecao\.net\.br.*\.zip$/);
 await expect(page.locator('#folha code')).toHaveText('100-122_Especialidades_Acesso_Direto_Selecao_Publica_RM-2025_SES-SP_SUS-SP.pdf');
 await page.getByRole('link',{name:'SUS-SP 2026 — Acesso Direto (Vunesp)',exact:true}).click();
 await expect(page.getByRole('link',{name:'Abrir caderno oficial'})).toHaveAttribute('href',/documento\.vunesp\.com\.br/);
});

test('Goiás não mistura SES-GO com PSU-GO e apresenta os respectivos cadernos',async({page})=>{
 await page.goto('/residencia?uf=GO');
 await expect(page.getByRole('link',{name:'PSU Goiás',exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'SES-GO — Residência Médica',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'SES-GO — Residência Médica',exact:true}).click();
 await expect(page.getByText('Cirurgia digestiva, hepatobiliar e parede abdominal: 18/50',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByText('100 questões · Gabarito definitivo disponível')).toHaveCount(5);
 await expect(page.getByRole('link',{name:'PSU-GO 2024 — Acesso Direto (Tipo 2)',exact:true})).toHaveCount(0);
});

test('lista ENARE usa a edição correta e permite filtrar por estado e cidade',async({page})=>{
 await page.goto('/residencia');
 await page.getByRole('link',{name:'Buscar instituições do ENARE 2026/27 por estado'}).click();
 await expect(page.getByRole('status')).toHaveText('228 instituições encontradas');
 await page.getByLabel('Estado').selectOption('TO');
 await page.getByLabel('Instituição ou cidade').fill('araguaina');
 await page.getByRole('button',{name:'Filtrar instituições'}).click();
 await expect(page.getByRole('status')).toHaveText('1 instituição encontrada');
 await expect(page.getByText('Universidade Federal do Norte do Tocantins',{exact:true})).toBeVisible();
});

test('SES-DF mostra RM-1 e RM-2 sem atribuir novos cadernos ao Acre',async({page})=>{
 await page.goto('/residencia?uf=DF&selecao=ses-df');
 await expect(page.getByRole('heading',{name:'Modelo: SES-DF — Residência Médica'})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/SES-DF 2024 · RM-1 regular/})).toBeVisible();
 await expect(page.getByRole('link',{name:/SES-DF 2024 · RM-2/})).toBeVisible();
 await page.goto('/residencia?uf=AC&selecao=fundhacre');
 await expect(page.getByRole('heading',{name:'Modelo: FUNDHACRE — Residência Médica do Acre'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
});

test('folha Enamed 2026 distingue anuladas de desconsideradas e preserva o painel',async({page})=>{
 await page.goto('/residencia/oficial?banca=enare&prova=enamed-2026-caderno-1');
 await page.getByRole('button',{name:'Iniciar folha'}).click();
 await page.getByRole('button',{name:'Entregar folha'}).click();
 await page.getByRole('button',{name:'Confirmar entrega'}).click();
 await expect(page.getByText('0 corretas · 0 erradas · 94 em branco · 2 anuladas · 4 desconsideradas pelo Inep')).toBeVisible();
 await page.getByLabel('Filtrar resultado').selectOption('desconsiderada');
 await expect(page.locator('#folha .file-list li')).toHaveCount(4);
 await page.getByRole('link',{name:'Ver desempenho nas provas oficiais'}).click();
 await expect(page.getByText(/4 desconsideradas/)).toBeVisible();
});

test('folha Enamed 2025 usa versão V2 do Inep e exclui três itens sem chamá-los de anulados',async({page})=>{
 await page.goto('/residencia/oficial?banca=enare&prova=enamed-2025-caderno-1');
 await page.getByRole('button',{name:'Iniciar folha'}).click();
 await page.getByRole('button',{name:'Entregar folha'}).click();
 await page.getByRole('button',{name:'Confirmar entrega'}).click();
 await expect(page.getByText('0 corretas · 0 erradas · 90 em branco · 7 anuladas · 3 desconsideradas pelo Inep')).toBeVisible();
 await expect(page.getByRole('link',{name:'Gabarito definitivo oficial'})).toHaveAttribute('href',/2025_gabarito_caderno_1_v2\.pdf$/);
 await page.getByLabel('Filtrar resultado').selectOption('desconsiderada');
 await expect(page.locator('#folha .file-list li')).toHaveCount(3);
 await expect(page.getByText('2. desconsiderada',{exact:true})).toBeVisible();
});

test('Ceará filtra pela instituição e separa caderno externo do treino inédito',async({page})=>{
 await page.goto('/residencia?uf=CE&ano=2024&busca=Gen%C3%A9tica+M%C3%A9dica&selecao=resmed-ce');
 await expect(page.getByRole('heading',{name:'Modelo: PSU-RESMED/CE — Ceará'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Conferir Anexo II do edital'})).toHaveAttribute('href',/#page=28$/);
 await expect(page.getByRole('heading',{name:/Temas observados: PSU-RESMED\/CE 2024.2/})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:'PSU-RESMED/CE 2024.2 — Acesso direto suplementar',exact:true})).toBeVisible();
 await expect(page.locator('ul.file-list')).not.toContainText('Acesso direto regular');
 await page.goto('/residencia/treino?selecao=resmed-ce');
 await expect(page.getByRole('heading',{name:'Questões inéditas de Residência'})).toBeVisible();
 await expect(page.getByText(/7 questões elegíveis/)).toBeVisible();
});

test('HMTJ exibe as provas próprias e o denominador do recorte de Cirurgia',async({page})=>{
 await page.goto('/residencia?uf=MG&selecao=hmtj');
 await expect(page.getByRole('heading',{name:'Modelo: HMTJ — Juiz de Fora'})).toBeVisible();
 await expect(page.getByText(/40 questões: 20 por prova regular/)).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:'HMTJ 2024 — Acesso direto, edital de Dermatologia'})).toBeVisible();
 await expect(page.getByRole('link',{name:'HMTJ 2025 — Acesso direto regular'})).toBeVisible();
});

test('HCPA oferece ingresso 2027 e acervo regular separado da AMRIGS',async({page})=>{
 await page.goto('/residencia?uf=RS&ano=2027&selecao=hcpa');
 await expect(page.getByRole('heading',{name:'Modelo: HCPA — Porto Alegre'})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:'HCPA 2027 — Acesso direto regular',exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'HCPA 2022 — Acesso direto regular',exact:true})).toBeVisible();
 await expect(page.locator('ul.file-list')).not.toContainText('AMRIGS');
});

test('Unicamp de 2027 mostra os dois espelhos abertos sem prometer correção automática',async({page})=>{
 await page.goto('/residencia?uf=SP&ano=2027&selecao=unicamp');
 await expect(page.getByRole('heading',{name:'Modelo: Unicamp / FCM — Campinas'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Conferir respostas de 2027, manhã'})).toHaveAttribute('href',/resp_ad1.pdf$/);
 await expect(page.getByRole('link',{name:'Conferir respostas de 2027, tarde'})).toHaveAttribute('href',/resp_ad2.pdf$/);
 await page.getByRole('link',{name:'Corrigir os cadernos de múltipla escolha de 2022 e 2023'}).click();
 await expect(page.getByRole('link',{name:/Unicamp 2023 — Acesso direto/})).toBeVisible();
 await expect(page.getByRole('link',{name:/Unicamp 2027 — Acesso direto/})).toHaveCount(0);
});

test('USP Ribeirão Preto oferece duas folhas e não inclui FMUSP na mesma banca',async({page})=>{
 await page.goto('/residencia?uf=SP&selecao=hcfmrp');
 await expect(page.getByRole('heading',{name:'Modelo: USP Ribeirão Preto / HCFMRP'})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:'USP Ribeirão Preto 2027 — Acesso direto',exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'USP Ribeirão Preto 2026 — Acesso direto',exact:true})).toBeVisible();
 await expect(page.locator('ul.file-list')).not.toContainText('FUVEST');
});

test('Pará separa o caderno suplementar dos cinco regulares',async({page})=>{
 await page.goto('/residencia?uf=PA&selecao=uepa-supl&ano=2026');
 await expect(page.getByRole('heading',{name:'Temas observados: UEPA suplementar 2026 · Grupo A · 50 itens'})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByText('50 questões · Gabarito definitivo disponível')).toHaveCount(1);
 await expect(page.getByText('100 questões · Gabarito definitivo disponível')).toHaveCount(0);
});

test('FMUSP mostra cinco recortes comparáveis sem corrigir com chave preliminar',async({page})=>{
 await page.goto('/residencia?uf=SP&selecao=fmusp');
 const title=page.getByRole('heading',{name:'Temas de Cirurgia na FMUSP · cinco edições'});
 await expect(title).toBeVisible();
 await expect(page.getByText('112 itens classificados',{exact:false})).toBeVisible();
 await page.goto('/residencia?uf=SP&selecao=fmusp&ano=2026');
 await expect(title).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Temas observados: FMUSP ingresso 2027 · AD1 · questões 1–20'})).toBeVisible();
 const fullPaper=page.getByRole('heading',{name:'FMUSP · Ingresso 2027 · prova de acesso direto'});
 await expect(fullPaper).toBeVisible();
 await expect(page.getByText(/100\/100 questões classificadas no AD1/)).toBeVisible();
 await expect(page.getByText('Gabarito preliminar oficial das três versões. Não usado para corrigir no Hub.')).toBeVisible();
 for (const version of ['AD1','AD2','AD3']) {
  await expect(page.locator(`a[href$="/rm2027-prova-${version}-areasbasicas-acessodireto.pdf"]`).first()).toBeVisible();
 }
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page).toHaveURL(/\/residencia\/oficial\?banca=fmusp$/);
 await expect(page.getByRole('link',{name:/ingresso 2027/i})).toHaveCount(0);
});

test('SES-GO 2027 vincula os hospitais à mesma seleção e mantém a chave preliminar só em consulta',async({page})=>{
 await page.goto('/residencia?uf=GO&selecao=ses-go&ano=2027&busca=Urua%C3%A7u');
 await expect(page.getByRole('heading',{name:'Modelo: SES-GO — Residência Médica'})).toBeVisible();
 await expect(page.getByText('Uruaçu · Hospital Estadual do Centro-Norte Goiano (HCN)',{exact:true})).toBeVisible();
 await expect(page.getByText('Gabaritos preliminares, apenas consulta.',{exact:false})).toBeVisible();
 await expect(page.getByRole('heading',{name:'SES-GO · Ingresso 2027 · prova de acesso direto'})).toBeVisible();
 await expect(page.getByText(/100\/100 questões classificadas no Tipo A/)).toBeVisible();
 for(const version of ['A','B','C']) {
  await expect(page.locator(`a[href$="/Areas_Basicas_e_Especialidades_de_Acesso_Direto_R1_-_Tipo_${version}.pdf"]`).first()).toBeVisible();
 }
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page).toHaveURL(/\/residencia\/oficial\?banca=ses-go$/);
 await expect(page.getByRole('link',{name:/SES-GO.*2027/})).toHaveCount(0);
});

test('Tocantins tem caderno Unitins com gabarito definitivo separado de Palmas',async({page})=>{
 await page.goto('/residencia?uf=TO&selecao=unitins&ano=2026');
 await expect(page.getByRole('heading',{name:'Modelo: Unitins / SES-TO — Augustinópolis'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Unitins 2026: análise do caderno completo'})).toBeVisible();
 await expect(page.getByText('Medicina Preventiva e Saúde Pública: 20/80',{exact:true})).toBeVisible();
 await expect(page.getByText('Ginecologia e Obstetrícia: 15/80',{exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:/Temas observados: Unitins\/SES-TO 2026 · Medicina Preventiva/})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page).toHaveURL(/\/residencia\/oficial\?banca=unitins$/);
 await expect(page.getByText('80 questões · Gabarito definitivo disponível',{exact:true})).toHaveCount(1);
});

test('Bahia permite buscar por instituição e separa 2026.1, 2026.2 e 2027',async({page})=>{
 await page.goto('/residencia?uf=BA&ano=2026&selecao=abaem&busca=Itabuna');
 await expect(page.getByRole('heading',{name:/Modelo: ABAEM.*regular/})).toBeVisible();
 await expect(page.getByText('Hospital de Base Luís Eduardo Magalhães – Itabuna',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/ABAEM Bahia 2026\.1/})).toBeVisible();
 await expect(page.getByRole('link',{name:/ABAEM Bahia 2026\.2/})).toHaveCount(0);
 await page.getByRole('link',{name:'ABAEM Bahia suplementar'}).click();
 await expect(page.getByRole('link',{name:/ABAEM Bahia 2026\.2/})).toBeVisible();
 await expect(page.getByRole('link',{name:/ABAEM Bahia 2026\.1/})).toHaveCount(0);
 await page.goto('/residencia?uf=BA&ano=2027&selecao=abaem');
 await expect(page.getByRole('heading',{name:/Modelo: ABAEM.*regular/})).toBeVisible();
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
 await page.goto('/residencia/treino?selecao=abaem-supl');
 await expect(page.getByRole('heading',{name:'Questões inéditas de Residência'})).toBeVisible();
});

test('Paraíba encontra municípios e não duplica provas do Enare ou de remanescentes',async({page})=>{
 await page.goto('/residencia?uf=PB&ano=2024&selecao=ses-pb&busca=Campina%20Grande');
 await expect(page.getByRole('heading',{name:/Modelo: COREME \/ SES-PB/})).toBeVisible();
 await expect(page.getByText('Campina Grande',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/ESP-PB 202[234] · acesso direto/})).toHaveCount(3);
 await expect(page.getByRole('link',{name:/ESP-PB 2025 · remanescentes · acesso direto/})).toHaveCount(0);
 await page.getByRole('link',{name:'Paraíba remanescentes',exact:true}).click();
 await expect(page.getByRole('link',{name:/ESP-PB 2025 · remanescentes · acesso direto/})).toHaveCount(1);
 await expect(page.getByRole('link',{name:/ESP-PB 202[234] · acesso direto/})).toHaveCount(0);
 await page.goto('/residencia?uf=PB&ano=2026&selecao=ses-pb');
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
 await expect(page.getByRole('link',{name:'Ver o caderno nacional do Enare / Enamed'})).toHaveAttribute('href',/uf=BR&selecao=enare&ano=2025/);
});

test('Piauí oferece cinco provas regulares e uma suplementar sem misturar o edital 2027',async({page})=>{
 await page.goto('/residencia?uf=PI&ano=2024&selecao=uespi');
 await expect(page.getByRole('heading',{name:/Temas observados: UESPI 2024.*Clínica Médica/})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/UESPI 202[2-6] · regular · Tipo 01/})).toHaveCount(5);
 await expect(page.getByRole('link',{name:/UESPI 2026 · suplementar · Tipo 01/})).toHaveCount(0);
 await page.getByRole('link',{name:'Piauí suplementar',exact:true}).click();
 await expect(page.getByRole('link',{name:/UESPI 2026 · suplementar · Tipo 01/})).toHaveCount(1);
 await expect(page.getByRole('link',{name:/UESPI 202[2-6] · regular · Tipo 01/})).toHaveCount(0);
 await page.goto('/residencia?uf=PI&ano=2027&selecao=uespi');
 await expect(page.getByRole('heading',{name:/Modelo: UESPI \/ NUCEPE/})).toBeVisible();
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
});

test('Palmas tem prova completa no acervo e mantém as edições sem caderno em consulta',async({page})=>{
 await page.goto('/residencia?uf=TO&ano=2026&selecao=palmas');
 await expect(page.getByRole('heading',{name:'Palmas 2026: análise do caderno completo'})).toBeVisible();
 await expect(page.getByText('Medicina de Família e Comunidade: 20/100',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/Palmas 202[356] · Medicina de Família e Comunidade/})).toHaveCount(3);
 await expect(page.getByRole('link',{name:/Unitins 2026 · acesso direto/})).toHaveCount(0);
 await page.getByRole('link',{name:'Palmas 2026 · Medicina de Família e Comunidade',exact:true}).click();
 await page.getByRole('button',{name:'Iniciar folha'}).click();
 await page.getByLabel('Questão 1',{exact:true}).selectOption('B');
 await page.getByRole('button',{name:'Entregar folha'}).click();
 await page.getByRole('button',{name:'Confirmar entrega'}).click();
 await expect(page.getByText('1 corretas · 0 erradas · 95 em branco · 4 anuladas')).toBeVisible();
 await page.goto('/residencia?uf=TO&ano=2024&selecao=palmas');
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
 await expect(page.getByText('Gabarito definitivo para consulta.',{exact:false})).toHaveCount(1);
});

test('Rio Grande do Norte separa UERN, Liga Mossoroense e edições de consulta',async({page})=>{
 await page.goto('/residencia?uf=RN&ano=2026&busca=Pau+dos+Ferros&selecao=uern');
 await expect(page.getByText('São dois municípios e um só caderno.',{exact:false})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/UERN 20\d\d ·/})).toHaveCount(4);
 await expect(page.getByRole('link',{name:'Liga Mossoroense 2026 · Cirurgia Geral',exact:true})).toHaveCount(0);
 await page.getByRole('link',{name:'Liga Mossoroense',exact:true}).click();
 await expect(page.getByRole('link',{name:'Liga Mossoroense 2026 · Cirurgia Geral',exact:true})).toHaveCount(1);
 await page.goto('/residencia?uf=RN&ano=2025&selecao=uern');
 await expect(page.getByText('Gabarito definitivo para consulta.',{exact:false})).toBeVisible();
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
});

test('Espírito Santo mostra cadernos com gabarito e consulta sem folha indevida',async({page})=>{
 await page.goto('/residencia?uf=ES&selecao=unesc-es');
 await expect(page.getByRole('heading',{name:'UNESC: Cirurgia Geral nos cinco cadernos de 2022 a 2026'})).toBeVisible();
 await expect(page.getByText('Abdome agudo e cirurgia digestiva: 13/50',{exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'Ver instituições do Espírito Santo no ENARE'})).toHaveAttribute('href','/residencia/instituicoes?uf=ES');
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
 await page.goto('/residencia?uf=ES&ano=2027&selecao=emescam');
 await expect(page.getByText('Gabarito pós-recursos de acesso direto, publicado em 25/11/2026.',{exact:false})).toBeVisible();
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
});

test('UERJ distingue os cinco cadernos de acesso direto e sua amostra de Cirurgia',async({page})=>{
 await page.goto('/residencia?uf=RJ&selecao=uerj');
 await expect(page.getByRole('heading',{name:'UERJ: Cirurgia Geral nos cinco cadernos de 2023 a 2027'})).toBeVisible();
 await expect(page.getByText('Cuidados perioperatórios, nutrição e complicações: 23/100',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/UERJ 20[0-9][0-9] · acesso direto/})).toHaveCount(5);
 await expect(page.getByRole('link',{name:/UERJ 2027 · acesso direto/})).toHaveCount(1);
});

test('SES-RJ tem três folhas corrigíveis e não mistura a UERJ nem matrizes no comparativo',async({page})=>{
 await page.goto('/residencia?uf=RJ&selecao=ses-rj');
 await expect(page.getByRole('heading',{name:'SES-RJ: Cirurgia Geral nos cadernos Fundatec de 2025 e 2026'})).toBeVisible();
 await expect(page.getByText('Cuidados perioperatórios, nutrição e complicações: 6/24',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/SES-RJ 20[0-9][0-9] · acesso direto/})).toHaveCount(3);
 await expect(page.getByRole('link',{name:/UERJ 20[0-9][0-9] · acesso direto/})).toHaveCount(0);
});

test('SURCE regular exibe cinco folhas sem misturar a suplementar',async({page})=>{
 await page.goto('/residencia?uf=CE&selecao=resmed-ce-regular');
 await expect(page.getByRole('heading',{name:'SURCE regular: Cirurgia Geral de 2020 a 2024'})).toBeVisible();
 await expect(page.getByText('Cuidados perioperatórios, nutrição e complicações: 26/100',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'}).click();
 await expect(page.getByRole('link',{name:/RESMED\/CE 20[0-9][0-9] · regular, acesso direto/})).toHaveCount(5);
 await expect(page.getByRole('link',{name:'PSU-RESMED/CE 2024.2 — Acesso direto suplementar',exact:true})).toHaveCount(0);
});

test('encontra Palmas Medical pelo PRMMT de 2027 sem habilitar correção ou sugerir vínculo em 2026',async({page})=>{
 await page.goto('/residencia?uf=TO&busca=Palmas+Medical');
 await expect(page.getByRole('status')).toHaveText('1 seleção cadastrada');
 await page.getByRole('link',{name:'PRMMT — Residência Médica Unificada',exact:true}).click();
 await expect(page.getByText('TO · Hospital Palmas Medical')).toBeVisible();
 await expect(page.getByText('Acesso direto: Anestesiologia (3), Medicina de Emergência (1) e Medicina Intensiva (1).')).toBeVisible();
 await expect(page.getByRole('link',{name:'Edital da segunda fase do Palmas Medical'})).toHaveAttribute('href',/Hospital_Medical\.pdf$/);
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
 await expect(page.getByRole('link',{name:/PRMMT.*Ingresso 2026/})).toHaveCount(0);
 await page.goto('/residencia?uf=TO&ano=2026&busca=Palmas+Medical');
 await expect(page.getByRole('status')).toHaveText('0 seleções cadastradas');
});

test('Unimed 2027 mostra cinco blocos completos, sem habilitar correção pré-recurso',async({page})=>{
 await page.goto('/residencia?uf=PB&ano=2027&selecao=unimed-jp');
 await expect(page.getByRole('heading',{name:'Modelo: Unimed João Pessoa — Residência Médica'})).toBeVisible();
 await expect(page.getByText('Caderno de 2027: 60/60 classificadas.',{exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:/Temas observados: Unimed João Pessoa 2027/})).toHaveCount(5);
 await expect(page.getByRole('link',{name:'Abrir cadernos e corrigir minhas respostas'})).toHaveCount(0);
 await expect(page.getByRole('link',{name:'SMS João Pessoa — Residência Médica Municipal',exact:true})).toBeVisible();
});

test('feedback de Residência distingue as quatro alternativas na prática, sem vazar a resposta antes',async({page,request})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/residencia/treino');
 await page.getByRole('button',{name:'Iniciar bloco'}).click();
 const choices=page.getByRole('radio');
 const id=await choices.first().getAttribute('name');
 const resp=await request.post('/api/residencia/treino',{data:{ids:[id],choices:[null]}});
 expect(resp.ok()).toBeTruthy();
 const answer=(await resp.json()).grades[0].answer as number;
 const wrong=(answer+1)%4;
 await expect(page.locator('.answers label[data-verdict]')).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Análise das alternativas'})).toHaveCount(0);
 await choices.nth(wrong).check();
 await page.getByRole('button',{name:'Conferir resposta'}).click();
 await expect(page.getByRole('heading',{name:'Resposta incorreta'})).toBeVisible();
 await expect(page.locator('.answers label[data-verdict="correct"]')).toHaveCount(1);
 await expect(page.locator('.answers label[data-verdict="incorrect"]')).toHaveCount(3);
 await expect(page.locator('.answers label').nth(answer)).toHaveAttribute('data-verdict','correct');
 await expect(page.locator('.answers label').nth(wrong)).toContainText('Sua resposta');
 const review=page.getByRole('list',{name:'Justificativas por alternativa'});
 await expect(review.getByRole('listitem')).toHaveCount(4);
 await expect(review.locator('[data-verdict="correct"]').first()).toBeVisible();
 const rowBg=async (selector:string)=>review.locator(selector).first().evaluate(e=>getComputedStyle(e).backgroundColor);
 expect(await rowBg('li[data-verdict="correct"]')).not.toEqual(await rowBg('li[data-verdict="incorrect"]'));
 await expect(review.getByRole('listitem').nth(wrong)).toContainText('Sua resposta');
 await page.getByRole('checkbox',{name:'Marcar para revisar como dúvida'}).check();
 await page.getByRole('button',{name:'Concluir bloco'}).click();
 await page.getByText(/Questão 1 · Incorreta/).click();
 await expect(page.getByRole('list',{name:'Justificativas por alternativa'}).getByRole('listitem')).toHaveCount(4);
});

test('série autoral abre só casos novos e corrige suas quatro alternativas',async({page})=>{
 await page.goto('/residencia');
 await page.getByRole('link',{name:'Abrir a primeira série autoral'}).click();
 await expect(page.getByRole('heading',{name:'Temas recorrentes · primeira série autoral'})).toBeVisible();
 await page.locator('.practice-panel select').filter({has:page.getByRole('option',{name:'Clínica Médica',exact:true})}).selectOption('Clínica Médica');
 await page.getByRole('button',{name:'Iniciar bloco'}).click();
 await expect(page.getByText(/Na tarde seguinte a uma cirurgia ortopédica/)).toBeVisible();
 await expect(page.getByRole('list',{name:'Justificativas por alternativa'})).toHaveCount(0);
 await page.getByRole('radio',{name:/Cetoacidose diabética euglicêmica/}).check();
 await page.getByRole('button',{name:'Conferir resposta'}).click();
 const reasons=page.getByRole('list',{name:'Justificativas por alternativa'});
 await expect(reasons.locator('li[data-verdict="correct"]')).toHaveCount(1);
 await expect(reasons.locator('li[data-verdict="incorrect"]')).toHaveCount(3);
 await expect(reasons.getByText(/Jejum cirúrgico e inibidor de SGLT2/)).toBeVisible();
 await expect(reasons.getByText('Sua resposta',{exact:true})).toBeVisible();
});


test('segunda série é acessível e permite voltar à primeira sem misturar casos',async({page})=>{
 await page.goto('/residencia');
 await page.getByRole('link',{name:'Abrir a segunda série autoral'}).click();
 await expect(page.getByRole('heading',{name:'Temas recorrentes · segunda série autoral'})).toBeVisible();
 await expect(page.getByText(/5 questões elegíveis/)).toBeVisible();
 await page.getByRole('link',{name:'Ir para a primeira série autoral'}).click();
 await expect(page.getByRole('heading',{name:'Temas recorrentes · primeira série autoral'})).toBeVisible();
});

test('terceira série oferece cinco questões e navegação entre séries no celular',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/residencia');
 await page.getByRole('link',{name:'Abrir a terceira série autoral'}).click();
 await expect(page.getByRole('heading',{name:'Temas recorrentes · terceira série autoral'})).toBeVisible();
 await expect(page.getByText(/5 questões elegíveis/)).toBeVisible();
 await expect(page.getByRole('link',{name:'Ir para a primeira série autoral'})).toBeVisible();
 await page.getByRole('link',{name:'Ir para a segunda série autoral'}).click();
 await expect(page.getByRole('heading',{name:'Temas recorrentes · segunda série autoral'})).toBeVisible();
});
