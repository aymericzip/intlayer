---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Criar um blog multilíngue com comentários em Next.js"
description: "Crie um blog em Next.js com artigos e comentários traduzidos automaticamente: duas tabelas, duas páginas, um formulário de comentários e as tags de SEO de cada idioma."
keywords:
  - Blog multilíngue
  - Next.js
  - App Router
  - Comentários
  - Tradução
  - Server Actions
  - Banco de dados
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Criar um blog multilíngue com comentários em Next.js

Traduzir os botões de um blog é fácil: eles mudam duas vezes por ano e cabem em um arquivo JSON. Os artigos são mais difíceis. Alguém corrige um erro de digitação na versão em inglês, e a versão em francês fica desatualizada. Depois um leitor comenta em espanhol, e mais ninguém entende.

Neste artigo, criamos um pequeno blog que resolve os dois casos. Você escreve um artigo em um idioma, os leitores comentam no deles, e cada um lê tudo no próprio.

Usamos Next.js com o App Router, e o Intlayer Database para armazenar e traduzir os registros. `@intlayer/db` ainda está em prévia, então eu não migraria um blog existente hoje.

<TOC />

## Do que você precisa

- Um app Next.js com `next-intlayer` e um segmento `[locale]`. Se está começando do zero, siga antes [este guia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md).
- Uma chave de acesso do [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), como `INTLAYER_CLIENT_ID` e `INTLAYER_CLIENT_SECRET` no seu `.env`.
- Usuários que possam entrar, para os comentários. Qualquer biblioteca de autenticação serve.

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

## Duas tabelas

Um artigo tem um slug, um título e um pouco de Markdown. Um comentário tem um texto, um artigo e um autor.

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
    applicationURL: process.env.APPLICATION_URL,
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
    }),
    comment: z.object({
      postId: id("blogPost", { onDelete: "cascade" }),
      body: translatable(z.string().min(1).max(2000)),
      authorId: z.string(),
      authorName: z.string().max(80),
    }),
  },
  database: {
    tables: {
      blogPost: {
        autoFill: true,
        indexes: [{ fields: ["slug"], unique: true }],
      },
      comment: { autoFill: true, indexes: [["postId"]] },
    },
  },
};

export default config;
```

`translatable()` marca o que é traduzido. O slug e o nome do autor não precisam disso. `autoFill` inicia a tradução após cada escrita, e `cascade` exclui os comentários de um artigo excluído.

Nenhuma das duas tabelas pode ser lida pelo navegador. Nossas páginas rodam no servidor, então não é necessário.

Envie as tabelas ao Intlayer:

```bash
npx intlayer config push
```

## O primeiro artigo

Abra a página **Database** no Studio, adicione um artigo e escreva-o em inglês.

<StudioView page="database" />

As versões em francês e espanhol aparecem alguns segundos depois. Corrija as que soarem estranhas: uma tradução que você mesmo edita nunca é sobrescrita.

## A lista de artigos

```tsx fileName="src/app/[locale]/blog/page.tsx"
import { blogPost } from "@intlayer/db";
import { getLocalizedUrl } from "intlayer";
import Link from "next/link";

const BlogPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const { items } = await blogPost.list({
    locale,
    select: ["slug", "title"],
    orderBy: { _createdAt: "desc" },
  });

  return (
    <ul>
      {items.map(({ _id, slug, title }) => (
        <li key={_id}>
          <Link href={getLocalizedUrl(`/blog/${slug}`, locale)}>{title}</Link>
        </li>
      ))}
    </ul>
  );
};

export default BlogPage;
```

Aqui `title` é uma string simples, porque pedimos um idioma. `select` deixa de fora o conteúdo, que a lista não mostra.

## O artigo e seus comentários

```tsx fileName="src/app/[locale]/blog/[slug]/page.tsx"
import { blogPost, comment } from "@intlayer/db";
import { getLocalizedUrl, getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";
import { MarkdownRenderer } from "next-intlayer/markdown";
import { notFound } from "next/navigation";
import { cache } from "react";
import { addComment } from "./addComment";

type PostParams = { params: Promise<{ locale: string; slug: string }> };

// The page and its metadata share one request
const getPost = cache(async (slug: string, locale: string) => {
  const { items } = await blogPost.list({ where: { slug }, locale, limit: 1 });

  return items[0];
});

export const generateMetadata = async ({
  params,
}: PostParams): Promise<Metadata> => {
  const { locale, slug } = await params;
  const post = await getPost(slug, locale);

  return {
    title: post?.title,
    alternates: {
      canonical: getLocalizedUrl(`/blog/${slug}`, locale),
      languages: getMultilingualUrls(`/blog/${slug}`),
    },
  };
};

const PostPage = async ({ params }: PostParams) => {
  const { locale, slug } = await params;
  const post = await getPost(slug, locale);

  if (!post) notFound();

  const { items: comments } = await comment.list({
    where: { postId: post._id },
    orderBy: { _createdAt: "desc" },
    locale,
  });

  return (
    <article>
      <h1>{post.title}</h1>
      <MarkdownRenderer>{post.content ?? ""}</MarkdownRenderer>

      <form action={addComment.bind(null, post._id)}>
        <textarea name="body" required maxLength={2000} />
        <button type="submit">Comment</button>
      </form>

      {comments.map(({ _id, authorName, body }) => (
        <p key={_id}>
          <strong>{authorName}</strong> {body}
        </p>
      ))}
    </article>
  );
};

export default PostPage;
```

`languages` escreve as tags `hreflang`, para que o Google envie os leitores franceses à página em francês. [O guia de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/hreflang_guide_multilingual_seo.md) mostra as armadilhas.

## Salvar um comentário

```ts fileName="src/app/[locale]/blog/[slug]/addComment.ts"
"use server";

import { comment, type Id } from "@intlayer/db";
import { getLocale } from "next-intlayer/server";
import { revalidatePath } from "next/cache";
import { getUser } from "@/auth"; // your own session

export const addComment = async (
  postId: Id<"blogPost">,
  formData: FormData
) => {
  const user = await getUser();
  if (!user) throw new Error("Sign in to comment");

  await comment.insert(
    {
      postId,
      body: String(formData.get("body")),
      authorId: user.id,
      authorName: user.name,
    },
    { locale: await getLocale() }
  );

  revalidatePath("/[locale]/blog/[slug]", "page");
};
```

O locale diz ao Intlayer de qual idioma traduzir. Nós o pegamos da página: se alguém escreve em espanhol na página em inglês, o texto é salvo como inglês, e as traduções sofrem. Se seus leitores fazem muito isso, adicione um seletor de idioma ao lado do formulário.

Até a tradução ficar pronta, um comentário aparece no idioma original.

## Antes de publicar

- **Comentários consomem créditos de IA.** Cada um é traduzido para todos os idiomas. Limite o número de comentários por usuário, ou defina `autoFill: false` em `comment` e mantenha-os no idioma original.
- **Nada é moderado.** Adicione um campo `status`, filtre por ele na página e aprove os comentários no Studio.
- **A busca é básica.** `contains` encontra uma parte de um título. Para uma busca de texto completo de verdade, você precisa de outra ferramenta.
- **Leia algumas traduções.** Títulos com jogos de palavras raramente sobrevivem.

Se você não usa Next.js, ou quer comentários escritos direto do navegador, a documentação traz os outros casos:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md)
