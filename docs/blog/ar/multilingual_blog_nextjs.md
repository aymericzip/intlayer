---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "إنشاء مدونة متعددة اللغات مع تعليقات في Next.js"
description: "أنشئ مدونة Next.js تُترجَم مقالاتها وتعليقاتها تلقائيًا: جدولان وصفحتان ونموذج تعليق ووسوم SEO لكل لغة."
keywords:
  - مدونة متعددة اللغات
  - Next.js
  - App Router
  - التعليقات
  - الترجمة
  - Server Actions
  - قاعدة بيانات
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# إنشاء مدونة متعددة اللغات مع تعليقات في Next.js

ترجمة أزرار المدونة سهلة: تتغير مرتين في السنة ويكفيها ملف JSON واحد. المقالات أصعب. يصحّح أحدهم خطأ إملائيًا في النسخة الإنجليزية، فتصبح الفرنسية قديمة. ثم يعلّق قارئ بالإسبانية، ولا يفهمه أحد غيره.

في هذا المقال نبني مدونة صغيرة تعالج الأمرين. تكتب المقال بلغة واحدة، ويعلّق القراء بلغاتهم، ويقرأ كل شخص كل شيء بلغته.

نستخدم Next.js مع App Router، وIntlayer Database لتخزين السجلات وترجمتها. ما زالت حزمة `@intlayer/db` في مرحلة المعاينة، لذلك لن أنقل إليها مدونة قائمة اليوم.

<TOC />

## ما تحتاج إليه

- تطبيق Next.js فيه `next-intlayer` ومقطع `[locale]`. إذا كنت تبدأ من الصفر، فاتبع [هذا الدليل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md) أولًا.
- مفتاح وصول من [Intlayer Studio](https://studio.intlayer.org/projects#access-keys)، باسم `INTLAYER_CLIENT_ID` و`INTLAYER_CLIENT_SECRET` في ملف `.env`.
- مستخدمون يمكنهم تسجيل الدخول، من أجل التعليقات. أي مكتبة مصادقة تفي بالغرض.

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

## جدولان

للمقال slug وعنوان ونص Markdown. وللتعليق نص ومقال وكاتب.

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

يحدد `translatable()` ما يُترجم. لا يحتاج إليه slug واسم الكاتب. يبدأ `autoFill` الترجمة بعد كل كتابة، ويحذف `cascade` تعليقات المقال المحذوف.

لا يمكن قراءة أي من الجدولين من المتصفح. تعمل صفحاتنا على الخادم، فلا حاجة إلى ذلك.

أرسل الجداول إلى Intlayer:

```bash
npx intlayer config push
```

## المقال الأول

افتح صفحة **Database** في Studio، وأضف مقالًا واكتبه بالإنجليزية.

<StudioView page="database" />

تظهر النسختان الفرنسية والإسبانية بعد ثوانٍ. صحّح ما يبدو غريبًا: الترجمة التي تعدّلها بنفسك لا يُكتب فوقها أبدًا.

## قائمة المقالات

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

`title` هنا string بسيط، لأننا طلبنا لغة محددة. ويستبعد `select` المحتوى الذي لا تعرضه القائمة.

## المقال وتعليقاته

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

يكتب `languages` وسوم `hreflang`، كي يوجّه Google القراء الفرنسيين إلى الصفحة الفرنسية. يشرح [دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md) الأخطاء الشائعة.

## حفظ تعليق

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

يخبر الـ locale أداة Intlayer باللغة التي تترجم منها. نأخذه من الصفحة: إذا كتب أحدهم بالإسبانية في الصفحة الإنجليزية، يُحفظ النص على أنه إنجليزي وتتأثر الترجمات. إذا كان قراؤك يفعلون ذلك كثيرًا، فأضف محدد لغة بجانب النموذج.

إلى أن تجهز الترجمة، يظهر التعليق بلغته الأصلية.

## قبل النشر

- **التعليقات تستهلك رصيد الذكاء الاصطناعي.** يُترجم كل تعليق إلى كل اللغات. حدّد عدد التعليقات لكل مستخدم، أو اضبط `autoFill: false` على `comment` وأبقِها بلغتها الأصلية.
- **لا يوجد إشراف.** أضف حقل `status`، وصفِّ حسبه في الصفحة، ووافق على التعليقات في Studio.
- **البحث بسيط.** يجد `contains` جزءًا من النص في العنوان. للبحث الحقيقي في النص الكامل تحتاج إلى أداة أخرى.
- **اقرأ بعض الترجمات.** نادرًا ما تنجو العناوين التي فيها تلاعب بالألفاظ.

إذا كنت لا تستخدم Next.js، أو تريد كتابة التعليقات مباشرة من المتصفح، فستجد الحالات الأخرى في الوثائق:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_database.md)
