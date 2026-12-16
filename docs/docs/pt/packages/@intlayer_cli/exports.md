---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "Documentação do pacote @intlayer/cli"
description: Ferramenta CLI para o Intlayer, fornecendo comandos para construir e auditar dicionários.
keywords:
  - "@intlayer/cli"
  - cli
  - ferramentas
  - internacionalização
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` removido, o CLI é distribuído em `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentação unificada para todos os exports"
author: aymericzip
---

# Pacote @intlayer/cli

O pacote `@intlayer/cli` fornece um conjunto de comandos para gerenciar dicionários do Intlayer e a configuração.

## Instalação

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> Se o pacote `intlayer` já estiver instalado, o cli é instalado automaticamente. Pode saltar este passo.

## Exportações

### Comandos CLI (Funções)

O pacote exporta funções que alimentam os comandos da CLI, permitindo que você acione operações do Intlayer programaticamente.

Importação:

```tsx
import { build } from "@intlayer/cli";
```

| Function                  | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| `build`                   | Constrói os dicionários do Intlayer.                   |
| `liveSync`                | Sincroniza os dicionários em tempo real.               |
| `pull`                    | Puxa dicionários de uma fonte remota.                  |
| `push`                    | Envia dicionários para uma fonte remota.               |
| `testMissingTranslations` | Executa testes nos dicionários.                        |
| `fill`                    | Preenche dicionários com traduções em falta usando IA. |
| `reviewDoc`               | Revisa a documentação para internacionalização.        |
| `translateDoc`            | Traduz a documentação usando IA.                       |
