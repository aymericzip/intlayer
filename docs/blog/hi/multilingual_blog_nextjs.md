---
createdAt: 2026-12-28
updatedAt: 2026-12-28
priority: 7
title: "Next.js में टिप्पणियों वाला बहुभाषी ब्लॉग बनाएँ"
description: "ऐसा Next.js ब्लॉग बनाएँ जिसके लेख और टिप्पणियाँ अपने आप अनुवादित हों: दो टेबल, दो पेज, एक टिप्पणी फ़ॉर्म और हर भाषा के SEO टैग।"
keywords:
  - बहुभाषी ब्लॉग
  - Next.js
  - App Router
  - टिप्पणियाँ
  - अनुवाद
  - Server Actions
  - डेटाबेस
  - i18n
slugs:
  - blog
  - multilingual-blog-nextjs
author: aymericzip
---

# Next.js में टिप्पणियों वाला बहुभाषी ब्लॉग बनाएँ

ब्लॉग के बटन का अनुवाद आसान है: वे साल में दो बार बदलते हैं और एक JSON फ़ाइल में आ जाते हैं। लेख मुश्किल हैं। कोई अंग्रेज़ी वर्शन की टाइपिंग की गलती सुधारता है, और फ़्रेंच वर्शन पुराना हो जाता है। फिर कोई पाठक स्पैनिश में टिप्पणी करता है, और बाकी कोई उसे नहीं समझता।

इस लेख में हम एक छोटा ब्लॉग बनाते हैं जो दोनों को संभालता है। आप एक भाषा में लेख लिखते हैं, पाठक अपनी भाषा में टिप्पणी करते हैं, और हर कोई सब कुछ अपनी भाषा में पढ़ता है।

हम App Router के साथ Next.js इस्तेमाल करते हैं, और रिकॉर्ड रखने व अनुवाद करने के लिए Intlayer Database। `@intlayer/db` अभी प्रीव्यू में है, इसलिए आज किसी मौजूदा ब्लॉग को इस पर ले जाने की सलाह नहीं दूँगा।

<TOC />

## आपको क्या चाहिए

- `next-intlayer` और `[locale]` सेगमेंट वाला Next.js ऐप। शून्य से शुरू कर रहे हैं, तो पहले [यह गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md) देखें।
- [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) की ऐक्सेस कुंजी, आपकी `.env` में `INTLAYER_CLIENT_ID` और `INTLAYER_CLIENT_SECRET` के रूप में।
- टिप्पणियों के लिए, साइन इन कर सकने वाले उपयोगकर्ता। कोई भी ऑथ लाइब्रेरी चलेगी।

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

## दो टेबल

लेख में slug, शीर्षक और कुछ Markdown होता है। टिप्पणी में टेक्स्ट, लेख और लेखक होता है।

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

`translatable()` बताता है कि किसका अनुवाद होगा। slug और लेखक के नाम को इसकी ज़रूरत नहीं। `autoFill` हर राइट के बाद अनुवाद शुरू करता है, और `cascade` हटाए गए लेख की टिप्पणियाँ हटा देता है।

दोनों में से कोई टेबल ब्राउज़र से नहीं पढ़ी जा सकती। हमारे पेज सर्वर पर चलते हैं, इसलिए इसकी ज़रूरत नहीं।

टेबल Intlayer को भेजें:

```bash
npx intlayer config push
```

## पहला लेख

Studio में **Database** पेज खोलें, एक लेख जोड़ें और उसे अंग्रेज़ी में लिखें।

<StudioView page="database" />

फ़्रेंच और स्पैनिश वर्शन कुछ सेकंड बाद दिखते हैं। जो अटपटा लगे उसे सुधारें: आपका खुद बदला हुआ अनुवाद कभी ओवरराइट नहीं होता।

## लेखों की सूची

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

यहाँ `title` एक सीधी string है, क्योंकि हमने एक भाषा माँगी है। `select` लेख का मुख्य भाग छोड़ देता है, जो सूची में नहीं दिखता।

## लेख और उसकी टिप्पणियाँ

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

`languages` से `hreflang` टैग बनते हैं, ताकि Google फ़्रेंच पाठकों को फ़्रेंच पेज पर भेजे। [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md) में आम गलतियाँ बताई गई हैं।

## टिप्पणी सेव करना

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

locale से Intlayer को पता चलता है कि किस भाषा से अनुवाद करना है। हम इसे पेज से लेते हैं: अगर कोई अंग्रेज़ी पेज पर स्पैनिश में लिखे, तो टेक्स्ट अंग्रेज़ी के रूप में सेव होता है और अनुवाद बिगड़ते हैं। अगर आपके पाठक अक्सर ऐसा करते हैं, तो फ़ॉर्म के पास भाषा चुनने का विकल्प जोड़ें।

अनुवाद तैयार होने तक टिप्पणी अपनी मूल भाषा में दिखती है।

## लाइव करने से पहले

- **टिप्पणियाँ AI क्रेडिट खर्च करती हैं।** हर टिप्पणी का सभी भाषाओं में अनुवाद होता है। हर उपयोगकर्ता की टिप्पणियों की संख्या सीमित करें, या `comment` पर `autoFill: false` सेट करके उन्हें मूल भाषा में रहने दें।
- **कोई मॉडरेशन नहीं है।** एक `status` फ़ील्ड जोड़ें, पेज में उस पर फ़िल्टर करें, और टिप्पणियों को Studio में मंज़ूरी दें।
- **सर्च बुनियादी है।** `contains` शीर्षक में टेक्स्ट का हिस्सा खोजता है। असली फ़ुल-टेक्स्ट सर्च के लिए दूसरा टूल चाहिए।
- **कुछ अनुवाद पढ़ लें।** शब्दों के खेल वाले शीर्षक कम ही बच पाते हैं।

अगर आप Next.js इस्तेमाल नहीं करते, या टिप्पणियाँ सीधे ब्राउज़र से लिखवाना चाहते हैं, तो बाकी स्थितियाँ डॉक्यूमेंटेशन में हैं:

- [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_database.md)
