# Validação da edição web 5.0.0-alpha.1

- Build de produção Next.js concluído com checagem TypeScript e 27 rotas de capítulos pré-renderizadas.
- 12 testes do núcleo anterior e 10 testes Vitest aprovados. A cobertura inclui códigos de erro da API, correção, compatibilidade de backup e gravação conjunta de tentativa e resposta.
- 3 testes Playwright em Chromium sobre o servidor de produção. Cobertura de biblioteca, estudo de capítulo, caso guiado, Central científica, resposta pela API, persistência no caderno 4.4, importação após confirmação e recarregamento.
- As 27 rotas foram abertas a 390 px. Painel, biblioteca, capítulo, prática e Central científica também foram testados a 320, 820 e 1440 px sem transbordamento horizontal.
- Os testes foram executados em Linux. O iniciador Windows integra o pacote, com os mesmos comandos de instalação e build. A execução do arquivo CMD em Windows não foi verificada.
