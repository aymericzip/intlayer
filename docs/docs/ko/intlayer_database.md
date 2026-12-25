---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database로 다국어 테이블을 AI로 번역하기"
description: "Zod로 선언한 타입이 있는 테이블에 상품, 글, 사용자 콘텐츠를 저장하세요. Auto Fill이 다국어 필드를 번역하고 사용자는 브라우저나 React Native 앱에서 자신의 레코드를 편집할 수 있습니다."
keywords:
  - 데이터베이스
  - 다국어 데이터베이스
  - 번역 가능한 필드
  - Auto Fill
  - 사용자 소유 레코드
  - A/B 테스트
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
    changes: "초판"
author: aymericzip
---

# Intlayer Database

Intlayer Database는 상품, 글, 음식점 페이지 같은 앱 데이터를 타입이 있는 테이블에 저장합니다. 다국어 필드는 [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/autoFill.md)이 번역합니다. `intlayer.config.ts`에서 Zod로 테이블을 선언하고 `@intlayer/db` 클라이언트로 데이터를 읽고 쓰며 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)에서 편집할 수 있습니다.

> Intlayer Database는 프리뷰 단계입니다. `@intlayer/db`는 10.0.0 canary 버전으로만 배포되어 있으며 API는 바뀔 수 있습니다.

## 목차

<TOC />

<StudioView page="database" />

## Intlayer Database를 사용하는 이유

<AccordionGroup>
<Accordion header="콘텐츠와 데이터를 한곳에서 관리">

인터페이스 문구는 코드베이스에 [사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)으로 선언합니다. 상품, 글, 사용자 게시물처럼 매일 바뀌는 데이터는 코드에 넣기 어렵습니다. 보통 별도 Studio나 자체 데이터베이스에 저장하고 번역 절차도 따로 마련해야 합니다.

Intlayer Database를 쓰면 두 가지를 같은 프로젝트에 두고 로케일, Studio, Auto Fill, 액세스 키를 공유합니다.

</Accordion>
<Accordion header="자동 번역">

한 언어로 레코드를 작성하면 몇 초 후 Auto Fill이 다국어 필드를 프로젝트의 다른 로케일로 번역합니다. 번역 API를 직접 호출할 필요가 없습니다. 직접 작성한 번역은 보존하고 원문이 바뀌면 다시 번역합니다.

</Accordion>
<Accordion header="활용 사례">

- 상품 상세 페이지에서는 판매자가 프랑스어로 작성한 설명을 고객이 영어, 스페인어, 독일어로 읽을 수 있습니다.
- Reddit 같은 커뮤니티 포럼에서는 게시물과 댓글이 방문자의 언어로 표시됩니다.
- 글과 랜딩 페이지는 편집자가 한 언어로 작성하고 모든 로케일에 게시합니다.
- 사용자가 웹사이트나 React Native 앱에서 음식점 소개, 임대 매물, 채용 공고와 프로필을 등록합니다. 자세한 내용은 [사용자 소유 레코드](#사용자-소유-레코드)를 참고하세요.

</Accordion>
</AccordionGroup>

## 사전과 테이블의 차이

| 구분                                                                                             | 용도                                                     |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| [사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md) | 컴포넌트 옆에 선언하는 인터페이스 문구                   |
| 테이블                                                                                           | 상품, 글, 리뷰처럼 일괄 생성, 목록 조회, 편집하는 데이터 |

레코드마다 ID가 있고 `list`로 필터링, 정렬, 페이지 나누기를 처리합니다. 테이블을 읽을 때는 `useIntlayer` 대신 `db.<table>`을 씁니다.

## 설정

<Steps>
<Step number={1} title="패키지 설치">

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
<Step number={2} title="테이블 선언">

`schemas`에 데이터 구조를 정의합니다. `database.tables`에는 테이블로 사용할 스키마와 각 옵션을 나열합니다.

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
<Step number={3} title="액세스 키 설정">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys)에서 액세스 키를 만들고 `.env` 파일에 추가하세요.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

시크릿은 서버에 보관합니다. 브라우저에는 공개 값인 `clientId`만 전달합니다.

</Step>
<Step number={4} title="테이블 푸시">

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

`--dry-run`을 추가하면 변경 사항을 적용하기 전에 미리 확인할 수 있습니다. Studio 환경마다 테이블과 데이터가 따로 있습니다.

</Step>
<Step number={5} title="클라이언트 생성">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

서버, 브라우저, React Native 어디서든 이 파일을 가져오세요. `db.<table>`의 타입은 설정에서 추론됩니다.

