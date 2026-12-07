import { expect, test } from '@playwright/test';

test('banco geral mantém o sorteio sem repetição após recarregar e retoma o bloco certo', async ({ page }) => {
  await page.goto('/pratica?tema=derrame-pleural');
  const block = () => page.evaluate(() => (JSON.parse(localStorage.getItem('msh_v4_stable_state') ?? '{}').msh_study_run?.ids ?? []) as string[]);
  await expect(page.getByRole('status')).toHaveText('50 questões disponíveis');
  await page.getByRole('button', {name:'Sortear questões'}).click();
  await expect(page.getByText('Questão 1 de 10')).toBeVisible();
  const first = await block();
  expect(new Set(first).size).toBe(10);
  await page.reload();
  await page.getByRole('button', {name:'Sortear questões'}).click();
  await expect(page.getByText('Questão 1 de 10')).toBeVisible();
  const second = await block();
  expect(new Set([...first,...second]).size).toBe(20);
  await page.goto('/pratica?retomar=1');
  await expect(page.getByText('Questão 1 de 10')).toBeVisible();
  expect(await block()).toEqual(second);
});

test('caderno offline também guarda o sorteio por recorte sem misturar a correção', async ({ page, context }) => {
  await context.route(/^https?:\/\//, route => route.abort());
  await page.goto(new URL('../src/generated/portable.html', import.meta.url).href);
  const block = () => page.evaluate(() => (JSON.parse(localStorage.getItem('msh_v4_stable_state') ?? '{}').msh_study_run?.ids ?? []) as string[]);
  const start = async () => {
    await page.getByRole('link', {name:'Banco de Questões',exact:true}).click();
    await page.getByRole('button', {name:'Iniciar sessão'}).click();
    await expect(page.getByText('Treino comentado / 1 de 10')).toBeVisible();
    return block();
  };
  const first = await start();
  await page.reload();
  const second = await start();
  expect(new Set([...first,...second]).size).toBe(20);
});
