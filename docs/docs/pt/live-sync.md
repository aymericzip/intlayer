---
createdAt: 2026-07-08
updatedAt: 2026-12-24
priority: 8
title: Live Content | Atualize o conteúdo do seu app em produção sem rebuild
description: Atualize o conteúdo de uma aplicação em execução, também em produção, a partir do Intlayer Studio ou do editor visual, sem reconstruí-la nem reimplantá-la.
keywords:
  - Sincronização ao vivo
  - Live Content
  - Studio
  - Editor Visual
  - Internacionalização
  - Documentação
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Renomeia a configuração `liveSync` para `liveContent`. Modo proxy (`intlayer live 3000:4143`), rotas live em `/_intlayer`, `liveSyncURL` opcional (apenas origem), as páginas são atualizadas sem recarregar em todos os modos de import, nada é gravado em `.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Movido da documentação do CMS Intlayer para sua própria página"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Adiciona documentação sobre live sync"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Substitui o campo `hotReload` por `liveSync`"
author: aymericzip
---

# Intlayer Live Content

O Live Content atualiza o conteúdo de um app em execução, também em produção, sem rebuild nem novo deploy: as alterações feitas no [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) ou no editor visual chegam até ele. As páginas abertas são atualizadas sem recarregar, e seu servidor renderiza o novo conteúdo.

A sua aplicação mantém o conteúdo do seu build. O `intlayer live` roda ao lado dela, mantém as mudanças do Studio na memória e serve apenas os dicionários que mudaram desde o build. Ele nunca grava em `.intlayer`, então funciona em contêineres somente leitura.

## Tabela de conteúdos

<TOC/>

## Ativando o Live Content

<Steps>
<Step number={1} title="Ative na sua configuração">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Chave de acesso do seu projeto, para receber as mudanças do Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Faça o build da sua aplicação novamente após essa mudança: cada dicionário carrega uma revisão com a qual o Live Content compara. O Live Content funciona com todos os `importMode`.

As rotas live ficam sempre em `/_intlayer`. Sem `liveContent.url`, as páginas as procuram na origem da sua aplicação: o modo proxy abaixo as serve ali, então funciona em qualquer domínio sem alterar CORS nem CSP.

</Step>
<Step number={2} title="Inicie sua aplicação atrás do intlayer live">

`intlayer live 3000:4143` escuta na porta `3000`, inicia a sua aplicação na porta `4143`, encaminha a ela cada requisição e serve as rotas live em `/_intlayer`. A sua aplicação recebe sua porta na variável de ambiente `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

O Vite não lê `PORT`: passe a segunda porta com `--port`. Com `--strictPort`, o Vite para em vez de mudar para outra porta quando esta está ocupada.

  </Tab>
  <Tab label="Servidor Node" value="node">

Para um servidor gerado por TanStack Start, React Router, Nuxt, SvelteKit, SolidStart ou Astro que lê `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

A aplicação roda em um dispositivo, não atrás de um proxy: inicie o `intlayer live` sozinho e aponte `liveContent.url` para o IP do seu computador.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 no emulador Android
},
```

  </Tab>
</Tabs>

Sem portas, o `intlayer live` roda sozinho e não serve a sua aplicação. Defina `liveContent.url` com a origem dele, sem caminho: o `intlayer live` escuta na porta dessa URL (`4000` quando ela não tem uma).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

O `intlayer live` para na inicialização quando uma `liveContent.url` local não aponta para a porta em que ele escuta, como `http://localhost:4000` com `intlayer live 3000:4143`. Atrás de um reverse proxy, em que a URL pública tem outra porta, defina `liveContent.port` com a porta em que o `intlayer live` escuta.

</Step>
<Step number={3} title="Edite um dicionário no Studio">

Abra a sua aplicação e salve uma mudança no Studio: os componentes que exibem esse dicionário são atualizados em poucos segundos.

</Step>
</Steps>

## Como o conteúdo é atualizado

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Os navegadores** mantêm um fluxo de eventos aberto enquanto um componente exibe conteúdo. Quando um dicionário exibido muda, eles carregam esse dicionário apenas no locale exibido e depois renderizam novamente os componentes que o leem.
- **O seu servidor** verifica o estado no máximo uma vez por segundo durante a renderização e serve o conteúdo anterior nesse meio-tempo. Quando iniciado pelo `intlayer live`, ele recebe as mudanças assim que acontecem.
- **React Native** verifica o estado a cada 10 segundos enquanto a aplicação está em primeiro plano.

