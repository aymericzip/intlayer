---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: sincronizar conteúdo do Studio"
description: "Use o Live Content do Intlayer para aplicar alterações feitas no Studio à sua aplicação em execução, sem rebuild nem novo deploy."
keywords:
  - Live Content
  - Studio
  - Runtime
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Comandos Live Content

O Live Content aplica as alterações de conteúdo do Studio à sua aplicação em tempo de execução, sem rebuild nem novo deploy. As atualizações são enviadas para um servidor Live Content, que atualiza os dicionários lidos pela aplicação. Veja [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

O `intlayer live` corre à frente da sua aplicação (`npx intlayer live 3000:4143 --with 'next start'`) ou na sua própria porta (`npx intlayer live --with 'next start'`). Veja os [esquemas das duas configurações](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md) e [como verificar que funciona](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md).

## Argumentos:

- **`[ports]`**: Porta pública e porta da sua aplicação, como `3000:4143`. O `intlayer live` serve a aplicação e as rotas live na primeira porta. Veja [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md).

- **`--with`**: Comando que inicia a sua aplicação. O `intlayer live` para quando ela para, com o mesmo código de saída.

  > Exemplo: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: Arquivo que guarda o conteúdo do Studio entre duas execuções. É servido no arranque enquanto o Studio estiver inacessível, e ignorado se for mais antigo que o build.

  > Exemplo: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Opções de configuração:**

- **`--base-dir`**: Especifica o diretório base do projeto. Para recuperar a configuração do intlayer, o comando irá procurar pelo arquivo `intlayer.config.{ts,js,json,cjs,mjs}` no diretório base.

- **`--no-cache`**: Desativa o cache.

  > Exemplo: `npx intlayer live --no-cache`

- **`--ci`**: Executa o comando em cada projeto Intlayer do monorepo (ou apenas no atual quando executado de dentro de um diretório de projeto). Credenciais por projeto podem ser injetadas via `INTLAYER_PROJECT_CREDENTIALS`, um objeto JSON que associa cada caminho de projeto a `{ "clientId", "clientSecret" }`.

  > Exemplo: `npx intlayer live --ci`

**Opções de log:**

- **`--verbose`**: Ativa o log detalhado para depuração. (padrão é true ao usar CLI)
