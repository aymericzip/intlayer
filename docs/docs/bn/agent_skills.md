---
createdAt: 2026-02-09
updatedAt: 2026-12-14
priority: 6
title: "AI কোডিং এজেন্টের জন্য Intlayer Agent Skills"
description: "আপনার AI কোডিং এজেন্টকে Intlayer স্কিল দিন। এগুলো অনুসরণ করে এজেন্ট আপনার প্রোজেক্টে কনটেন্ট, মেটাডেটা, সাইটম্যাপ ও সার্ভার অ্যাকশন সেট আপ করতে পারে।"
keywords:
  - Intlayer
  - এজেন্ট স্কিল
  - AI এজেন্ট
  - আন্তর্জাতিকীকরণ
  - ডকুমেন্টেশন
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "ইতিহাসের সূচনা"
author: aymericzip
---

# এজেন্ট স্কিল

## সেটআপ

### CLI দিয়ে

প্রোজেক্টে এজেন্ট স্কিল সেট আপ করার সবচেয়ে সহজ উপায় হলো `intlayer init skills` কমান্ড। এটি আপনার এনভায়রনমেন্ট শনাক্ত করে পছন্দের প্ল্যাটফর্মের জন্য প্রয়োজনীয় কনফিগারেশন ফাইল ইনস্টল করে।

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Vercel Skill SDK দিয়ে

```bash
npx skills add aymericzip/intlayer-skills
```

### Intlayer-এর VS Code এক্সটেনশন দিয়ে

1. কমান্ড প্যালেট খুলুন (Ctrl+Shift+P বা Cmd+Shift+P)।
2. `Intlayer: Setup AI Agent Skills` লিখুন।
3. আপনি যে প্ল্যাটফর্ম ব্যবহার করেন সেটি বেছে নিন (যেমন `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code` বা `GitHub Copilot Workspace`)।
4. যে স্কিলগুলো ইনস্টল করতে চান সেগুলো বেছে নিন (যেমন `Next.js`, `React`, `Vite`, `Compiler` বা `Configuration`)।
5. Enter চাপুন।

## স্কিলের তালিকা

**intlayer-config**

- এজেন্টকে আপনার প্রোজেক্টের i18n সেটিংস বুঝতে সাহায্য করে, যাতে সে লোকেল, রাউটিং প্যাটার্ন ও ফলব্যাক কৌশল ঠিকভাবে কনফিগার করতে পারে।

**intlayer-cli**

- এজেন্টকে কমান্ড লাইন থেকে নিজেই অনুবাদের পুরো প্রক্রিয়া পরিচালনা করতে দেয়। এর মধ্যে বাদ পড়া অনুবাদ খোঁজা, ডিকশনারি বিল্ড করা ও কনটেন্ট সিঙ্ক করা অন্তর্ভুক্ত।

**intlayer-angular**

- Angular-এর প্রস্তাবিত পদ্ধতি মেনে রিঅ্যাক্টিভ i18n প্যাটার্ন ও সিগন্যাল ব্যবহার করতে এজেন্টকে শেখায়।

**intlayer-astro**

- Astro-তে সার্ভারের অনুবাদ ও ভাষাভিত্তিক রাউটিং কীভাবে সামলাতে হয় তা এজেন্টকে শেখায়।

**intlayer-content**

- বহুবচন, শর্ত ও Markdown-এর মতো উন্নত কনটেন্ট নোড দিয়ে বিভিন্ন ভাষায় গতিশীল ও সমৃদ্ধ ডিকশনারি তৈরি করতে এজেন্টকে শেখায়।

**intlayer-next-js**

- Next.js-এর সার্ভার ও ক্লায়েন্ট কম্পোনেন্টে i18n যোগ করতে, SEO উন্নত করতে এবং ভাষাভিত্তিক রাউটিং ঠিক রাখতে এজেন্টকে সাহায্য করে।

**intlayer-react**

- React-ভিত্তিক যেকোনো এনভায়রনমেন্টে দক্ষতার সঙ্গে ডিক্লারেটিভ i18n কম্পোনেন্ট ও হুক ব্যবহার করতে এজেন্টকে শেখায়।

**intlayer-preact**

- Preact-এ i18n যোগ করতে এজেন্টকে সিগন্যাল ও কার্যকর রিঅ্যাক্টিভ প্যাটার্ন দিয়ে হালকা, ভাষাভিত্তিক কম্পোনেন্ট লিখতে শেখায়।

**intlayer-solid**

- একাধিক ভাষার কনটেন্ট দ্রুত পরিচালনার জন্য এজেন্টকে SolidJS-এর সূক্ষ্ম স্তরের রিঅ্যাক্টিভিটি ব্যবহার করতে দেয়।

