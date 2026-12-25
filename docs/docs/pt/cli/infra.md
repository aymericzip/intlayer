---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: hospedar o Intlayer Studio"
description: "Instale o app desktop do Intlayer ou hospede o Intlayer Studio com Docker, como contêiner tudo em um ou stack Docker Compose."
keywords:
  - CLI
  - Infraestrutura
  - Auto-hospedagem
  - Aplicativo desktop
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "Adicionar o comando init infra"
author: aymericzip
---

# Comando Intlayer CLI Init Infra

## Descrição

O `init infra` configura o Intlayer na sua máquina: o app desktop ou um Studio auto-hospedado. Ele baixa o instalador hospedado (`https://intlayer.org/install.sh` no macOS / Linux, `https://intlayer.org/install.ps1` no Windows) e o executa no seu terminal, de modo que as perguntas e o progresso chegam sem alterações.

O comando pergunta como você deseja executar o Intlayer, ou permite pular a etapa:

- **Aplicativo desktop**: baixa o painel nativo para seu SO e CPU e depois o abre ou instala. Ele se comunica com o backend Intlayer Cloud.
- **Docker tudo-em-um**: painel + API + MongoDB + Redis + MinIO em um contêiner com um volume. Grava os segredos gerados em `./intlayer.env` e baixa `intlayer/cms-all`.
- **Docker Compose**: um contêiner por serviço, para auto-hospedagem escalável. Grava `docker-compose.yml` e `.env` em `./intlayer/` e baixa as imagens.

A CLI executa o instalador hospedado em vez de reimplementar suas etapas, então `npx intlayer init infra` e `curl -fsSL https://intlayer.org/install.sh | sh` fazem a mesma instalação.

## Uso

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

A mesma etapa é oferecida na lista de verificação de `npx intlayer init --interactive`, em **Infraestrutura (aplicativo desktop / auto-hospedagem)**.

## Opções

- `-m, --mode <mode>` - Opcional, mas obrigatório sem terminal. Pula o menu: `desktop`, `docker` (tudo-em-um) ou `compose`. Qualquer outro valor encerra com um erro que lista esses modos.

## Exemplos

### Escolha o modo interativamente

```bash
npx intlayer init infra
```

### Instalar o aplicativo desktop

```bash
npx intlayer init infra --mode desktop
```

### Auto-hospedagem com o contêiner tudo-em-um

```bash
npx intlayer init infra --mode docker
```

### Auto-hospedagem com Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Exemplo de saída

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

Dado um domínio (por exemplo `example.org`), o instalador sugere `https://studio.example.org` para o painel e `https://back.example.org` para a API, e os grava no arquivo de ambiente. Como a imagem publicada do painel só funciona em `localhost`, ele então faz você gerar o build a partir do repositório.

- [Domínio personalizado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md#custom-domain)

## Configurações do instalador

A CLI repassa estas variáveis de ambiente ao instalador. Defina-as antes de executar o comando:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Variável                  | Padrão                    | Aplica-se a | Descrição                                                                  |
| ------------------------- | ------------------------- | ----------- | -------------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(solicitado)_            | todos       | `desktop`, `docker` ou `compose`, ao executar o instalador (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop     | Onde o instalador do aplicativo é salvo                                    |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker      | Imagem tudo-em-um a ser baixada                                            |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker      | Onde gravar o arquivo de ambiente                                          |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker      | Nome do contêiner                                                          |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker      | Volume nomeado montado em `/data`                                          |
| `INTLAYER_APP_PORT`       | `3000`                    | docker      | Porta do host para o painel                                                |
| `INTLAYER_API_PORT`       | `3100`                    | docker      | Porta do host para a API                                                   |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker      | Porta do host para o console MinIO                                         |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose     | Onde `docker-compose.yml` e `.env` são gravados                            |
| `INTLAYER_SELFHOST_REF`   | `main`                    | ambos       | Ref Git de onde o arquivo compose e modelo env são obtidos                 |

> As variáveis de porta alteram apenas o lado do **host** do mapeamento. As imagens publicadas têm `http://localhost:3000` e `http://localhost:3100` compilados no bundle do painel, portanto mantenha os padrões a menos que construa suas próprias imagens.

- [guia de auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md#limitations)

## Requisitos

- **Aplicativo desktop** precisa de [Node.js](https://nodejs.org): o app incorpora o servidor do painel e o inicia com o binário `node` da máquina.
- **Modos Docker** precisam de [Docker](https://docs.docker.com/get-docker/) (Docker Desktop com backend WSL 2 no Windows). O modo Compose também requer o plugin `docker compose`.

## Notas

- Executar novamente é seguro e serve como atualização: o instalador nunca sobrescreve um arquivo de ambiente existente, baixa as imagens mais recentes e mantém seus segredos.
- O instalador é baixado em um diretório temporário e excluído ao terminar, qualquer que seja o resultado.
- O comando sai com o código do instalador. Se o download falhar, a CLI exibe o comando `curl … | sh` (ou `irm … | iex`) para executar o instalador diretamente.
- Os modos Docker precisam de um serviço de e-mail para enviar os e-mails de login. O instalador solicita um. Se você pular a pergunta, ou executar sem terminal (todas as perguntas são puladas), configure o Resend ou SMTP no arquivo de ambiente gerado: consulte [Mailer global](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md#global-mailer).

## Relacionado

- [Guia de auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)
- [Inicializar Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
