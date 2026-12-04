# Evolução do MedStudy Hub

O produto organiza estudo médico por especialidade e capítulo. A experiência integrada começa na teoria, segue para aplicação em casos e questões, e permite rastrear as fontes e o estado editorial. A expansão do acervo segue em lotes aprofundados, com teoria, farmacologia, casos guiados, flashcards e questões em quatro dificuldades com justificativas rastreáveis.

| Fase | Escopo | Critério para concluir |
| --- | --- | --- |
| 1. Base web | Next.js, React, TypeScript e Tailwind. Biblioteca, leitura, prática comentada, Central científica, backup e acesso ao caderno completo. | Build reproduzível e fluxo de estudo validado no navegador, com versão anterior importável. |
| 2. Contas e dados | Supabase Auth e PostgreSQL. Definir a representação de progresso por versão, integrar sessão e migrar o backup com confirmação. | Duas contas reais de teste validam isolamento via RLS. Testar importação, reenvio de tentativa e sincronização em dois navegadores. |
| 3. Homologação | Repositório GitHub, GitHub Actions e ambiente Vercel dedicado. Variáveis, logs de erros e testes de navegação. | Pipeline verde e jornada completa aprovada no ambiente de homologação com conta de teste. |
| 4. Piloto | Fluxo editorial com rastreabilidade, comparação de fontes e revisão independente. Avaliação de qualidade e desempenho com SonarQube e k6 conforme o piloto. | Definir conteúdo elegível para o piloto, acompanhar falhas e obter retorno de usuários nos fluxos principais. |

A fase 1 mantém correção no servidor e dados de progresso no navegador. O esquema SQL em `legacy/database` é o ponto de partida da fase 2. Antes de aplicá-lo, alinhar a migração e o fluxo de tentativas com a API, implementar autenticação e validar as políticas de isolamento em ambiente separado. O endpoint atual atende treino comentado. Um futuro modo avaliativo precisa manter o gabarito e o registro de tentativas sob controle do servidor desde a criação da sessão.

O plano técnico prevê componentes de interface compartilhados e pesquisa semântica com pgvector em uma etapa em que haja catálogo e metadados suficientes para avaliá-la. A disponibilização externa depende do destino do repositório, do projeto Supabase e da homologação. O projeto atual pode rodar localmente de forma independente.
