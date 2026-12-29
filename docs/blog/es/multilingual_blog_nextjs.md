---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Crear un blog multilingüe con comentarios en Next.js"
description: "Crea un blog en Next.js con artículos y comentarios traducidos automáticamente: dos tablas, dos páginas, un formulario de comentarios y las etiquetas SEO de cada idioma."
keywords:
  - Blog multilingüe
  - Next.js
  - App Router
  - Comentarios
  - Traducción
  - Server Actions
  - Base de datos
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Crear un blog multilingüe con comentarios en Next.js

Traducir los botones de un blog es fácil: cambian dos veces al año y caben en un archivo JSON. Los artículos cuestan más. Alguien corrige una errata en la versión inglesa y la francesa se queda desactualizada. Luego un lector comenta en español y nadie más lo entiende.

En este artículo creamos un pequeño blog que resuelve ambas cosas. Escribes un artículo en un idioma, los lectores comentan en el suyo y cada uno lo lee todo en el propio.

Usamos Next.js con el App Router, e Intlayer Database para guardar y traducir los registros. `@intlayer/db` sigue en versión preliminar, así que hoy no migraría un blog existente.

<TOC />

## Lo que necesitas

- Una app Next.js con `next-intlayer` y un segmento `[locale]`. Si empiezas de cero, sigue antes [esta guía](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md).
- Una clave de acceso de [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), como `INTLAYER_CLIENT_ID` y `INTLAYER_CLIENT_SECRET` en tu `.env`.
- Usuarios que puedan iniciar sesión, para los comentarios. Sirve cualquier librería de autenticación.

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

## Dos tablas

Un artículo tiene un slug, un título y algo de Markdown. Un comentario tiene un texto, un artículo y un autor.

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

`translatable()` marca lo que se traduce. El slug y el nombre del autor no lo necesitan. `autoFill` inicia la traducción después de cada escritura, y `cascade` borra los comentarios de un artículo borrado.

Ninguna de las dos tablas se puede leer desde el navegador. Nuestras páginas se ejecutan en el servidor, así que no hace falta.

Envía las tablas a Intlayer:

```bash
npx intlayer config push
```

## El primer artículo

Abre la página **Database** en Studio, añade un artículo y escríbelo en inglés.

<StudioView page="database" />

Las versiones en francés y español aparecen unos segundos después. Corrige las que suenen raras: una traducción que editas tú nunca se sobrescribe.

## La lista de artículos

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

Aquí `title` es un string simple, porque hemos pedido un idioma. `select` deja fuera el contenido, que la lista no muestra.

## El artículo y sus comentarios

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

`languages` escribe las etiquetas `hreflang`, para que Google envíe a los lectores franceses a la página en francés. [La guía de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/hreflang_guide_multilingual_seo.md) explica los errores habituales.

## Guardar un comentario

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

El locale le dice a Intlayer desde qué idioma traducir. Lo tomamos de la página: si alguien escribe en español en la página inglesa, su texto se guarda como inglés y las traducciones lo notan. Si tus lectores lo hacen a menudo, añade un selector de idioma junto al formulario.

Hasta que la traducción está lista, un comentario se muestra en su idioma original.

## Antes de publicarlo

- **Los comentarios gastan créditos de IA.** Cada uno se traduce a todos los idiomas. Limita el número de comentarios por usuario, o pon `autoFill: false` en `comment` y déjalos en su idioma original.
- **No hay moderación.** Añade un campo `status`, filtra por él en la página y aprueba los comentarios en Studio.
- **La búsqueda es básica.** `contains` encuentra una parte de un título. Para una búsqueda de texto completo de verdad necesitas otra herramienta.
- **Lee algunas traducciones.** Los títulos con juegos de palabras rara vez sobreviven.

Si no usas Next.js, o quieres que los comentarios se escriban directamente desde el navegador, la documentación explica los demás casos:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md)