Cada framework renderiza a mudança da seguinte forma:

| Framework                                                 | Renderização no servidor                                                                           | Navegador                                                                             |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Next.js                                                   | Renderiza o novo conteúdo e o envia com o HTML. As páginas abertas atualizam os Server Components. | Faz a hidratação com o conteúdo enviado pelo servidor e depois acompanha as mudanças. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Os componentes renderizam o conteúdo do build.                                                     | Fazem a hidratação com o conteúdo do build e depois exibem o novo conteúdo.           |
| Aplicações de página única com Vite                       | Nenhuma.                                                                                           | Exibe o novo conteúdo.                                                                |
| Páginas Astro, loaders, rotas de API (`getIntlayer`)      | Lê o novo conteúdo.                                                                                | As islands seguem o framework delas, acima.                                           |
| React Native                                              | Nenhuma.                                                                                           | Exibe o novo conteúdo.                                                                |

As [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md) usam a mesma conexão. Sem Live Content, o `intlayer build` inclui os valores dos flags e os experimentos do Studio quando uma chave de acesso está configurada.

## Fazendo o deploy do Live Content

<Steps>
<Step number={1} title="Exponha uma única porta">

No modo proxy, a sua aplicação e as rotas live compartilham a porta pública (`3000` acima). Com Docker, publique apenas essa porta. Atrás de um domínio, encaminhe o site inteiro para ela: não é necessário subdomínio nem rota extra.

</Step>
<Step number={2} title="Mantenha o fluxo de eventos sem buffer">

O `intlayer live` responde a `/_intlayer/events` com `X-Accel-Buffering: no`, que o nginx respeita. Para outro reverse proxy ou load balancer, desative o buffering de respostas para esse caminho e permita conexões que permanecem abertas.

</Step>
<Step number={3} title="Permita que ele alcance o backend do Intlayer">

O `intlayer live` mantém uma conexão HTTPS aberta com `studio.backendURL` (`https://back.intlayer.org` por padrão) para receber as mudanças do Studio. Permita essa conexão de saída.

</Step>
</Steps>

## Notas e restrições

- Uma página Next.js renderizada no build (estática) mantém o conteúdo do seu build nos Server Components: torne-a dinâmica para exibir as mudanças. Os componentes de cliente são atualizados em todas as páginas.
- Com uma `liveContent.url` em uma origem diferente da do seu site, apenas as páginas dos domínios de `auth.applicationURL` e as páginas locais podem ler as rotas live. As outras origens recebem um `403`.
- Uma `liveContent.url` em outra origem que não a do seu site deve ser permitida no `connect-src` da sua política de segurança (CSP).
- Se o `intlayer live` não puder ser alcançado, as páginas abertas mantêm o último conteúdo recebido e se reconectam sozinhas.
- As rotas `/_intlayer` são públicas e somente leitura. O conteúdo e as flags só mudam no Studio, com uma conta ou chave de acesso com permissão de escrita. O `clientSecret` nunca chega ao navegador.
- Os visitantes podem ler todas as flags e todos os dicionários servidos. Nunca coloque um segredo neles e verifique as permissões no seu servidor, não com uma flag.

## FAQ

<FAQ>

<Question title="O intlayer live grava na pasta .intlayer?">

Não. Ele lê `.intlayer` na inicialização e mantém as mudanças do Studio na memória. O seu contêiner pode montá-la como somente leitura.

</Question>
<Question title="O Live Content deixa as minhas páginas mais lentas?">

Não. Os componentes nunca esperam pelo Live Content: até que um dicionário alterado seja carregado, eles exibem o conteúdo anterior. Apenas os dicionários que mudaram desde o build são carregados. Um build sem `liveContent` remove o código do Live Content do bundle.

</Question>
<Question title="Preciso de importMode: 'fetch'?">

Não. Todos os modos de import acompanham as mudanças do Studio.

</Question>

</FAQ>

## Links úteis

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [Editor Visual do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)
- [Guia de Auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)
