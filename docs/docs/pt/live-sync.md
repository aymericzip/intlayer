---
createdAt: 2026-07-08
updatedAt: 2026-12-28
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
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit e SolidStart renderizam o novo conteúdo no servidor, rota `/_intlayer/health`, opção `--snapshot`, `intlayer live` para junto com a sua app. Configuração `liveSync` renomeada para `liveContent`. Modo proxy (`intlayer live 3000:4143`), rotas live sob `/_intlayer`, `liveSyncURL` opcional (apenas origem), as páginas atualizam sem recarregar em todos os modos de importação, nada é escrito em `.intlayer`"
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

## Duas formas de executar o intlayer live

|                           | Atrás do `intlayer live` (proxy)              | Na própria porta                                                                  |
| ------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------- |
| Comando                   | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                               |
| `liveContent.url`         | Não definido                                  | Origem pública do `intlayer live`                                                 |
| Portas públicas           | Uma                                           | Duas: a sua app e o `intlayer live`                                               |
| `connect-src` da sua CSP  | Sem alteração                                 | Precisa permitir `liveContent.url`                                                |
| Se o `intlayer live` cair | O seu site também cai                         | O seu site mantém o último conteúdo recebido                                      |
| Escolha quando            | Você inicia o servidor da sua app             | A sua app é estática numa CDN, roda num dispositivo ou já está atrás do seu proxy |

### Atrás do intlayer live

