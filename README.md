# MedStudy Hub Web

Versão **5.0.0-alpha.1**. Primeira etapa da evolução do MedStudy Hub 4.4 para uma aplicação web independente, em Next.js, React, TypeScript e Tailwind CSS. A edição reúne 250 capítulos e 595 questões. O acervo modular da 4.4 é carregado no build.

## Abrir a edição offline

No GitHub, abra **Actions → Validação web** e selecione uma execução aprovada. Baixe o artefato **MedStudy_Hub_Offline**, extraia os dois arquivos ZIP em sequência e abra `MedStudy_Hub.html` no navegador. Não precisa de Node.js. Os links para materiais originais do Drive continuam exigindo conexão e permissão.

Resumo da [versão de referência](docs/versao-referencia.md), do [lote 1 de teoria](docs/lote-teoria-01.md), do [lote 2 de teoria](docs/lote-teoria-02.md), do [lote 3 de teoria](docs/lote-teoria-03.md) e do [fechamento editorial](docs/ciclo-editorial-04-a-06.md).

## Executar o projeto no Windows

1. Extraia o ZIP.
2. Com Node.js 22.12+ ou 24 LTS instalado, execute `Abrir_MedStudy.cmd`.
3. Após instalar as dependências e compilar, o iniciador abre o navegador em [http://127.0.0.1:3000](http://127.0.0.1:3000). Mantenha a janela do servidor aberta enquanto estudar.

A primeira execução requer conexão para baixar as dependências fixadas no lockfile. O iniciador padrão abre a porta 3000.

## Executar e desenvolver

Requer Node.js 22.12+ ou 24 LTS. Na raiz do projeto, execute:

```bash
npm ci
npm run build
npm start
```

Abra [http://127.0.0.1:3000](http://127.0.0.1:3000). Para desenvolver com atualização de código, use `npm run dev`. O build com Vinext gera os recursos estáticos em `dist/client` e o Worker em `dist/server`. O comando `npm start` usa o Wrangler para abrir a edição web local em `127.0.0.1:3000`.

## Fluxos disponíveis

| Rota | Funcionalidade |
| --- | --- |
| `/` | Painel de estudo, progresso neste navegador e importação/exportação de backup |
| `/biblioteca` | Pesquisa por capítulo ou especialidade e filtro por grande área |
| `/biblioteca/[slug]` | Capítulo compartilhável por URL, teoria, tratamentos, casos, flashcards de leitura e referências |
| `/pratica` | Treino comentado com filtros de capítulo e dificuldade e correção pelo servidor |
| `/cientifica` | Estado editorial, referências e trechos do acervo consultados por capítulo |
| `/caderno.html` | Caderno 4.4 completo, com simulados, caderno de erros, notas e repetição espaçada |
| `/api/saude` | Resposta de saúde do processo web |

O caderno e a interface web compartilham o progresso quando abertos no mesmo endereço do servidor. Para trazer dados de uma versão aberta como arquivo HTML ou em outro endereço, exporte o backup no painel anterior e importe-o no painel web. A importação pede confirmação porque substitui o estado local. A sessão de treino web corrige no servidor e grava o histórico neste navegador.

O acervo canônico ainda fica em `legacy/src/content`. Antes de atualizar capítulos, leia [manutenção editorial](legacy/docs/maintenance.md). Atualize os JSONs e compile. Preserve os IDs de capítulos, questões e flashcards. O projeto inclui a validação editorial e estrutural da 4.4.

## Verificação

```bash
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

O workflow em `.github/workflows/ci.yml` executa esses passos a cada push ou pull request no repositório. Consulte o [plano de evolução](docs/evolucao.md) para escopo atual, critérios e próximas etapas.

Uso educacional. Em 05/12/2026, o responsável informou ter concluído a revisão clínica da versão de 80 capítulos (commit `7e63eeadb8417fde93ba04aa7edb43ac9be5762e`). O relato não equivale a comprovação de revisão clínica independente por capítulo e não inclui capítulos ou alterações posteriores.

## Edição hospedada

Esta edição reutiliza as rotas e componentes do projeto web com Vinext no runtime de hospedagem. O build gera os recursos estáticos em `dist/client` e o Worker em `dist/server`. A aplicação hospedada é de acesso privado. O histórico de estudos continua salvo no navegador e pode ser transferido por backup JSON.

## Organização para validação

A biblioteca abre pelas cinco grandes áreas e cinco áreas complementares. Cada área organiza seus capítulos por especialidade. Links de capítulos e IDs anteriores do progresso continuam válidos. O Banco de Questões tem filtros independentes de área, especialidade e capítulo.

A Central científica permite navegar pelas 26 coleções do Drive e buscar os 2.861 arquivos catalogados. O inventário contém metadados e links de origem. A incorporação clínica acontece por capítulo, com trecho, data e status registrados. Consulte a [conferência do acervo](docs/auditoria-acervo-2026-12-05.md) para escopo e validação.