**intlayer-svelte**

- Svelte ও SvelteKit অ্যাপে রিঅ্যাক্টিভ ও টাইপ-সেফ বহুভাষিক কনটেন্ট তৈরি করতে Svelte স্টোর এবং প্রচলিত সিনট্যাক্স ব্যবহার শেখায়।

**intlayer-remote-content**

- এজেন্টকে রিমোট কনটেন্ট যুক্ত ও পরিচালনা করতে দেয়। Intlayer CMS-এর মাধ্যমে সে লাইভ সিঙ্ক এবং দূর থেকে অনুবাদের কাজ সামলাতে পারে।

**intlayer-usage**

- প্রোজেক্ট সাজানো ও কনটেন্ট ঘোষণার জন্য এজেন্টকে একটি অভিন্ন পদ্ধতি দেখায়, যাতে আপনার i18n প্রোজেক্টে সে কার্যকরভাবে কাজ করতে পারে।

**intlayer-vue**

- আধুনিক বহুভাষিক ওয়েব অ্যাপ তৈরির জন্য এজেন্টকে Composables ও Nuxt সমর্থনসহ Vue-এর নিজস্ব প্যাটার্ন শেখায়।

**intlayer-compiler**

- স্বয়ংক্রিয়ভাবে কনটেন্ট বের করে আনার ব্যবস্থা করে। ফলে এজেন্ট হাতে ডিকশনারি ফাইল তৈরি না করেই সরাসরি কোডে অনুবাদযোগ্য স্ট্রিং লিখতে পারে।

**intlayer-lit**

- `useIntlayer` ও `useLocale` ReactiveController দিয়ে Lit ওয়েব কম্পোনেন্ট অনুবাদ করতে এজেন্টকে শেখায়।

**intlayer-vanilla**

- বান্ডলার থাকুক বা না থাকুক, এজেন্ট `vanilla-intlayer` দিয়ে সাধারণ JavaScript / TypeScript পেজ বিভিন্ন ভাষায় তৈরি করতে পারে।

**intlayer-remix**

- এজেন্টকে Remix 3 রাউটার মিডলওয়্যার এবং প্রতিটি রিকোয়েস্টে আলাদাভাবে কাজ করা `useIntlayer` / `useLocale` হুক ব্যবহার করতে শেখায়।

**intlayer-backend**

- একই মিডলওয়্যার ও `t` / `getIntlayer` প্যাটার্ন দিয়ে Express, Fastify, Hono, NestJS, AdonisJS ও Elysia-তে সার্ভারের রেসপন্স অনুবাদ করতে শেখায়।

**intlayer-dev-tools**

- এজেন্টকে আপনার কোডের জন্য Intlayer টুল সেট আপ করতে দেয়। এর মধ্যে রয়েছে হার্ডকোড করা স্ট্রিংয়ের জন্য ESLint নিয়ম, ল্যাঙ্গুয়েজ সার্ভার, VS Code ও Chrome এক্সটেনশন, MCP সার্ভার এবং CI/CD-তে অনুবাদ যাচাই।

**intlayer-markdown**

- `md()`, `.content.md` ফাইল বা বাইরের ফাইল দিয়ে Markdown কনটেন্ট ঘোষণা করতে এবং MDX কম্পোনেন্ট, গ্লোবাল `MarkdownProvider`, Suspense ও সার্ভার-সাইড পার্সিং দিয়ে তা রেন্ডার করতে শেখায়।

**intlayer-compat**

- i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n বা Lingui থেকে মাইগ্রেশনে এজেন্টকে সহায়তা করে। কম্প্যাট অ্যাডাপ্টার মূল API অক্ষুণ্ণ রাখায় অনুবাদের কলগুলো আবার লিখতে হয় না।

**intlayer-database**

- এজেন্টকে Zod দিয়ে বহুভাষিক টেবিল ঘোষণা করতে, `@intlayer/db` দিয়ে ডেটা পড়তে ও লিখতে, Auto Fill দিয়ে অনুবাদ করাতে এবং ব্যবহারকারীদের ব্রাউজার থেকে নিজেদের রেকর্ড সম্পাদনার সুযোগ দিতে শেখায়।

**intlayer-analytics**

- এজেন্টকে `@intlayer/analytics` দিয়ে পেজ ভিউ ও দেখানো কনটেন্ট মাপতে, `useExperiment` ও `useConversion` দিয়ে কনটেন্ট ভ্যারিয়েন্টে A/B টেস্ট চালাতে এবং প্রতিটি ভ্যারিয়েন্টের ফলাফল পড়তে শেখায়।