</Step>
</Steps>

## 테이블 선언 방법

- 테이블 이름은 `schemas`의 키입니다. 영문자로 시작하고 그 뒤에 영문자, 숫자 또는 `_`를 최대 63자까지 쓸 수 있습니다.
- 테이블 스키마의 루트는 `z.object`입니다. 필드 이름은 `_`로 시작할 수 없고 `.` 또는 `$`를 포함할 수 없습니다.
- 지원하는 타입은 `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, 중첩된 `object`, `optional`, `nullable`, `default`, 그리고 `id()`과 `translatable()`입니다.
- 백엔드는 `refine`과 `transform`을 검사하지 않습니다. `createDB({ schemas })`로 만든 서버 클라이언트만 검사합니다.
- 스키마나 필드에 `.describe('…')`를 추가하면 번역을 담당하는 AI에 맥락을 전달할 수 있습니다.

`database.tables`에서 지정할 수 있는 테이블 옵션은 다음과 같습니다.

| 옵션         | 기본값  | 기능                                                                                                                                                                       |
| ------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | 없음    | `['price']` 또는 `{ fields: ['slug'], unique: true }`를 지정합니다. 번역 가능한 필드에 지정한 고유 인덱스는 로케일별로 적용됩니다.                                         |
| `autoFill`   | `false` | 쓰기 작업마다 다국어 필드를 번역합니다. `{ locales, mode, overwriteManual }`를 받으며 `mode`는 `'complete'` 또는 `'review'`입니다.                                         |
| `publicRead` | `false` | `true`로 설정하면 브라우저에서 테이블을 읽을 수 있습니다. `{ where, fields }`로 공개할 레코드와 필드를 제한합니다. [사용자 소유 레코드](#사용자-소유-레코드)를 참고하세요. |
| `owner`      | 없음    | 각 사용자가 브라우저에서 자신의 레코드를 편집할 수 있습니다. [사용자 소유 레코드](#사용자-소유-레코드)를 참고하세요.                                                       |
| `relations`  | 없음    | `include`로 불러올 수 있도록 이름을 붙인 관계입니다. [관계](#관계)를 참고하세요.                                                                                           |
| `variants`   | `false` | 레코드 변형을 허용합니다. [레코드 변형](#레코드-변형)을 참고하세요.                                                                                                        |

## 레코드 읽기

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

- `select`는 나열한 필드만 반환하며 결과 타입도 이에 맞춰 바뀝니다.
- `limit`은 기본 20, 최대 100입니다. 마지막 페이지에서 `cursor`는 `null`입니다.
- 모든 레코드에 `_id`, `_createdAt`, `_updatedAt`이 있습니다.

필터 연산자는 `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains`(대소문자 구분 없음), `has`(배열에 값이 포함됨), `and`, `or`입니다.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

URL 매개변수처럼 신뢰할 수 없는 문자열을 ID로 변환하려면 `normalizeId`를 쓰세요. 컴포넌트에서 레코드 타입을 지정하려면 `TableRecord`를 사용하세요.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## 레코드 쓰기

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

- `insertMany`는 요청 한 번에 여러 레코드를 삽입합니다.
- `update`는 갱신한 레코드를 반환합니다. `expectedUpdatedAt`을 전달하면 그사이에 다른 사람이 레코드를 변경한 경우 업데이트를 거부합니다.

`db.batch`는 한 트랜잭션에서 최대 500회의 쓰기 작업을 실행합니다. 삽입 작업의 `id`를 같은 배치의 후속 작업에서 사용할 수 있습니다.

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

## 서버와 브라우저

`createDB()`는 어디서나 같은 API를 제공하지만 실행 환경에 따라 가능한 작업이 다릅니다.

|                      | 서버(Node, Bun, 에지, 서버 컴포넌트) | 브라우저와 React Native                                            |
| -------------------- | ------------------------------------ | ------------------------------------------------------------------ |
| 읽기                 | 모든 테이블                          | `publicRead` 설정이 있는 테이블 및 로그인한 사용자가 소유한 레코드 |
| 쓰기                 | 모든 테이블                          | `owner` 설정이 있는 테이블에서 로그인한 사용자가 소유한 레코드     |
| 변형 메서드          | 가능                                 | 불가능하며 `SERVER_ONLY` 오류 발생                                 |
| `functions.<name>()` | 핸들러를 실행                        | 엔드포인트를 호출                                                  |

브라우저에서 다른 쓰기를 시도하면 요청을 보내기 전에 `SERVER_ONLY` 오류가 납니다. 서버 사이드 렌더링 시 비공개 테이블은 로더, 서버 컴포넌트 또는 API 라우트에서 읽고 데이터를 props로 전달하세요.

`createDB`의 옵션은 다음과 같습니다.

| 옵션                       | 기능                                                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| `variant`                  | 읽을 때마다 사용하는 기본 변형([레코드 변형](#레코드-변형) 참고)                               |
| `schemas`                  | zod 스키마. 서버의 쓰기는 `refine`과 `transform`을 포함해 먼저 로컬에서 검증됩니다             |
| `auth`                     | `createEndUserAuth()`에서 가져온 로그인 사용자([사용자 소유 레코드](#사용자-소유-레코드) 참고) |
| `backendURL`               | 백엔드 URL. 기본값은 `studio.backendURL`                                                       |
| `clientId`, `clientSecret` | 액세스 키. 기본값은 `auth.clientId`와 `INTLAYER_CLIENT_SECRET`                                 |

## 사용자 소유 레코드

음식점 페이지, 프로필, 공고처럼 각 레코드에 소유자가 있으면 별도 API를 만들지 않고도 웹사이트와 React Native 앱에서 사용자가 자신의 레코드를 생성, 편집, 삭제하도록 할 수 있습니다.

로그인은 인증 제공자가 처리하고 Intlayer는 제공자가 발급한 토큰을 검증합니다. `RS256`, `ES256` 또는 `EdDSA`로 JWT에 서명하고 공개 키를 게시하는 제공자라면 사용할 수 있습니다. 예를 들어 `jwt` 플러그인을 적용한 Better Auth, Clerk, Firebase Auth, Supabase Auth, Auth0 등이 있습니다. 토큰의 `sub`가 사용자 ID입니다.

<Steps>
<Step number={1} title="인증 제공자 연결">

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

`issuer`와 `audience`는 토큰의 값과 정확히 일치해야 합니다. 인증 제공자를 변경할 때는 `jwt`에 배열을 전달할 수도 있습니다.

</Step>
<Step number={2} title="각 레코드의 소유자 지정">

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

- `field`는 사용자 ID를 저장하며 인덱스가 설정된 `z.string()` 필드입니다.
- `writableFields`에는 사용자가 쓸 수 있는 필드를 나열합니다. 나머지 필드(`ownerId`, `status`)는 서버만 쓸 수 있습니다. 예를 들어 검토 후 음식점 정보를 게시하는 `mutation`에서 변경합니다.

</Step>
<Step number={3} title="사용자 토큰을 클라이언트에 전달">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

클라이언트는 만료 시점까지 토큰을 보관합니다. 서버에서는 액세스 키에 이미 모든 권한이 있어 `auth`를 무시합니다.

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

- `ownerId`는 삽입 시 토큰에서 가져와 설정하며 이후에는 바뀌지 않습니다.
- 다른 사용자의 레코드에 어떤 작업을 해도 `RECORD_NOT_FOUND`가 반환됩니다.
- `writableFields`에 없는 필드에 쓰면 `PERMISSION_DENIED` 오류가 납니다.
- 공개 읽기에서는 `where`와 `orderBy`에 공개 필드만 사용할 수 있습니다.
- 인증 제공자에 장애가 있어도 이미 발급된 토큰은 만료될 때까지, 최대 24시간 동안 동작합니다.

## 다국어 필드와 Auto Fill

기본적으로 모든 로케일이 같은 필드 값을 공유합니다. 필드를 `translatable()`로 감싸면 로케일마다 값을 따로 저장하고 Auto Fill로 번역할 수 있습니다. 슬러그, 가격, 날짜는 AI에 보내지 않으므로 AI 크레딧이 들지 않습니다.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| `translatable()` 옵션                                | 기능                                             |
| ---------------------------------------------------- | ------------------------------------------------ |
| `format`에 `'text'`, `'markdown'` 또는 `'html'` 지정 | Studio에서 사용할 편집기와 AI에 전달할 지침 결정 |
| `autoFill: false`                                    | 로케일마다 값을 직접 작성(현지화한 슬러그 등)    |

`locale`을 지정하면 번역 가능한 필드의 타입은 `string`입니다. 생략하면 로케일별 값이 담긴 객체입니다.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- `locale`을 지정해 쓴 문자열이 원문입니다. 테이블에서 `autoFill`을 활성화하면 몇 초 뒤에 다른 로케일로 번역됩니다.
- 다른 로케일에 작성한 값은 수동 번역입니다. 테이블에 `overwriteManual: true`를 설정한 경우에만 Auto Fill이 이를 덮어씁니다.
- 원문이 바뀌면 Auto Fill이 자동 번역을 다시 수행하고 수동 번역은 `stale`로 표시합니다.
- `locale`로 읽을 때 값이 없으면 `fallbackLocale`, 기본 로케일, 원문 로케일 순서로 대체합니다.

`withTranslationStatus: true`를 전달하면 `_translation`에서 각 번역 가능 필드의 상태를 확인할 수 있습니다. 상태는 `source`, `manual`, `auto`, `pending`, `stale`(이후 원문 변경), `failed` 또는 `missing`입니다.

## 관계

`id('table')`로 다른 테이블 또는 같은 테이블의 레코드에 대한 참조를 선언합니다. 쓰기 작업마다 참조 대상 레코드가 존재하는지 확인합니다.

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

참조 대상 레코드를 삭제할 때 `onDelete`가 적용됩니다.

| `onDelete`           | 기능                                      |
| -------------------- | ----------------------------------------- |
| `'restrict'`(기본값) | 참조하는 레코드가 있으면 삭제 실패        |
| `'cascade'`          | 참조하는 레코드도 함께 삭제               |
| `'unlink'`           | 선택적 필드를 제거하거나 배열에서 ID 제거 |

`include`는 같은 요청에서 같은 로케일과 변형으로 관계를 불러옵니다.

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

- 역방향 관계의 경우 `get`은 `{ items, cursor }` 형식의 페이지를 반환합니다. `list`에서 `{ count: true }`를 지정하면 개수를 얻습니다.
- 요청당 최대 5개 관계를 2단계 깊이까지 불러올 수 있습니다.
- 브라우저에서는 포함하는 테이블도 읽을 수 있어야 합니다(`publicRead` 또는 `owner`).

## 레코드 변형

[사전 변형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/variants.md)처럼 레코드에도 일부 필드만 덮어쓰는 변형을 둘 수 있습니다. 주로 제목이나 설명을 A/B 테스트할 때 사용합니다.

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

- 변형은 덮어쓰는 필드만 저장합니다. 나머지 필드는 기본 레코드에서 가져옵니다.
- 요청한 변형이 없으면 기본 레코드를 반환합니다.
- `variant`에는 객체(`{ tenant: 'school1' }`)나 우선순위 목록(`['black_friday', 'short_title']`)도 전달할 수 있습니다. 객체 변형을 쓰려면 `variants: { objects: true }`를 설정하세요.
- `createDB({ variant: { blogPost: 'short_title' } })`는 모든 읽기 작업에 사용할 기본 변형을 설정합니다.

테스트를 마칠 때는 `promoteVariant(postId, 'short_title')`로 승리한 변형을 채택하거나 `deleteVariant`로 삭제하세요.

## query 함수와 mutation 함수

`query`와 `mutation`은 서버 로직을 감싸고 인수를 Zod로 검증합니다. 하나의 모듈에 선언하고 설정에 그 모듈을 지정합니다.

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

서버 컴포넌트, API 라우트, 클라이언트 컴포넌트, React Native 어디서나 같은 방식으로 호출합니다.

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- 서버에서는 핸들러가 같은 프로세스에서 실행됩니다. 브라우저와 React Native에서는 호출이 앱으로 보내는 `POST` 요청이 되며, 핸들러와 zod 스키마, import는 클라이언트 번들에 포함되지 않습니다.
- `intlayer build`가 모듈에서 `functions`의 타입을 생성합니다.
- 핸들러는 `{ db, locale, request }`를 받습니다. 서버에서는 호출 옵션에 `request`를 전달해 자체 세션을 확인하세요.
- `query` 핸들러는 쓰기 권한이 없는 클라이언트를 받습니다. 원자적 쓰기에는 `db.batch`를 사용하세요.

브라우저의 호출은 하나의 엔드포인트에서 처리합니다.

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- 누구나 이 함수를 호출할 수 있으므로 핸들러에서 세션을 확인하세요.
- React Native에는 페이지 origin이 없습니다. 엔드포인트를 한 번 설정하세요. `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`
- 서버에서는 호출이 핸들러의 값을 그대로 반환합니다. 브라우저에서는 JSON을 거치므로 `Date`는 문자열로 도착합니다.
- 클라이언트 코드에서 `src/db/functions.ts` 자체를 import하면 `SERVER_ONLY`로 실패하므로, 핸들러가 모르는 사이에 클라이언트로 배포되지 않습니다.

## 스키마 변경과 마이그레이션

`intlayer config push`는 각 테이블을 이전에 푸시한 버전과 비교합니다.

- 새 테이블, 새 선택적 필드, `default`가 있는 필드, 완화된 제약 조건은 바로 적용됩니다.
- 필드를 `translatable`로 바꾸면 기존 값은 기본 로케일의 값으로 유지됩니다.
- 제거한 테이블은 삭제하지 않고 보관합니다.
- 필수 필드 추가나 타입 변경 등은 기존 레코드가 모두 검증을 통과할 때만 적용됩니다. 그렇지 않으면 푸시할 때 마이그레이션을 요청합니다.

마이그레이션 파일은 `db/migrations`에 두고 코드와 함께 커밋합니다.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

사용할 수 있는 단계는 `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`입니다. 직접 로직을 작성해야 한다면 `steps` 대신 `up: (record) => newRecord` 함수를 작성하세요.

## 자주 묻는 질문

<FAQ>

<Question title="테이블은 어디에 저장되나요? 자체 데이터베이스를 쓸 수 있나요?">

Intlayer 백엔드가 Intlayer 클라우드에 저장합니다. [Intlayer를 직접 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)하면 자체 서버에 저장됩니다. 자체 SQL 데이터베이스(PostgreSQL, MySQL, SQLite) 연결은 지원할 예정입니다.

</Question>
<Question title="번역 비용은 얼마인가요?">

Auto Fill은 요금제의 AI 크레딧을 사용합니다. `translatable()`로 감싼 필드만 AI에 보내므로 슬러그, 가격, 날짜에는 비용이 들지 않습니다. 비용을 줄이려면 `autoFill: { locales }`로 대상 로케일을 제한하거나 직접 번역하는 필드에 `autoFill: false`를 설정하세요. 직접 호스팅하는 경우 자체 AI 키를 씁니다.

</Question>
<Question title="데이터는 얼마나 저장할 수 있나요?">

요금제에 따른 용량을 조직의 모든 프로젝트와 환경에서 공유합니다. 무료는 100 MB, Premium은 500 MB이며 Enterprise와 자체 호스팅은 무제한입니다. 10 KB짜리 글을 5개 언어로 저장하면 약 50 KB이므로 100 MB에 약 2,000편을 저장할 수 있습니다.

</Question>
<Question title="Intlayer가 사용자 로그인을 처리하나요?">

아니요. 인증 제공자가 로그인을 처리하고 Intlayer는 발급된 토큰을 검증합니다. [사용자 소유 레코드](#사용자-소유-레코드)를 참고하세요.

</Question>
<Question title="여러 사용자가 같은 레코드를 편집할 수 있나요?">

브라우저에서는 불가능합니다. 레코드의 소유자는 한 명입니다. 공동 편집, 할당량 등 별도 규칙을 적용하려면 `mutation`을 작성하고 액세스 키로 모든 레코드를 쓸 수 있는 서버에서 호출하세요.

</Question>
<Question title="사용자 게시물을 공개 전에 검토하려면 어떻게 하나요?">

[음식점 예시](#사용자-소유-레코드)처럼 `status` 필드를 `writableFields`에서 제외하고 해당 필드로 `publicRead`를 필터링하세요. 서버가 `status: 'published'`를 설정할 때까지 새 레코드는 방문자에게 보이지 않습니다.

</Question>
<Question title="연결된 테이블의 필드로 필터링할 수 있나요?">

아니요. 먼저 연결된 테이블에서 ID를 얻고 그다음 `in`으로 필터링해 두 번 읽으세요.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="실시간 업데이트, 전문 검색, 집계를 지원하나요?">

아니요. `contains`는 대소문자를 구분하지 않고 부분 문자열을 찾으며 `{ count: true }`는 역방향 관계의 레코드 수를 셉니다.

</Question>
<Question title="요청 한도는 어떻게 되나요?">

- 페이지당 최대 100개 레코드이며 기본값은 20개입니다.
- 배치당 500개 작업까지 가능합니다.
- 요청당 관계는 5개, 깊이는 2단계까지입니다.

</Question>
<Question title="@intlayer/db가 브라우저 번들 크기를 늘리나요?">

영향은 미미합니다. 브라우저 클라이언트는 gzip 압축 후 3 KB 미만입니다. `createEndUserAuth`를 쓰면 처음 쓸 때만 쓰기용 코드를 다운로드합니다.

</Question>

</FAQ>
