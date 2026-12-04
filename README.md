# MedStudy Hub Web

Versão **5.0.0-alpha.1**. Primeira etapa da evolução do MedStudy Hub 4.4 para uma aplicação web independente, em Next.js, React, TypeScript e Tailwind CSS. Os 27 capítulos são carregados do acervo modular da 4.4 no build.

## Abrir no Windows

1. Extraia o ZIP.
2. Com Node.js 22.12+ ou 24 LTS instalado, execute `Abrir_MedStudy.cmd`.
3. Após instalar as dependências e compilar, o iniciador abre o navegador em [http://127.0.0.1:3000](http://127.0.0.1:3000). Mantenha a janela do servidor aberta enquanto estudar.

A primeira execução requer conexão para baixar as dependências fixadas no lockfile. Para escolher outra porta, execute `set PORT=3001` em um terminal do Windows antes de usar `npm start` e abra o endereço correspondente.

## Executar e desenvolver

Requer Node.js 22.12+ ou 24 LTS. Na raiz do projeto, execute:

```bash
npm ci
npm run build
npm start
```

Abra [http://127.0.0.1:3000](http://127.0.0.1:3000). Para desenvolver com atualização de código, use `npm run dev`. A compilação produz também a distribuição do servidor Next.js em `.next/standalone`. O comando `npm start` prepara os recursos estáticos e inicia essa distribuição. Use `MEDSTUDY_HOST` para configurar a interface de rede.

## Fluxos disponíveis

| Rota | Funcionalidade |
| --- | --- |
| `/` | Painel de estudo, progresso neste navegador e importação/exportação de backup |
| `/biblioteca` | Pesquisa por capítulo ou especialidade e filtro por grande área |
| `/biblioteca/[slug]` | Capítulo compartilhável por URL, teoria, tratamentos, casos, flashcards de leitura e referências |
| `/pratica` | Treino comentado com filtros de capítulo e dificuldade e correção pelo servidor |
| `/cientifica` | Estado editorial, referências e trechos do acervo consultados nos 27 capítulos |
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

O workflow em `.github/workflows/ci.yml` executa esses passos a cada push ou pull request no futuro repositório. Consulte o [plano de evolução](docs/evolucao.md) para escopo atual, critérios e próximas etapas.

Uso educacional. A revisão clínica independente permanece pendente.

## Edição hospedada

Esta edição reutiliza as rotas e componentes do projeto web com Vinext no runtime de hospedagem. O build gera os recursos estáticos em `dist/client` e o Worker em `dist/server`. A aplicação hospedada é de acesso privado. O histórico de estudos continua salvo no navegador e pode ser transferido por backup JSON.

## Organização para validação

A biblioteca abre pelas cinco grandes áreas e cinco áreas complementares. Cada área organiza seus capítulos por especialidade. Links de capítulos e IDs anteriores do progresso continuam válidos. O Banco de Questões tem filtros independentes de área, especialidade e capítulo.

A Central científica permite navegar pelas 26 coleções do Drive e buscar os 2.861 arquivos catalogados. O inventário contém metadados e links de origem. A incorporação clínica acontece por capítulo, com trecho, data e status registrados. A atualização piloto foi feita em Hipertensão Arterial Sistêmica.
