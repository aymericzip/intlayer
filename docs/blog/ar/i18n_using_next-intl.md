---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl في Next.js 16: دليل إعداد App Router"
description: "إعداد next-intl في Next.js 16 خطوة بخطوة: getRequestConfig، وتوجيه اللغات عبر proxy.ts، وNextIntlClientProvider، وuseTranslations مقابل getTranslations، وSEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - i18n في Next.js
  - التدويل
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# كيفية إعداد next-intl في Next.js 16 (App Router)

`next-intl` مكتبة i18n مصممة لـ App Router في Next.js. تتولى توجيه اللغات (routing)، ورسائل ICU، والترجمات في Server Components وClient Components على حد سواء.

يُعدّها هذا الدليل في تطبيق Next.js 16 باستخدام كود [قالب next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16 وnext-intl 4). ما زلت تختار مكتبة؟ اقرأ أولًا [next-i18next مقابل next-intl مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next مقابل next-intl مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md)

## جدول المحتويات

<TOC/>

## البدء السريع

1. ثبّت الحزمة `next-intl` من npm.
2. أنشئ `src/i18n.ts` يضم لغاتك، وإعداد الطلب (`getRequestConfig`)، ودوال التوجيه المساعدة.
3. سجّل هذا الملف في `next.config.ts` عبر `createNextIntlPlugin("./src/i18n.ts")`.
4. صدّر الـ middleware الخاص بـ next-intl من `src/proxy.ts`. يستبدل Next.js 16 الملف `middleware.ts` بـ `proxy.ts`.
5. انقل الـ routes إلى `app/[locale]`، واستدعِ `setRequestLocale` في الـ layout، وغلّف Client Components بـ `NextIntlClientProvider`.

## الإعداد خطوة بخطوة

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="عرض توضيحي CodeSandbox - كيفية تدويل تطبيقك باستخدام Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

هيكل المشروع:

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # / (Route Group، يُبقي موارد الصفحة الرئيسية خارج الصفحات الأخرى)
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="تثبيت next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="إنشاء إعداد الطلب باستخدام getRequestConfig">

يضم `src/i18n.ts` اللغات، ودالة تحميل الرسائل، ودوال التوجيه المساعدة. التصدير الافتراضي فيه هو إعداد الطلب: يستدعيه next-intl في كل طلب ليحصل على اللغة والرسائل التي تستطيع Server Components قراءتها.

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// تصبح ملفات JSON لكل لغة chunk مستقلًا
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// يبني عناوين URL مترجمة: /about للغة الافتراضية، و/fr/about لغيرها
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// إعداد الطلب: يعمل في كل طلب
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // سنة واحدة
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about بدل /en/about
  // اختياري: مسارات مترجمة
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link وredirect وusePathname وuseRouter تراعي اللغة
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> تَعدّ الإصدارات الحالية من next-intl كلًا من `requestLocale` و`setRequestLocale` مهملتين (deprecated) لصالح `next/root-params` في Next.js. ما زالتا تعملان، ويستخدمهما القالب.

</Step>
<Step number={3} title="تسجيل الـ plugin في next.config.ts">

يخبر الـ plugin مكتبة next-intl بمكان إعداد الطلب. وإذا لم تمرّر مسارًا، يبحث عن `i18n/request.ts` أو `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="توجيه اللغات عبر proxy.ts (createMiddleware)">

يُهمل Next.js 16 الملف `middleware.ts` لصالح `proxy.ts`. يجب أن يصدّر الملف دالة باسم `proxy` أو دالة افتراضية (default). الـ `proxy` المصدَّر من `src/i18n.ts` مصدره `createMiddleware`. يأخذ اللغة من بادئة URL، ثم من الـ cookie `NEXT_LOCALE`، ثم من الترويسة `Accept-Language`، ثم اللغة الافتراضية، ويوجّه الطلب إلى تلك اللغة. في Next.js 15، ضع الكود نفسه في `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // تجاهل مسارات API والملفات الداخلية لـ Next.js والملفات ذات الامتداد
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="إضافة layout الخاص بـ [locale]">

