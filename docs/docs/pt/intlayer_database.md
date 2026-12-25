---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: tabelas multilíngues traduzidas por IA"
description: "Armazene produtos, artigos e conteúdo dos usuários em tabelas tipadas declaradas com Zod. O Auto Fill traduz os campos multilíngues e cada usuário pode editar os próprios registros pelo navegador ou por um app React Native."
keywords:
  - Banco de dados
  - Banco de dados multilíngue
  - Campos traduzíveis
  - Auto Fill
  - Registros dos usuários
  - Testes A/B
  - Zod
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - database
history:
  - version: 9.12.0
    date: 2026-12-13
    changes: "Histórico inicial"
author: aymericzip
---

# Intlayer Database

O Intlayer Database armazena os dados do seu app (produtos, artigos e páginas de restaurantes) em tabelas tipadas. O [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/autoFill.md) traduz os campos multilíngues. Você declara as tabelas com Zod em `intlayer.config.ts`, usa o cliente `@intlayer/db` para ler e gravar dados e edita as tabelas no [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md).

> O Intlayer Database está em prévia. O `@intlayer/db` só foi publicado como canary 10.0.0 e a API ainda pode mudar.

## Sumário

<TOC />

<StudioView page="database" />

## Por que usar o Intlayer Database?

<AccordionGroup>
<Accordion header="Conteúdo e dados no mesmo lugar">

Você declara os textos da interface no código, em [dicionários](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md). Já os produtos, os artigos e as publicações dos usuários mudam todos os dias e precisam ficar fora do código. Em geral, isso exige outro Studio ou um banco de dados próprio, com um fluxo de tradução separado.

Com o Intlayer Database, tudo fica no mesmo projeto e compartilha os mesmos locales, Studio, Auto Fill e chave de acesso.

</Accordion>
<Accordion header="Tradução automática">

Grave um registro em um idioma. Em poucos segundos, o Auto Fill traduz os campos multilíngues para os outros locales do projeto, sem que você precise chamar uma API de tradução. As traduções manuais são preservadas e, quando o texto original muda, o Auto Fill refaz as traduções automáticas.

</Accordion>
<Accordion header="Casos de uso">

