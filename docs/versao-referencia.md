# Versão de referência do MedStudy Hub

O marco proposto para a tag `v5.0.0-alpha.1` é o commit `6194cdf08ccd9fd8641c58f0464081f0af7603fb`, importado no GitHub com os 18 commits originais. Ela reúne 46 capítulos, 391 questões, 149 flashcards, 38 casos clínicos e 2.861 registros do acervo do Drive.

O workflow **Validação web** roda testes de conteúdo, TypeScript, build e testes de navegador. Cada execução aprovada publica o artefato **MedStudy_Hub_Offline**. A tag do marco inicial é criada uma vez por uma conta com permissão para publicar referências que contêm workflows. Em um clone autenticado no GitHub, use:

```sh
git tag v5.0.0-alpha.1 6194cdf08ccd9fd8641c58f0464081f0af7603fb
git push origin refs/tags/v5.0.0-alpha.1
```

Para abrir a edição offline, baixe o artefato, extraia os arquivos ZIP e abra `MedStudy_Hub.html`. Os arquivos originais do Drive exigem internet e permissão na conta Google. A revisão clínica independente continua registrada por capítulo na Central científica.