توجد كل الـ routes تحت `app/[locale]`، فتحصل كل لغة على مقطع URL خاص بها (`/about`، `/fr/about`). يضبط الـ layout السمتين `lang` و`dir` على `<html>` ويُصيّر كل اللغات مسبقًا (pre-render).

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// تصيير كل اللغات مسبقًا وقت الـ build
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // يخبر getTranslations() باللغة التي يستخدمها أثناء التصيير الثابت
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="إنشاء ملفات الترجمة">

ملف JSON واحد لكل لغة ولكل namespace، كي تحمّل كل صفحة ما تستخدمه فقط.

<Tabs group="locale">
 <Tab value='en' label='الإنجليزية'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='الفرنسية'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='الإنجليزية'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='الفرنسية'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="إرسال الرسائل اللازمة فقط عبر NextIntlClientProvider">

تقرأ Client Components رسائلها من `NextIntlClientProvider`. عندما يُصيَّر الـ provider من Server Component دون تمرير `messages`، يأخذها من إعداد الطلب، أي أن كل الـ namespaces تصل إلى المتصفح. مرّر بدلًا من ذلك جزءًا منها عبر `pick`. لا تحتاج Server Components إلى الـ provider.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // فقط الـ namespaces التي تستخدمها Client Components في هذا الـ route
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations مقابل getTranslations">

تُرجع الواجهتان دالة `t` نفسها. استخدم ما يناسب المكوّن:

- `getTranslations` (من `next-intl/server`) دالة async. استخدمها في Server Components من نوع async مثل الصفحات والـ layouts، وفي `generateMetadata`، وفي Server Actions.
- `useTranslations` (من `next-intl`) عبارة عن hook. استخدمها في Client Components داخل `NextIntlClientProvider`، وفي Server Components التي ليست async.

وينطبق التقسيم نفسه على `getFormatter` و`useFormatter`.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // يقرأ من NextIntlClientProvider، مقيّدًا بمفتاح متداخل
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// يستقبل strings مترجمة، لذا لا يحتاج إلى استيراد next-intl
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

يمرّر القالب الـ strings كـ props إلى `ServerComponent`. وبما أنه ليس async، يمكنه أيضًا استدعاء `useTranslations("about.counter")` بنفسه.

</Step>
<Step number={9} title="إضافة مبدّل اللغة والروابط المترجمة" isOptional={true}>

يربط المبدّل بالمسار نفسه في لغة أخرى، ويحفظ الاختيار في الـ cookie `NEXT_LOCALE`.

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // إزالة بادئة اللغة للحصول على المسار الأساسي
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="محدد اللغة">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

للروابط داخل صفحاتك، استخدم `Link` الذي تُرجعه `createNavigation` في `src/i18n.ts`. فهو يضيف بادئة اللغة النشطة تلقائيًا:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="قراءة اللغة في Server Actions" isOptional={true}>

تعمل `getLocale` من `next-intl/server` في Server Actions وRoute Handlers، مثلًا لاختيار قالب البريد الإلكتروني.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`تم استلام نموذج الاتصال باللغة ${locale}`);
}
```

</Step>
<Step number={11} title="ترجمة الـ metadata وsitemap وrobots.txt" isOptional={true}>

تحتاج محركات البحث إلى عناوين وأوصاف مترجمة، إضافة إلى روابط `hreflang` البديلة التي تشير إلى كل نسخة لغوية من الصفحة.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... AboutLayout من الخطوة 7
```

تسرد الـ sitemap كل صفحة مرة واحدة، مع نسخها اللغوية كروابط بديلة:

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

يجب أن يحجب `robots.txt` الـ routes الخاصة في كل اللغات، لا في اللغة الافتراضية وحدها:

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin, /fr/admin, /es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="إضافة الأنواع (types) إلى مفاتيحك" isOptional={true}>

وسّع `AppConfig` الخاص بـ next-intl للحصول على الإكمال التلقائي وأخطاء الأنواع على المفاتيح:

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

يجب إضافة كل ملف JSON جديد إلى `loadMessages` وإلى هذا النوع.

</Step>
</Steps>

## ماذا يقول الـ benchmark عن next-intl