- Nas páginas de produtos, o lojista escreve a descrição em francês e os clientes a leem em inglês, espanhol ou alemão.
- Em um fórum como o Reddit, cada visitante vê as publicações e os comentários no próprio idioma.
- Em artigos e landing pages, os editores escrevem em um idioma e publicam em todos os locales.
- Os usuários podem criar perfis de restaurantes, anúncios de imóveis para alugar ou vagas de emprego pelo site ou pelo app React Native (veja [Registros dos usuários](#registros-dos-usuarios)).

</Accordion>
</AccordionGroup>

## Dicionário ou tabela?

| Recurso                                                                                                | Quando usar                                                                     |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| [Dicionário](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md) | Para textos da interface, declarados junto aos componentes                      |
| Tabela                                                                                                 | Para criar, listar e editar dados em massa, como produtos, artigos e avaliações |

Cada registro tem um ID. O método `list` permite filtrar, ordenar e paginar os resultados. Para ler tabelas, use `db.<table>` em vez de `useIntlayer`.

## Configuração

<Steps>
<Step number={1} title="Instale o pacote">

```bash packageManager="npm"
npm install @intlayer/db zod
```

```bash packageManager="pnpm"
pnpm add @intlayer/db zod
```

```bash packageManager="yarn"
yarn add @intlayer/db zod
```

```bash packageManager="bun"
bun add @intlayer/db zod
```

</Step>
<Step number={2} title="Declare as tabelas">

Defina as estruturas em `schemas`. Em `database.tables`, indique quais schemas se tornam tabelas e configure as opções de cada uma.

```ts fileName="intlayer.config.ts"
import { id, translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    author: z.object({
      name: z.string().max(80),
      bio: translatable(z.string().max(500)),
    }),
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
      authorId: id("author"),
      publishedAt: z.date(),
    }),
  },
  database: {
    tables: {
      author: { autoFill: true },
      blogPost: {
        autoFill: true,
        publicRead: true,
        indexes: [{ fields: ["slug"], unique: true }, ["publishedAt"]],
        relations: { author: { field: "authorId" } },
      },
    },
  },
};

export default config;
```

</Step>
<Step number={3} title="Configure a chave de acesso">

Crie uma chave de acesso no [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) e adicione-a ao arquivo `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

A chave secreta fica no servidor. O navegador recebe apenas o `clientId` público.

</Step>
<Step number={4} title="Envie as tabelas">

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Adicione `--dry-run` para conferir as alterações sem aplicá-las. Cada ambiente do Studio tem tabelas e dados próprios.

</Step>
<Step number={5} title="Crie o cliente">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Importe esse arquivo no servidor, no navegador e no React Native. O tipo de `db.<table>` é inferido a partir da configuração.

</Step>
</Steps>

## Declaração de tabelas

- O nome da tabela é a chave em `schemas`. Comece com uma letra e use até mais 63 caracteres entre letras, dígitos e `_`.
- A raiz do schema de uma tabela é um `z.object`. Os nomes dos campos não podem começar com `_` nem conter `.` ou `$`.
- Os tipos aceitos são `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` aninhado, `optional`, `nullable` e `default`, além de `id()` e `translatable()`.
- O backend não verifica `refine` nem `transform`. Só um cliente de servidor criado com `createDB({ schemas })` faz isso.
- Adicione `.describe('…')` ao schema ou a um campo para dar contexto à IA que faz a tradução.

Opções de cada tabela em `database.tables`

| Opção        | Padrão  | Efeito                                                                                                                                                                  |
| ------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | nenhum  | Use `['price']` ou `{ fields: ['slug'], unique: true }`. Em um campo traduzível, a unicidade do índice é verificada por locale.                                         |
| `autoFill`   | `false` | Traduz os campos multilíngues após cada gravação. Aceita `{ locales, mode, overwriteManual }`, com `mode` igual a `'complete'` ou `'review'`.                           |
| `publicRead` | `false` | Com `true`, o navegador pode ler a tabela. Use `{ where, fields }` para limitar os registros e campos visíveis. Veja [Registros dos usuários](#registros-dos-usuarios). |
| `owner`      | nenhum  | Permite que cada usuário edite os próprios registros pelo navegador. Veja [Registros dos usuários](#registros-dos-usuarios).                                            |
| `relations`  | nenhuma | Define relações nomeadas que `include` pode carregar. Veja [Relações](#relacoes).                                                                                       |
| `variants`   | `false` | Permite criar [variantes de registros](#variantes-de-registros).                                                                                                        |

## Leitura de registros

```ts
const post = await db.blogPost.get(postId, { locale: "fr" }); // null when not found

const { items, cursor } = await db.blogPost.list({
  where: { publishedAt: { gte: new Date("2026-01-01") } },
  orderBy: { publishedAt: "desc" },
  limit: 20,
  cursor: previousCursor,
  locale: "fr",
  select: ["slug", "title"],
});
```

- `select` retorna apenas os campos listados e o tipo do resultado reflete essa seleção.
- O valor padrão de `limit` é 20 e o máximo é 100. Na última página, `cursor` é `null`.
- Todo registro contém `_id`, `_createdAt` e `_updatedAt`.

Você pode filtrar com `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (sem diferenciar maiúsculas de minúsculas), `has` (verifica se um array contém o valor), `and` e `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Use `normalizeId` para converter uma string de origem não confiável, como um parâmetro de URL, em um ID. Use `TableRecord` para tipar registros nos componentes.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Gravação de registros

```ts
const postId = await db.blogPost.insert(
  {
    slug: "hello-world",
    title: "Hello world",
    content: "# Hello",
    authorId,
    publishedAt: new Date(),
  },
  { locale: "en" } // applies to the translatable fields only
);

await db.blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await db.blogPost.delete(postId);
```

- `insertMany` insere vários registros em uma única requisição.
- `update` retorna o registro atualizado. Passe `expectedUpdatedAt` para rejeitar a atualização se alguém tiver alterado o registro desde a última leitura.

`db.batch` executa até 500 gravações em uma transação. As operações seguintes do mesmo lote podem usar o `id` gerado por uma inserção.

```ts
const authorInsert = db.author.insertOperation(
  { name: "Ada", bio: "Writes about i18n." },
  { locale: "en" }
);

await db.batch([
  authorInsert,
  db.blogPost.insertOperation(
    {
      slug: "first-post",
      title: "First post",
      content: "…",
      authorId: authorInsert.id,
      publishedAt: new Date(),
    },
    { locale: "en" }
  ),
]);
```

## Servidor e navegador

A API de `createDB()` é a mesma em todos os ambientes. As permissões dependem de onde o código é executado.

| Operação             | Servidor (Node, Bun, edge, componentes de servidor) | Navegador e React Native                                            |
| -------------------- | --------------------------------------------------- | ------------------------------------------------------------------- |
| Leitura              | Todas as tabelas                                    | Tabelas com `publicRead` e registros do próprio usuário autenticado |
| Gravação             | Todas as tabelas                                    | Registros do próprio usuário autenticado em tabelas com `owner`     |
| Métodos de variantes | Sim                                                 | Não, retornam o erro `SERVER_ONLY`                                  |
| `functions.<name>()` | Executa o handler                                   | Chama o seu endpoint                                                |

As demais gravações pelo navegador falham com `SERVER_ONLY` antes do envio de qualquer requisição. Na renderização no servidor, leia as tabelas privadas em um loader, componente de servidor ou rota de API e passe os dados como props.

Opções de `createDB`

| Opção                      | Efeito                                                                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `variant`                  | Variante padrão para todas as leituras (veja [Variantes de registros](#variantes-de-registros))                  |
| `schemas`                  | Schemas do Zod: as gravações no servidor são validadas primeiro localmente, incluindo `refine` e `transform`     |
| `auth`                     | Usuário autenticado fornecido por `createEndUserAuth()` (veja [Registros dos usuários](#registros-dos-usuarios)) |
| `backendURL`               | URL do backend, por padrão `studio.backendURL`                                                                   |
| `clientId`, `clientSecret` | Chave de acesso, por padrão `auth.clientId` e `INTLAYER_CLIENT_SECRET`                                           |

## Registros dos usuários

Quando cada registro pertence a um usuário, como uma página de restaurante, um perfil ou um anúncio, você pode permitir que ele crie, edite e exclua os próprios registros pelo site e pelo app React Native sem precisar desenvolver uma API.

O Intlayer verifica o token emitido pelo seu provedor de autenticação, que é quem faz o login dos usuários. Você pode usar qualquer provedor que assine JWTs com `RS256`, `ES256` ou `EdDSA` e publique as chaves públicas, como Better Auth com o plugin `jwt`, Clerk, Firebase Auth, Supabase Auth e Auth0. O campo `sub` do token contém o ID do usuário.

<Steps>
<Step number={1} title="Conecte seu provedor de autenticação">

```ts fileName="intlayer.config.ts"
database: {
  auth: {
    jwt: {
      jwksURL: 'https://my-app.com/api/auth/jwks', // public keys of your provider
      issuer: 'https://my-app.com', // `iss` of the tokens
      audience: 'intlayer', // `aud` of the tokens
    },
  },
},
```

Os valores de `issuer` e `audience` precisam corresponder exatamente aos dos tokens. Para migrar de um provedor para outro, você também pode passar um array em `jwt`.

</Step>
<Step number={2} title="Defina a quem pertence cada registro">

```ts fileName="intlayer.config.ts"
schemas: {
  restaurant: z.object({
    name: z.string().max(80),
    description: translatable(z.string().max(2000)),
    city: z.string().max(80),
    ownerId: z.string(),
    status: z.enum(['draft', 'published']).default('draft'),
  }),
},
database: {
  tables: {
    restaurant: {
      autoFill: true,
      indexes: [['ownerId'], ['status']],
      // Visitors see the published restaurants, without ownerId and status
      publicRead: {
        where: { status: 'published' },
        fields: ['name', 'description', 'city'],
      },
      owner: {
        field: 'ownerId',
        allow: ['read', 'insert', 'update', 'delete'],
        writableFields: ['name', 'description', 'city'],
      },
    },
  },
},
```

- `field` indica um campo `z.string()` indexado que armazena o ID do usuário.
- `writableFields` lista os campos que os usuários podem gravar. Só o servidor pode gravar os demais (`ownerId` e `status`), por exemplo, por meio de uma `mutation` que publica a página de um restaurante após a moderação.

</Step>
<Step number={3} title="Passe o token do usuário ao cliente">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

O cliente mantém o token até ele expirar. No servidor, `auth` é ignorado porque a chave de acesso já tem todas as permissões.

</Step>
</Steps>

```ts
// Visitors: published restaurants, public fields only
const { items } = await db.restaurant.list({ locale: "es" });

// The signed-in user: their restaurants, every field
const myRestaurants = await db.restaurant.list({
  where: { ownerId: userId },
});

const restaurantId = await db.restaurant.insert(
  { name: "Casa Pepe", description: "Tapas", city: "Madrid" },
  { locale: "es" } // Auto Fill translates the description
);

await db.restaurant.update(restaurantId, { description: "Tapas y vinos" });
```

- O valor de `ownerId` vem do token no momento da inserção e nunca muda.
- Qualquer operação em um registro de outro usuário retorna `RECORD_NOT_FOUND`.
- Gravar um campo fora de `writableFields` gera o erro `PERMISSION_DENIED`.
- Em leituras públicas, `where` e `orderBy` só podem usar campos públicos.
- Se o provedor de autenticação ficar indisponível, os tokens já emitidos continuam válidos até expirarem, por no máximo 24 horas.

## Campos multilíngues e Auto Fill

Por padrão, cada campo tem um único valor compartilhado por todos os locales. Envolva o campo em `translatable()` para armazenar um valor por locale e deixar o Auto Fill traduzi-lo. Slugs, preços e datas ficam fora da tradução e não consomem créditos de IA.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Opção de `translatable()`                       | Efeito                                                                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------ |
| `format` com `'text'`, `'markdown'` ou `'html'` | Define o editor no Studio e a instrução enviada à IA                           |
| `autoFill: false`                               | Um valor por locale, preenchido apenas manualmente, como nos slugs localizados |

Com `locale`, um campo traduzível é uma `string`. Sem esse parâmetro, é um objeto com um valor por locale.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Uma string gravada com `locale` é o valor de origem. Se a tabela tiver `autoFill` ativado, as traduções para os outros locales ficam prontas em poucos segundos.
- Um valor gravado em outro locale conta como tradução manual. O Auto Fill só o substitui se a tabela tiver `overwriteManual: true`.
- Quando a origem muda, o Auto Fill refaz suas traduções e as manuais recebem o status `stale`.
- Se o valor solicitado com `locale` estiver ausente, a leitura tenta, na ordem, `fallbackLocale`, o locale padrão e o locale de origem.

Passe `withTranslationStatus: true` para obter em `_translation` o status de cada campo traduzível. Os valores possíveis são `source`, `manual`, `auto`, `pending`, `stale` (a origem mudou desde a tradução), `failed` e `missing`.

## Relações

Use `id('table')` para referenciar um registro de outra tabela ou da própria tabela. Cada gravação verifica se o registro referenciado existe.

```ts
schemas: {
  tag: z.object({ label: translatable(z.string().max(40)) }),
  blogPost: z.object({
    title: translatable(z.string().max(120)),
    authorId: id('author'), // many to one
    tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20), // many to many
  }),
  comment: z.object({
    postId: id('blogPost', { onDelete: 'cascade' }),
    body: z.string().max(2000),
    authorId: z.string(), // user id of your auth
  }),
},
database: {
  tables: {
    tag: {},
    comment: {},
    blogPost: {
      relations: {
        author: { field: 'authorId' }, // direct
        tags: { field: 'tagIds' }, // direct, an array
        comments: { table: 'comment', field: 'postId' }, // inverse
      },
    },
  },
},
```

A opção `onDelete` define o que acontece quando você exclui o registro referenciado.

| `onDelete`            | Efeito                                                           |
| --------------------- | ---------------------------------------------------------------- |
| `'restrict'` (padrão) | Impede a exclusão enquanto algum registro fizer referência a ele |
| `'cascade'`           | Exclui também os registros que fazem referência a ele            |
| `'unlink'`            | Remove o campo opcional ou retira o ID do array                  |

`include` carrega as relações na mesma requisição, com o mesmo locale e a mesma variante.

```ts
const post = await db.blogPost.get(postId, {
  locale: "fr",
  include: {
    author: { select: ["name"] },
    tags: true,
    comments: { orderBy: { _createdAt: "desc" }, limit: 10 },
  },
});

post?.author?.name;
post?.comments.items; // 10 comments, post.comments.cursor for the next ones
```

- Nas relações inversas, `get` retorna uma página `{ items, cursor }` e `list` permite obter a contagem com `{ count: true }`.
- Cada requisição aceita até 5 relações com 2 níveis de profundidade.
- No navegador, a tabela incluída também precisa permitir leitura (`publicRead` ou `owner`).

## Variantes de registros

Assim como as [variantes de dicionários](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/variants.md), as variantes de um registro podem substituir alguns campos. O uso mais comum é testar duas versões de um título ou de uma descrição em um teste A/B.

```ts fileName="intlayer.config.ts"
database: {
  tables: {
    blogPost: { variants: { names: ['short_title'] } },
  },
},
```

```ts
// Group B only overrides the title. Auto Fill translates it.
await db.blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Intlayer in 5 minutes" },
  { locale: "en" }
);

