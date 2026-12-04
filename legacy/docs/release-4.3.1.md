# Release 4.3.1 — aprofundamento de derrame pleural

Data: 03/12/2026. Esta entrega mantém 27 capítulos e aprofunda somente um. Os outros 26 arquivos JSON de conteúdo permanecem idênticos byte a byte. IDs das seis questões e cinco flashcards anteriores preservados.

## Conteúdo
- 9 → 18 seções de derrame pleural; 6 → 22 questões, todas com quatro comentários; 5 → 17 flashcards; 0 → 4 registros terapêuticos. Caso clínico anterior mantido.
- Fontes do Drive: resumo de Philippe Colares, 2026, pp. 13–37 consultadas nesta etapa (início consultado na 4.2); livro extensivo Ricardo Siufi, 2026, pp. 6–13, leitura parcial. Referências, alcance e divergências registrados no capítulo e em provenance.sourceCoverage. Não foram lidos integralmente o extensivo, as videoaulas ou as imagens.
- Confronto dirigido com BTS, ERS, AAFP, Ministério da Saúde e ICMR; não constitui revisão sistemática. Doses não verificadas foram explicitamente assinaladas. Revisão clínica independente pendente.
- Metas de 50 questões por capítulo, mais casos e central de gestão científica global ainda não concluídas.

## QA
- npm run build: aprovado, com validação dos contratos e compilação TypeScript.
- npm test: 12/12 aprovados (test-results-4.3.1.txt).
- Chromium: teste inicial detectou transbordamento das novas tabelas. Correção por contêiner de rolagem; nova execução aprovada (browser-results-4.3.1.txt). Todos os 27 capítulos a 390 px; cinco telas de regressão em 10 larguras, armazenamento em memória controlado. Não verifica implantação, PWA, persistência real em dispositivos ou revisão clínica.
