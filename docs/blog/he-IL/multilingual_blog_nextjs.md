---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "בניית בלוג רב־לשוני עם תגובות ב־Next.js"
description: "בנו בלוג ב־Next.js שבו המאמרים והתגובות מתורגמים אוטומטית: שתי טבלאות, שני עמודים, טופס תגובה ותגי SEO לכל שפה."
keywords:
  - בלוג רב־לשוני
  - Next.js
  - App Router
  - תגובות
  - תרגום
  - Server Actions
  - מסד נתונים
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# בניית בלוג רב־לשוני עם תגובות ב־Next.js

לתרגם את הכפתורים של בלוג זה קל: הם משתנים פעמיים בשנה ונכנסים לקובץ JSON אחד. עם מאמרים זה קשה יותר. מישהו מתקן שגיאת כתיב בגרסה האנגלית, והגרסה הצרפתית כבר לא מעודכנת. ואז קורא מגיב בספרדית, ואף אחד אחר לא מבין אותו.

במאמר הזה נבנה בלוג קטן שמטפל בשני הדברים. כותבים מאמר בשפה אחת, הקוראים מגיבים בשפה שלהם, וכל אחד קורא הכול בשפה שלו.

אנחנו משתמשים ב־Next.js עם App Router, וב־Intlayer Database כדי לשמור ולתרגם את הרשומות. החבילה `@intlayer/db` עדיין בתצוגה מקדימה, ולכן לא הייתי מעביר אליה היום בלוג קיים.

<TOC />

## מה צריך

- אפליקציית Next.js עם `next-intlayer` ומקטע `[locale]`. אם מתחילים מאפס, עברו קודם על [המדריך הזה](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_with_nextjs_16.md).
- מפתח גישה מ־[Intlayer Studio](https://studio.intlayer.org/projects#access-keys), בתור `INTLAYER_CLIENT_ID` ו־`INTLAYER_CLIENT_SECRET` בקובץ `.env`.
- משתמשים שיכולים להתחבר, בשביל התגובות. כל ספריית אימות מתאימה.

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

## שתי טבלאות

למאמר יש slug, כותרת וקצת Markdown. לתגובה יש טקסט, מאמר וכותב.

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

`translatable()` מסמן מה מתורגם. ל־slug ולשם הכותב אין בזה צורך. `autoFill` מתחיל את התרגום אחרי כל כתיבה, ו־`cascade` מוחק את התגובות של מאמר שנמחק.

אי אפשר לקרוא אף אחת מהטבלאות מהדפדפן. העמודים שלנו רצים בשרת, אז אין בכך צורך.

שלחו את הטבלאות ל־Intlayer:

```bash
npx intlayer config push
```

## המאמר הראשון

פתחו את העמוד **Database** ב־Studio, הוסיפו מאמר וכתבו אותו באנגלית.

<StudioView page="database" />

הגרסאות בצרפתית ובספרדית מופיעות כעבור כמה שניות. תקנו את מה שנשמע מוזר: תרגום שערכתם בעצמכם אף פעם לא נדרס.

## רשימת המאמרים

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

כאן `title` הוא סטרינג פשוט, כי ביקשנו שפה אחת. `select` משמיט את התוכן, שהרשימה לא מציגה.

## המאמר והתגובות שלו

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

`languages` כותב את תגי `hreflang`, כדי ש־Google יפנה קוראים צרפתים לעמוד בצרפתית. [המדריך ל־hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/hreflang_guide_multilingual_seo.md) מסביר את המלכודות.

## שמירת תגובה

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

ה־locale אומר ל־Intlayer מאיזו שפה לתרגם. אנחנו לוקחים אותו מהעמוד: אם מישהו כותב בספרדית בעמוד האנגלי, הטקסט נשמר כאנגלית והתרגומים נפגעים. אם הקוראים שלכם עושים את זה הרבה, הוסיפו בורר שפה ליד הטופס.

עד שהתרגום מוכן, התגובה מוצגת בשפת המקור.

## לפני שעולים לאוויר

- **תגובות עולות קרדיטים של בינה מלאכותית.** כל אחת מתורגמת לכל השפות. הגבילו את מספר התגובות למשתמש, או הגדירו `autoFill: false` ב־`comment` והשאירו אותן בשפת המקור.
- **אין מודרציה.** הוסיפו שדה `status`, סננו לפיו בעמוד, ואשרו תגובות ב־Studio.
- **החיפוש בסיסי.** `contains` מוצא חלק מטקסט בכותרת. לחיפוש טקסט מלא אמיתי צריך כלי אחר.
- **קראו כמה תרגומים.** כותרות עם משחקי מילים שורדות לעיתים רחוקות.

אם אתם לא משתמשים ב־Next.js, או רוצים שתגובות ייכתבו ישירות מהדפדפן, המקרים האחרים מוסברים בתיעוד:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_database.md)