يبني [benchmark الـ Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md) التطبيق نفسه المكوّن من 10 صفحات و10 لغات بكل إعداد (`next-intl` 4.14.2)، ويقيس ما يُرسَل إلى المتصفح.

- [benchmark الـ Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

الأرقام الرئيسية (gzip):

| الإعداد                           | حجم المكتبة | متوسط JS للصفحة | تسرّب اللغات الأخرى | تسرّب الصفحات الأخرى |
| :------------------------------- | ----------: | --------------: | ----------------: | -----------------: |
| الأساس (بدون i18n)                |           - |        141.0 KB |              0.0% |               0.0% |
| `next-intl`                      |     14.7 KB |        153.6 KB |              4.2% |              89.8% |
| `@intlayer/next-intl` (compat)   |      8.0 KB |        148.7 KB |              0.0% |               0.0% |
| `next-intlayer` (Intlayer الأصلي) |      5.5 KB |        141.3 KB |              0.0% |               0.0% |

- عندما تُحمَّل كل الرسائل في layout مشترك، ينتمي نحو 89.8% من المحتوى المترجم المرسَل إلى المتصفح إلى صفحات أخرى. يزيل `pick` لكل route (الخطوة 7) هذا التسرّب، لكن عليك تحديث قوائم الـ namespaces يدويًا.
- يضيف الـ runtime الخاص بـ `next-intl` نحو 14.7 KB إلى كل صفحة.

> إذا كنت تستخدم next-intl بالفعل، فإن محوّل التوافق (compat adapter) [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md) يُبقي على `useTranslations` و`getTranslations` و`useFormatter` و`next-intl/navigation`، ويستبدل الـ runtime الذي تحتها. يحتاج إلى `npx intlayer init` وplugin واحد في `next.config.ts`. وفي الـ benchmark يزن 8.0 KB بتسرّب 0%.

- [محوّل التوافق `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md)

## الأسئلة الشائعة

<FAQ>

<Question title="هل يعمل next-intl مع Next.js 16 وproxy.ts؟">

نعم. يُهمل Next.js 16 الملف `middleware.ts` لصالح `proxy.ts`. صدّر الـ middleware الذي تنشئه `createMiddleware` من `src/proxy.ts`، كتصدير افتراضي أو كدالة باسم `proxy`، واحتفظ بالـ `matcher` نفسه.

</Question>

<Question title="هل أحتاج إلى NextIntlClientProvider؟">

فقط لـ Client Components التي تستدعي hooks من next-intl مثل `useTranslations` أو `useFormatter`. تقرأ Server Components إعداد الطلب مباشرة. وعندما يُصيَّر الـ provider من Server Component دون الخاصية `messages`، فإنه يمرّر كل رسائل الطلب، لذا مرّر `pick` يضم الـ namespaces التي تستخدمها.

</Question>

<Question title="هل أستخدم useTranslations أم getTranslations؟">

`getTranslations` في Server Components من نوع async، وفي `generateMetadata` وServer Actions. و`useTranslations` في Client Components وفي Server Components التي ليست async.

</Question>

<Question title="كيف أحمّل فقط الرسائل التي تحتاجها الصفحة؟">

قسّم ملفات JSON إلى namespaces، ثم مرّر إلى `NextIntlClientProvider` عبر `pick` الـ namespaces التي يستخدمها الـ route فقط. وبدون ذلك، وجد الـ benchmark أن نحو 89.8% من المحتوى المرسَل إلى المتصفح ينتمي إلى صفحات أخرى.

</Question>

<Question title="next-intl أم next-i18next؟">

كلاهما يعمل مع App Router. يستخدم next-intl رسائل ICU، بينما يستخدم next-i18next صيغة i18next والـ plugins الخاصة بها. تغطي مقارنة [next-i18next مقابل next-intl مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md) حجم الـ bundle والأنواع وServer Components.

</Question>

</FAQ>

## لمعرفة المزيد

- [next-i18next مقابل next-intl مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl مقابل @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-intl_vs_intlayer-next-intl.md)
- [إعداد next-i18next في Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/i18n_using_next-i18next.md)
- [Intlayer مع Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)
- [التدويل وSEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/internationalization_and_SEO.md)
- [مجموعة benchmarks الـ i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)
- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)
