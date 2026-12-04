# Manutenção editorial e técnica

## Contrato de capítulo

Cada `src/content/topics/<id>.json` tem `schemaVersion`, ID, `legacyIndex`, área, especialidade, título, subtítulo, resumo, seções HTML limitadas a tags de texto, tabela de tratamentos, referências, caso, flashcards, questões e `provenance`. Veja um capítulo existente como referência estrutural. O modelo baixável na aplicação é um rascunho incompleto e não passa pelo build até ser preenchido.

As questões têm quatro alternativas, resposta de índice 0–3, dificuldade, comentário, ID e estado `legacy` ou `editorial`. Para as questões `editorial`, preencher `editorial.why` (quatro justificativas na ordem das alternativas), `editorial.key`, `editorial.ref` e `editorial.url`, além dos campos de consistência. O build verifica integridade e alinhamento das alternativas; não verifica se a resposta é clinicamente correta.

## Fluxo de incorporação do Drive

1. Catalogar arquivo original e localizar páginas/trechos efetivamente lidos. Registrar ano, tipo de fonte, nome e localizador. Não distribuir PDFs, slides ou bancos comerciais.
2. Confrontar com o capítulo existente. Identificar lacunas e pontos sujeitos a atualização.
3. Consultar fontes oficiais vigentes, em especial diretrizes brasileiras quando aplicáveis, sociedades internacionais, PCDT e informações regulatórias. Conferir texto integral; não validar posologia apenas por snippets. Registrar data, contexto e divergências.
4. Produzir teoria original: definição, classificação, fisiopatologia, riscos, apresentação, diagnóstico, exames, diferenciais, tratamento, acompanhamento, complicações, prognóstico. Incluir casos, farmacologia e flashcards.
5. Criar questões fáceis, médias, difíceis e avançadas com gabarito único e análise individual. Planejamento: 50 por tema; não gerar duplicatas para alcançar uma meta.
6. Preencher `provenance` com fontes e localizadores, data, status de revisão, mudanças e limitações. Não rotular conteúdo como validado sem revisão clínica independente.
7. Executar `npm run build`, `npm test` e testes funcionais. Publicar somente após avaliação editorial. A revisão clínica independente permanece necessária antes de qualquer uso assistencial.

## Casos e registro científico

O campo `case` representa o caso original. Acrescente novas vinhetas no array opcional `additionalCases`, com apresentação, pergunta, quatro alternativas, índice do gabarito, comentário e, quando disponível, um objeto `reference` com título e URL HTTPS.

A Central científica lê `provenance` de cada capítulo. Use `reviewDate` (AAAA-MM-DD) para a data editorial, `sourceCoverage` para os trechos consultados do acervo e `externalReview` para fontes de confronto. Para indicar a data de conferência de uma questão específica, preencha `editorial.checkedOn`. A publicação de mudanças na Central segue o mesmo build dos capítulos.

## Identificadores e compatibilidade

IDs são permanentes, mesmo que títulos, especialidade e ordem mudem. Não reutilizar o ID de uma questão cujo conceito ou gabarito tenha mudado materialmente; criar nova questão ou versioná-la no backend. Não remover registros históricos sem uma política explícita de aposentadoria/migração. `legacyIndex` é o índice da v3.3 e não deve ser alterado. A camada de interface ainda usa posições internas para compatibilidade, mas o estado persistido usa IDs estáveis. Backups antigos sem versão explícita e módulos customizados demandam migração separada.

## Dados e privacidade

O estudo é local. Exporte backup regularmente e não inclua prontuários, dados de pacientes ou informações sensíveis em notas. O Google Drive permanece apenas uma fonte editorial, não um mecanismo de login ou sincronização. O SQL proposto não é uma implantação; exige autenticação, regras RLS testadas, endpoint de escrita seguro e revisão antes da produção.