// Your app picks the group of the visitor: a cookie, a feature flag
const post = await db.blogPost.get(postId, { locale: "fr", variant: group }); // 'default' or 'short_title'
```

- A variante armazena apenas os campos que substitui. Os demais vêm do registro base.
- Se a variante solicitada não existir, você recebe o registro base.
- `variant` também aceita um objeto (`{ tenant: 'school1' }`) ou uma lista em ordem de preferência (`['black_friday', 'short_title']`). Para gravar variantes em forma de objeto, defina `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` define a variante padrão para todas as leituras.

Ao encerrar o teste, use `promoteVariant(postId, 'short_title')` para manter a variante vencedora ou `deleteVariant` para descartá-la.

## Funções query e mutation

`query` e `mutation` encapsulam a lógica do servidor e usam o Zod para validar os argumentos. Declare-as em um módulo e indique-o na configuração:

```ts fileName="intlayer.config.ts"
database: {
  functions: "./src/db/functions.ts",
  tables: { /* … */ },
},
```

```ts fileName="src/db/functions.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request }, { postId, body }) => {
    const user = await getAppUser(request); // your own auth
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id });
  },
});
```

Chame-as da mesma forma em qualquer lugar: componentes de servidor, rotas de API, componentes de cliente e React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- No servidor, o handler é executado no próprio processo. No navegador e no React Native, a chamada é um `POST` para o seu app: os handlers, os schemas do Zod e os imports deles nunca chegam ao bundle do cliente.
- O `intlayer build` gera a tipagem de `functions` a partir do seu módulo.
- O handler recebe `{ db, locale, request }`. No servidor, passe `request` nas opções da chamada para verificar sua própria sessão.
- O handler de uma `query` recebe um cliente somente para leitura. Use `db.batch` para gravações atômicas.

Atenda as chamadas do navegador em um endpoint:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Qualquer pessoa pode chamar essas funções: verifique a sessão no handler.
- No React Native não existe origem de página. Defina o endpoint uma vez: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- No servidor, a chamada retorna o valor do handler como está. A partir do navegador, ele passa por JSON: um `Date` chega como string.
- Importar o próprio `src/db/functions.ts` no código do cliente falha com `SERVER_ONLY`, então nenhum handler vai para o cliente sem que você perceba.

## Alterações de schema e migrações

`intlayer config push` compara cada tabela com a última versão enviada.

- Novas tabelas, novos campos opcionais, campos com `default` e restrições mais flexíveis são aplicados diretamente.
- Quando um campo passa a ser `translatable`, o valor existente é atribuído ao locale padrão.
- Tabelas removidas são arquivadas e nunca excluídas.
- Outras alterações, como um novo campo obrigatório ou uma mudança de tipo, só são aplicadas se todos os registros continuarem válidos. Caso contrário, o comando solicita uma migração.

As migrações ficam em arquivos em `db/migrations`, versionados junto com o código.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

As etapas disponíveis são `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` e `drop`. Se precisar de código próprio, escreva uma função `up: (record) => newRecord` em vez de usar `steps`.

## Perguntas frequentes

<FAQ>

<Question title="Onde ficam as tabelas? Posso usar meu próprio banco de dados?">

O backend do Intlayer armazena as tabelas na nuvem do Intlayer ou no seu servidor se você [hospedar o Intlayer por conta própria](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md). Há planos para permitir a conexão com seu próprio banco SQL (PostgreSQL, MySQL ou SQLite).

</Question>
<Question title="Quanto custa a tradução?">

O Auto Fill usa os créditos de IA do seu plano. Somente os campos envolvidos em `translatable()` são enviados à IA. Slugs, preços e datas não geram custos. Para gastar menos, limite os locales de destino com `autoFill: { locales }` ou defina `autoFill: false` nos campos traduzidos à mão. Se hospedar a instância por conta própria, você usa sua própria chave de IA.

</Question>
<Question title="Quantos dados posso armazenar?">

Todos os projetos e ambientes da organização compartilham a cota do plano. O plano gratuito inclui 100 MB e o Premium, 500 MB. No Enterprise e em instâncias com hospedagem própria, o armazenamento é ilimitado. Um artigo de 10 KB em 5 idiomas ocupa cerca de 50 KB, então 100 MB comportam aproximadamente 2.000 artigos.

</Question>
<Question title="O Intlayer faz o login dos meus usuários?">

Não. O provedor de autenticação faz o login e o Intlayer verifica os tokens emitidos por ele. Veja [Registros dos usuários](#registros-dos-usuarios).

</Question>
<Question title="Vários usuários podem editar o mesmo registro?">

Pelo navegador, não. Cada registro tem um único proprietário. Para edição compartilhada, cotas ou outras regras, escreva uma `mutation` e chame-a no servidor, onde a chave de acesso permite gravar em qualquer registro.

</Question>
<Question title="Como revisar o conteúdo dos usuários antes da publicação?">

Deixe o campo `status` fora de `writableFields` e use-o para filtrar `publicRead`, como no [exemplo dos restaurantes](#registros-dos-usuarios). Os novos registros ficam ocultos para os visitantes até que o servidor defina `status: 'published'`.

</Question>
<Question title="Posso filtrar pelos campos de uma tabela relacionada?">

Não. Faça duas leituras. Primeiro obtenha os IDs na tabela relacionada e depois filtre com `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Há suporte para atualizações em tempo real, busca textual completa e agregações?">

Não. `contains` procura um trecho de texto sem diferenciar maiúsculas de minúsculas e `{ count: true }` conta os registros de uma relação inversa.

</Question>
<Question title="Quais são os limites das requisições?">

- Até 100 registros por página, com 20 por padrão.
- Até 500 operações por lote.
- Até 5 relações por requisição, com 2 níveis de profundidade.

</Question>
<Question title="O @intlayer/db aumenta o tamanho do bundle do navegador?">

Muito pouco. O cliente para navegador ocupa menos de 3 KB com gzip. Com `createEndUserAuth`, o código de gravação só é baixado na primeira gravação.

</Question>

</FAQ>
