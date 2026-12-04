# Registro de validação — 4.0.0-alpha.1

Data: 03/12/2026.

## Integridade e compilação

- Migração: 25 capítulos, 10 áreas, 167 questões (47 com comentários individuais das quatro alternativas), 168 seções teóricas, 115 registros terapêuticos, 25 casos e 99 flashcards. Os dados médicos de 3.3 não passaram por nova revisão clínica.
- TypeScript compilado em modo estrito; validação estrutural do manifesto/IDs/questões/referências e sintaxe JavaScript concluídas.
- 12 testes automatizados de núcleo (`npm test`): todos aprovados. Incluem preservação de progresso após reordenação de capítulos e questões, backup v3/v4, recusa de backup inválido, indisponibilidade de armazenamento e métricas.
- Chromium headless: `tests/browser_smoke.py` passou. Abertura de todos os 25 capítulos a 390 px; banco filtrado, correção comentada, retorno à teoria, retomada sem duplicação de tentativa, registro único de resposta do capítulo, notas, revisão de flashcards, analytics e simulado. Cinco telas (painel, biblioteca, questões, desempenho e teoria) testadas em 320, 360, 390, 430, 768, 820, 1024, 1280, 1440 e 1920 px; nenhuma rolagem horizontal do documento; tabelas mantêm rolagem própria. Nenhum erro JS nos fluxos cobertos.

## Restrições

- O navegador de teste bloqueou a navegação `file://`; os testes utilizaram `page.set_content` e armazenamento em memória controlado. Persistência real no dispositivo, transferência de arquivo, instalação PWA e service worker não foram validados ponta a ponta neste ambiente. O núcleo de armazenamento foi testado isoladamente.
- Não foram testados todos os navegadores/dispositivos físicos, acessibilidade completa, segurança de produção ou carga de milhares de usuários.
- Não há backend remoto, autenticação, sincronização ou implantação ativa. O SQL Supabase/PostgreSQL e pipeline CI são arquivos preparatórios, não serviços implantados. Registro npm indisponível impediu a migração React/Next.js nesta entrega.
- 120 questões legadas ainda carecem de justificativa individual de todas as alternativas; classificação de dificuldade é editorial, não psicométrica. A revisão clínica independente continua pendente para todo o conteúdo. Não há novos conteúdos do Drive nesta edição.
