---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Créer un blog multilingue avec commentaires en Next.js"
description: "Créez un blog Next.js dont les articles et les commentaires sont traduits automatiquement : deux tables, deux pages, un formulaire de commentaire et les balises SEO de chaque langue."
keywords:
  - Blog multilingue
  - Next.js
  - App Router
  - Commentaires
  - Traduction
  - Server Actions
  - Base de données
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Créer un blog multilingue avec commentaires en Next.js

Traduire les boutons d'un blog est facile : ils changent deux fois par an et tiennent dans un fichier JSON. Les articles, c'est plus dur. Quelqu'un corrige une faute dans la version anglaise, et la version française n'est plus à jour. Puis un lecteur commente en espagnol, et personne d'autre ne le comprend.

Dans cet article, nous créons un petit blog qui gère les deux. Vous écrivez un article dans une langue, les lecteurs commentent dans la leur, et chacun lit tout dans la sienne.

Nous utilisons Next.js avec l'App Router, et Intlayer Database pour stocker et traduire les enregistrements. `@intlayer/db` est encore en préversion : je n'y migrerais pas un blog existant aujourd'hui.

<TOC />

## Ce qu'il vous faut

- Une application Next.js avec `next-intlayer` et un segment `[locale]`. Si vous partez de zéro, suivez d'abord [ce guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md).
- Une clé d'accès [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), dans `INTLAYER_CLIENT_ID` et `INTLAYER_CLIENT_SECRET` de votre `.env`.
- Des utilisateurs qui peuvent se connecter, pour les commentaires. N'importe quelle librairie d'authentification convient.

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

## Deux tables

Un article a un slug, un titre et du Markdown. Un commentaire a un texte, un article et un auteur.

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

`translatable()` indique ce qui est traduit. Le slug et le nom de l'auteur n'en ont pas besoin. `autoFill` lance la traduction après chaque écriture, et `cascade` supprime les commentaires d'un article supprimé.

Aucune des deux tables n'est lisible depuis le navigateur. Nos pages tournent sur le serveur, elles n'en ont pas besoin.

Envoyez les tables à Intlayer :

```bash
npx intlayer config push
```

## Le premier article

Ouvrez la page **Database** dans Studio, ajoutez un article et écrivez-le en anglais.

<StudioView page="database" />

Les versions française et espagnole apparaissent quelques secondes plus tard. Corrigez celles qui sonnent faux : une traduction que vous modifiez vous-même n'est jamais écrasée.

## La liste des articles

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

`title` est ici une simple string, car nous avons demandé une langue. `select` laisse de côté le contenu, que la liste n'affiche pas.

## L'article et ses commentaires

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

`languages` écrit les balises `hreflang`, pour que Google envoie les lecteurs français vers la page française. [Le guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md) détaille les pièges.

## Enregistrer un commentaire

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

La locale indique à Intlayer la langue source de la traduction. Nous la prenons dans la page : si quelqu'un écrit en espagnol sur la page anglaise, son texte est enregistré comme de l'anglais, et les traductions s'en ressentent. Si vos lecteurs le font souvent, ajoutez un choix de langue à côté du formulaire.

Tant que la traduction n'est pas prête, un commentaire s'affiche dans sa langue d'origine.

## Avant de mettre en ligne

- **Les commentaires coûtent des crédits IA.** Chacun est traduit dans toutes les langues. Limitez le nombre de commentaires par utilisateur, ou mettez `autoFill: false` sur `comment` pour les garder dans leur langue d'origine.
- **Rien n'est modéré.** Ajoutez un champ `status`, filtrez dessus dans la page, et approuvez les commentaires dans Studio.
- **La recherche est basique.** `contains` trouve une sous-chaîne dans un titre. Pour une vraie recherche plein texte, il faut un autre outil.
- **Relisez quelques traductions.** Les titres avec un jeu de mots y survivent rarement.

Si vous n'utilisez pas Next.js, ou si vous voulez écrire les commentaires directement depuis le navigateur, la documentation couvre les autres cas :

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_database.md)
