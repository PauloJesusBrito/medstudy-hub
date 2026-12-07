import {expect,test} from '@playwright/test';

test('filtra Palmas, vê material oficial, inicia simulado e corrige só depois de entregar',async({page})=>{
 await page.goto('/residencia');
 await page.getByLabel('Estado').selectOption('TO');
 await page.getByRole('button',{name:'Filtrar seleções'}).click();
 await expect(page.getByRole('status')).toHaveText('1 seleção cadastrada');
 await page.getByRole('link',{name:'Residência em MFC — Palmas',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Modelo: Residência em MFC — Palmas'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Fonte oficial da edição'})).toHaveAttribute('href',/diariooficial.palmas/);
 await page.getByRole('link',{name:'Simulado cronometrado'}).click();
 await page.getByRole('button',{name:'Iniciar simulado'}).click();
 await expect(page.getByRole('timer')).toBeVisible();
 await page.getByRole('radio').first().check();
 await expect(page.getByText(/Gabarito:/)).toHaveCount(0);
 await page.getByRole('button',{name:'Entregar simulado'}).click();
 await expect(page.getByRole('heading',{name:'Resultado do simulado'})).toBeVisible();
 await expect(page.getByText(/1 respondidas · 9 em branco/)).toBeVisible();
 await page.getByRole('link',{name:'Ver painel de desempenho'}).click();
 await page.getByLabel('Histórico').selectOption('residency-exam');
 await expect(page.getByRole('progressbar')).toHaveCount(1);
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