![Modo proxy: o navegador fala apenas com o intlayer live, que encaminha as requisições ao seu servidor web e recebe as mudanças do Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. O `intlayer live` conecta-se ao Studio com a sua chave de acesso e recebe cada mudança.
2. Ele encaminha cada requisição ao seu servidor web, exceto as que estão sob `/_intlayer`.
3. O navegador recebe as páginas e as mudanças da mesma origem.

### Na própria porta

![Porta própria: o navegador recebe as páginas do seu servidor web e as mudanças do intlayer live, que escuta em outra porta](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. O `intlayer live` conecta-se ao Studio com a sua chave de acesso e recebe cada mudança.
2. O seu servidor web lê o conteúdo alterado do `intlayer live` para renderizar as páginas.
3. O navegador recebe as páginas do seu site e as mudanças de `liveContent.url`.

## Como o conteúdo é atualizado

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Os navegadores** mantêm um fluxo de eventos aberto enquanto um componente exibe conteúdo. Quando um dicionário exibido muda, eles carregam esse dicionário apenas no locale exibido e depois renderizam novamente os componentes que o leem.
- **O seu servidor** mantém em memória os dicionários alterados: renderizar uma página nunca envia uma requisição. Iniciado pelo `intlayer live` (`--with`), começa com o conteúdo atual e recebe as mudanças assim que acontecem. Iniciado sozinho, verifica o estado no máximo uma vez por segundo durante a renderização e serve o conteúdo anterior nesse meio-tempo.
- **React Native** verifica o estado a cada 10 segundos enquanto a aplicação está em primeiro plano.

Cada framework renderiza a mudança da seguinte forma:

| Framework                                                  | Renderização no servidor                                                                           | Navegador                                                                             |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Next.js                                                    | Renderiza o novo conteúdo e o envia com o HTML. As páginas abertas atualizam os Server Components. | Faz a hidratação com o conteúdo enviado pelo servidor e depois acompanha as mudanças. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart  | Renderiza o novo conteúdo e o envia com o HTML.                                                    | Faz a hidratação com o conteúdo enviado pelo servidor e depois acompanha as mudanças. |
| Outros servidores (Angular, Preact, Lit, Solid 2, Vue SSR) | Os componentes renderizam o conteúdo do build.                                                     | Fazem a hidratação com o conteúdo do build e depois exibem o novo conteúdo.           |
| Aplicações de página única com Vite                        | Nenhuma.                                                                                           | Exibe o novo conteúdo.                                                                |
| Páginas Astro, loaders, rotas de API (`getIntlayer`)       | Lê o novo conteúdo.                                                                                | As islands seguem o framework delas, acima.                                           |
| React Native                                               | Nenhuma.                                                                                           | Exibe o novo conteúdo.                                                                |

O SvelteKit precisa de um hook para enviar o conteúdo com o HTML. Sem ele, os componentes renderizam no servidor o conteúdo do build:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` é o seu hook existente, se houver
export const handle = sequence(handleLiveContent, handleLocale);
```

Após uma mudança, as páginas Next.js abertas atualizam os Server Components em um momento aleatório dentro de 3 segundos, para não chegarem todas ao seu servidor de uma vez.

As [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md) usam a mesma conexão. Sem Live Content, o `intlayer build` inclui os valores dos flags e os experimentos do Studio quando uma chave de acesso está configurada.

## Com o Intlayer Database

O `intlayer live` também serve o [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md):

- As leituras que os navegadores fazem nas tabelas `publicRead` ficam em memória até uma dessas tabelas mudar, por no máximo 60 segundos. Se o `intlayer live` não responder, o navegador consulta o backend do Intlayer.
- Com `database.exposeFunctions: true`, o navegador pode chamar as [funções `query` e `mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md#executar-seu-proprio-codigo-no-servidor) dos seus arquivos `.db`. Elas rodam no `intlayer live`, com as variáveis de ambiente dele e os seus arquivos `.env`.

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
<Step number={4} title="Reiniciar sem o Studio" isOptional={true}>

Na inicialização, o `intlayer live` carrega as mudanças feitas no Studio desde o build e depois inicia a sua app. Espera no máximo 3 segundos: se o Studio não responder a tempo, a app inicia com o conteúdo do build e atualiza assim que o Studio responder.

Para iniciar com o último conteúdo recebido, forneça um arquivo num volume que sobreviva a reinícios:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Um arquivo mais antigo que o build é ignorado.

</Step>
</Steps>

## Verificar se funciona

### Com a extensão do navegador

A [extensão Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/chrome_extension.md) testa no seu site publicado cada ligação dos esquemas acima. Primeiro envie a sua configuração com `npx intlayer config push`, para que o Studio saiba que o projeto usa Live Content.

1. Abra o seu site, depois a extensão, e clique em **Teste do servidor live**.
2. Entre no Studio e clique em **Testar o servidor live** na linha **Conteúdo live**.

O Studio envia um teste ao `intlayer live`, e a extensão verifica se a sua página consegue lê-lo:

| Ligação                              | Quando falha                                                                                                                                   |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Studio para `intlayer live`          | Verifique se o `intlayer live` está em execução, se a chave de acesso pertence a este projeto e ambiente e se ele alcança `studio.backendURL`. |
| `intlayer live` e o seu servidor web | Proxy: a sua app deve escutar na segunda porta. Porta própria: apenas um aviso, pois um site estático não tem servidor lendo as mudanças.      |
| `intlayer live` para o navegador     | Verifique `liveContent.url`, o `connect-src` da CSP, `auth.applicationURL` e se nenhum reverse proxy faz buffer de `/_intlayer/events`.        |

### Com uma requisição

`/_intlayer/health` responde com o estado do `intlayer live`. No modo proxy, chame-o no seu site. Na própria porta, chame-o em `liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy`, ou `standalone` na própria porta.
- `isStudioConnected`: se a conexão com o Studio está aberta.
- `lastCheckId`: último teste enviado pelo Studio.
- `isApplicationReachable`: se a sua app responde na porta dela. `null` na própria porta.
- `isReadByServer`: se um servidor leu as rotas live desde que o `intlayer live` iniciou.

## Notas e restrições

- Uma página renderizada no build (estática) é servida com o conteúdo do build. Os componentes mostram as mudanças no navegador, exceto os Server Components do Next.js: torne a página dinâmica para atualizá-los.
- O `intlayer live` para quando a app iniciada com `--with` para, com o mesmo código de saída: o seu contêiner ou gerenciador de processos reinicia os dois.
- Com uma `liveContent.url` em uma origem diferente da do seu site, apenas as páginas dos domínios de `auth.applicationURL` e as páginas locais podem ler as rotas live. As outras origens recebem um `403`.
- Uma `liveContent.url` em outra origem que não a do seu site deve ser permitida no `connect-src` da sua política de segurança (CSP).
- Se o `intlayer live` não puder ser alcançado, as páginas abertas mantêm o último conteúdo recebido e se reconectam sozinhas.
- As rotas `/_intlayer` são públicas e somente leitura. A única exceção são as funções dos seus arquivos `.db`, quando `database.exposeFunctions` está ativado. O conteúdo e as flags só mudam no Studio, com uma conta ou chave de acesso com permissão de escrita. O `clientSecret` nunca chega ao navegador.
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

- [Extensão do navegador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [Editor Visual do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [Referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)
- [Guia de Auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)
