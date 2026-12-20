---
createdAt: 2025-12-30
updatedAt: 2026-12-20
priority: 5
title: "intlayer init: আপনার প্রজেক্টে Intlayer সেট আপ করুন"
description: "বিদ্যমান প্রজেক্টে Intlayer যোগ করতে intlayer init চালান: এটি আপনার ফ্রেমওয়ার্ক বা বর্তমান i18n লাইব্রেরি শনাক্ত করে, প্যাকেজ ইনস্টল করে, কনফিগারেশন লেখে এবং আপনার বান্ডলার যুক্ত করে।"
keywords:
  - শুরু করা
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 9.12.1
    date: 2026-12-18
    changes: "init editor যোগ করা হয়েছে"
  - version: 9.12.1
    date: 2026-12-14
    changes: "init database যোগ করা হয়েছে"
  - version: 9.12.1
    date: 2026-12-13
    changes: "init analytics যোগ করা হয়েছে"
  - version: 9.11.0
    date: 2026-12-09
    changes: "ফ্রেমওয়ার্ক সেটআপ, i18n লাইব্রেরি শনাক্তকরণ, ইন্টারঅ্যাক্টিভ প্রশ্ন এবং init repository নথিভুক্ত করা হয়েছে"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init এখন lint / Prettier প্লাগইনও রেজিস্টার করে; init ai যোগ করা হয়েছে; TanStack রুটে .content ফাইল উপেক্ষা করা হয়"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init এখন শুধু প্যাকেজ ইনস্টল করে ও ফ্রেমওয়ার্ক সেট আপ করে; প্রতিটি ধাপের জন্য আলাদা সাব-কমান্ড; টার্মিনাল ছাড়া --interactive ব্যর্থ হয়"
  - version: 8.6.4
    date: 2026-03-31
    changes: "--no-gitignore বিকল্প যোগ করা হয়েছে"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init কমান্ড যোগ করা হয়েছে"
author: aymericzip
---

# Intlayer শুরু করুন

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` একটি বিদ্যমান প্রজেক্টে Intlayer যোগ করে। এটি আপনার ফ্রেমওয়ার্ক, প্যাকেজ ম্যানেজার এবং আপনি যে i18n লাইব্রেরি আগে থেকেই ব্যবহার করছেন তা শনাক্ত করে, তারপর প্যাকেজ ইনস্টল করে এবং আপনার জন্য সেটআপ লিখে দেয়। এরপর কনটেন্ট ডিক্লেয়ার করতে আপনার ফ্রেমওয়ার্কের গাইড অনুসরণ করুন।

বাকি সবকিছু (AI অনুবাদ, CI workflows, এজেন্ট skills, MCP সার্ভার, এডিটর টুল, Studio, ভিজ্যুয়াল এডিটর, অ্যানালিটিক্স, ডেটাবেস, ইনফ্রাস্ট্রাকচার) ঐচ্ছিক: এটি [`--interactive` চেকলিস্ট](#ইন্টারঅ্যাকটিভ-সেটআপ) থেকে বেছে নিন, অথবা এর [আলাদা সাবকমান্ড](#এক-এক-ধাপে-সেটআপ) চালান।

## সূচিপত্র

<TOC/>

## এটি কী করে

প্রজেক্ট রুট থেকে চালালে, `intlayer init`:

1. আপনার stack-এর জন্য **প্যাকেজ ইনস্টল করে** (যেমন `intlayer`, `react-intlayer`, `vite-intlayer`) এবং পুরনো Intlayer প্যাকেজ আপডেট করে।
2. **কনফিগারেশন ফাইল তৈরি করে**: `intlayer.config.ts`, অথবা JavaScript প্রজেক্টে `intlayer.config.mjs`। বিদ্যমান কনফিগারেশন ফাইল কখনো ওভাররাইট হয় না।
3. **TypeScript কনফিগার করে**: প্রতিটি `tsconfig.json`-এ Intlayer টাইপ (`.intlayer/**/*.ts`) যোগ করে।
4. **`.gitignore` আপডেট করে**: জেনারেট হওয়া `.intlayer` ফোল্ডার যোগ করে (`--no-gitignore` দিয়ে বাদ দিন)।
5. **আপনার ফ্রেমওয়ার্ক যুক্ত করে**, [নিচের টেবিল](#ফ্রেমওয়ার্ক-সেটআপ) দেখুন।
6. **lint ও ফরম্যাটিং প্লাগইন রেজিস্টার করে**: প্রজেক্ট যদি ESLint বা oxlint দিয়ে lint করে, অথবা Prettier দিয়ে ফরম্যাট করে, তাহলে এটি `eslint-plugin-intlayer` / `prettier-plugin-intlayer` ইনস্টল করে আপনার কনফিগারেশনে যোগ করে। যে কনফিগারেশন নিরাপদে বদলানো যায় না, তার জন্য পেস্ট করার snippet দেখায়।

জেনারেট হওয়া কনফিগারেশন শুধু ইংরেজি ডিক্লেয়ার করে। আপনার locales `internationalization.locales`-এ যোগ করুন, [কনফিগারেশন রেফারেন্স](https://github.com/aymericzip/intlayer/blob/main/docs/docs/bn/configuration.md) দেখুন।

### ফ্রেমওয়ার্ক সেটআপ

| ফ্রেমওয়ার্ক                                                                      | `init` কী বদলায়                                                                                                                                                                                  |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                            | `next.config.ts`-কে `withIntlayer()` দিয়ে wrap করে, `proxy.ts` তৈরি করে (Next.js 16-এর আগে `middleware.ts`), আপনার পেজগুলো `app/[locale]`-এ সরায় এবং রুট layout-কে `IntlayerProvider` দিয়ে wrap করে |
| Next.js Pages Router                                                          | `next.config.ts`-কে `withIntlayer()` দিয়ে wrap করে                                                                                                                                              |
| TanStack Start (React)                                                        | `vite.config.ts`-এ `intlayer()` যোগ করে, `routes/`-এর `.content` ফাইল উপেক্ষা করে, আপনার routes `{-$locale}`-এ সরায় এবং রুট ডকুমেন্টকে `IntlayerProvider` দিয়ে wrap করে                                 |
| Vite অ্যাপ (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | `vite.config.ts`-এ `intlayer()` প্লাগইন যোগ করে, এবং TanStack Router থাকলে `routes/`-এর `.content` ফাইল উপেক্ষা করে                                                                                   |
| Nuxt                                                                          | `nuxt.config.ts`-এ `nuxt-intlayer` মডিউল যোগ করে                                                                                                                                                |
| Astro                                                                         | `astro.config.mjs`-এ `intlayer()` ইন্টিগ্রেশন যোগ করে                                                                                                                                             |
| React Native / Expo                                                           | `metro.config.js`-এ Intlayer Metro প্লাগইন যোগ করে, অথবা ফাইলটি তৈরি করে                                                                                                                            |
| Express, Fastify, Hono, Elysia, NestJS                                        | আপনার সার্ভারের entry ফাইলে Intlayer middleware রেজিস্টার করে                                                                                                                                          |

- পেজ ও routes তখনই locale সেগমেন্টের নিচে সরানো হয় যখন locale URL-এর অংশ হয় (`prefix-no-default` বা `prefix-all` [routing](#অপশন))।
- যে কোড নিরাপদে রূপান্তর করা যায় না তা অপরিবর্তিত থাকে: কমান্ড দেখায় হাতে কী যোগ করতে হবে।
- `--no-framework-setup` প্রজেক্টের ফাইলে হাত না দিয়ে শুধু প্যাকেজ ইনস্টল করে।

### অন্য i18n লাইব্রেরি থেকে মাইগ্রেশন

প্রজেক্ট যদি আগে থেকেই কোনো i18n লাইব্রেরি ব্যবহার করে (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), তাহলে `init` তার পেছনে Intlayer যুক্ত করে:

- মানানসই `@intlayer/*` compat adapter এবং `syncJSON` (বা `syncPO`) প্লাগইন ইনস্টল করে
- মূল লাইব্রেরিটি `devDependencies`-এ সরিয়ে দেয়, কারণ bundle-এ তার জায়গা নেয় adapter
- পাওয়া locales এবং আপনার মেসেজ ফাইলের দিকে নির্দেশ করা sync প্লাগইন দিয়ে `intlayer.config.ts` তৈরি করে
- adapter প্লাগইন `vite.config.ts`, `next.config.ts` বা `nuxt.config.ts`-এ যোগ করে
- আপনার routes, providers ও layouts অপরিবর্তিত রাখে

আপনার অনুবাদ কলগুলো আগের মতোই কাজ করে। প্রতিটি লাইব্রেরির জন্য [মাইগ্রেশন গাইড](https://github.com/aymericzip/intlayer/blob/main/docs/docs/bn/migration.md) দেখুন।

## ইন্টারঅ্যাকটিভ সেটআপ

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) দিয়ে আপনি বেছে নিতে পারেন কী সেট আপ করবেন:

1. **সেটআপ ধাপগুলোর একটি চেকলিস্ট**, Chrome এক্সটেনশন, ভিজ্যুয়াল এডিটর, অ্যানালিটিক্স, ডেটাবেস ও ইনফ্রাস্ট্রাকচার ছাড়া সব আগে থেকে নির্বাচিত (lint ও Prettier শুধু তখনই, যদি প্রজেক্ট সেগুলো আগে থেকেই ব্যবহার করে):
   - **Codebase**: প্যাকেজ, প্রজেক্ট সেটআপ, AI অনুবাদ, GitHub Actions workflows
   - **DevTools**: VS Code এক্সটেনশন, lint রুল, Prettier প্লাগইন, Chrome এক্সটেনশন
   - **কোডিং অ্যাসিস্ট্যান্ট**: AI skills, MCP সার্ভার, এডিটর LSP
   - **Studio**: Studio লগইন, লোকাল ভিজ্যুয়াল এডিটর, অ্যানালিটিক্স, ডেটাবেস, git রিপোজিটরি, ইনফ্রাস্ট্রাকচার (ডেস্কটপ অ্যাপ বা self-hosting)
2. ওয়েব অ্যাপের **locale routing**, `--routing`-এর মতো।
3. **আপনি কীভাবে কনটেন্ট ডিক্লেয়ার করেন**, `--content`-এর মতো: লেআউট, তার ফরম্যাট এবং JSON ক্যাটালগের জন্য মেসেজ সিনট্যাক্স।

বিদ্যমান কোনো i18n লাইব্রেরি শনাক্ত হলে routing ও কনটেন্টের প্রশ্নগুলো বাদ দেওয়া হয়, কারণ সেটি নিজের routing ও ক্যাটালগ রাখে।

`--interactive`-এর জন্য টার্মিনাল লাগে। টার্মিনাল ছাড়া (AI এজেন্ট, CI job) কমান্ডটি ব্যর্থ হয় এবং এর বদলে চালানোর জন্য [সাবকমান্ডগুলো](#এক-এক-ধাপে-সেটআপ) দেখায়।

## অপশন

- `--project-root [projectRoot]`: প্রজেক্ট রুট। ডিফল্টভাবে, ওয়ার্কিং ডিরেক্টরি থেকে শুরু করে `package.json` থাকা সবচেয়ে কাছের ফোল্ডার।
- `-i, --interactive`: চেকলিস্ট থেকে সেটআপ ধাপ বেছে নিন, [ইন্টারঅ্যাকটিভ সেটআপ](#ইন্টারঅ্যাকটিভ-সেটআপ) দেখুন।
- `--routing <routing>`: আপনার URL-এ locale কীভাবে দেখা যায়:
  - `prefix-no-default` (ডিফল্ট): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, locale আসে cookie বা header থেকে
  - `search-params`: `/about?locale=fr`
  - `none`: কোনো proxy বা locale সেগমেন্ট নেই, locale আপনি নিজে সামলান
- `--content <layout>`: আপনি কীভাবে কনটেন্ট ডিক্লেয়ার করেন:
  - `multilingual`: কম্পোনেন্টের পাশে `{fileName}.content.{ts,json}`, সব locale এক ফাইলে (`compiler.output` সেট করে)
  - `per-locale`: কম্পোনেন্টের পাশে `{fileName}.{locale}.content.{ts,json}` (`compiler.output` ও `dictionary.locale` সেট করে)
  - `centralized`: প্রতি locale-এর জন্য একটি `/locales/{locale}.{json,po}` ক্যাটালগ (`syncJSON` / `syncPO` প্লাগইন যোগ করে)
  - `namespaces`: `/locales/{locale}/{namespace}.{json,po}` ক্যাটালগ (`syncJSON` / `syncPO` প্লাগইন যোগ করে)
- `--content-format <format>`: `--content`-এর সাথে। `multilingual` / `per-locale`-এর জন্য `ts` বা `json`, `centralized` / `namespaces`-এর জন্য `json` বা `po`। ডিফল্ট প্রথমটি।
- `--message-format <format>`: JSON-এ `--content centralized` বা `namespaces`-এর সাথে। ক্যাটালগের মেসেজ সিনট্যাক্স: `icu` (ডিফল্ট), `i18next`, `vue-i18n` বা `intlayer`।
- `--no-gitignore`: `.intlayer` `.gitignore`-এ যোগ করবেন না।
- `--no-framework-setup`: শুধু প্যাকেজ ইনস্টল করুন।
- `--no-eslint`: Intlayer lint রুল চালু করবেন না।
- `--no-prettier`: Intlayer Prettier প্লাগইন যোগ করবেন না।
- `--no-github-actions`: `--interactive`-এর সাথে, নির্বাচিত থাকলেও GitHub Actions workflows কখনো তৈরি করবেন না।

## এক এক ধাপে সেটআপ

`--interactive` চেকলিস্টের প্রতিটি ধাপের নিজস্ব সাবকমান্ড আছে। মানগুলো flags হিসেবে দিলে এগুলো কোনো প্রশ্ন করে না, তাই আপনি এগুলো AI এজেন্ট বা CI job থেকে চালাতে পারেন।

| কমান্ড                                                                           | কী সেট আপ করে                                                                                       |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | অনুপস্থিত Intlayer প্যাকেজ ইনস্টল করে এবং পুরনোগুলো আপডেট করে                                              |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | কনফিগারেশন ফাইল, TypeScript, `.gitignore` এবং [ফ্রেমওয়ার্ক সেটআপ](#ফ্রেমওয়ার্ক-সেটআপ)                       |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | AI প্রোভাইডারের SDK ইনস্টল করে, তার মডেলগুলো দেখায় এবং API key `.env`-এ সংরক্ষণ করে                         |
| `intlayer init github-actions`                                                 | `fill` ও `test` GitHub Actions workflows                                                            |
| `intlayer init vscode-extension`                                               | `.vscode/extensions.json`-এ Intlayer এক্সটেনশন সুপারিশ করে                                             |
| `intlayer init lsp`                                                            | `.vscode/settings.json`-এ Intlayer language server                                                  |
| `intlayer init eslint`                                                         | Intlayer lint রুল (ESLint / oxlint), যদি প্রজেক্ট আগে থেকেই lint করে                                   |
| `intlayer init prettier`                                                       | Intlayer Prettier প্লাগইন, যদি প্রজেক্ট আগে থেকেই Prettier দিয়ে ফরম্যাট করে                               |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | AI এজেন্ট skills হিসেবে Intlayer ডকুমেন্টেশন                                                           |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Intlayer MCP সার্ভার                                                                                   |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Intlayer ব্রাউজার এক্সটেনশনের স্টোর পেজ খোলে                                                             |
| `intlayer init cms`                                                            | আপনার ব্রাউজারের মাধ্যমে Intlayer Studio-এ লগইন করে এবং ক্রেডেনশিয়াল `.env`-এ সংরক্ষণ করে                    |
| `intlayer init editor`                                                         | `intlayer-editor` dev dependency হিসেবে ইনস্টল করে এবং কনফিগারেশনে এডিটর চালু করে                       |
| `intlayer init analytics`                                                      | `@intlayer/analytics` ইনস্টল করে, যাতে কোন কনটেন্ট দেখানো হচ্ছে তা ট্র্যাক করা যায় এবং তার উপর A/B টেস্ট চালানো যায় |
| `intlayer init database`                                                       | বহুভাষিক টেবিলে অ্যাপের ডেটা রাখতে `@intlayer/db` ও `zod` ইনস্টল করে                                       |
| `intlayer init repository`                                                     | আপনার ব্রাউজারের মাধ্যমে আপনার git রিপোজিটরিকে Studio প্রজেক্টের সাথে যুক্ত করে এবং তার build সেটিংস ঠিক করে     |
| `intlayer init infra --mode <desktop/docker/compose>`                          | ডেস্কটপ অ্যাপ বা self-hosted stack                                                                      |

### AI এজেন্ট বা CI job থেকে

AI এজেন্টের shell-এ টার্মিনাল থাকে না, তাই এটি প্রশ্নের উত্তর দিতে পারে না। ডিফল্ট কমান্ড চালান, তারপর প্রয়োজনীয় সাবকমান্ডগুলো:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

টার্মিনাল ছাড়া:

- `--skills` সেট না থাকলে `init skills` আপনার stack-এর সাথে মানানসই skills ইনস্টল করে (যেমন `--skills Usage Content React`)।
- `--platform` সেট না থাকলে `init skills` ও `init mcp` শনাক্ত হওয়া AI প্ল্যাটফর্ম (Claude Code, Cursor, VS Code, Windsurf, …) ব্যবহার করে, এবং কোনোটি শনাক্ত না হলে প্ল্যাটফর্মের তালিকাসহ ব্যর্থ হয়।
- `--transport` সেট না থাকলে `init mcp` `stdio` transport ব্যবহার করে।
- `init infra`-এর জন্য `--mode` লাগে, এবং `--browser` সেট না থাকলে `init extension` শুধু স্টোরের লিংক দেখায়।

MCP সার্ভার সবসময় প্রজেক্টের ভেতরে কনফিগার হয় (Claude Code-এর জন্য `.mcp.json`-এ)।

## উদাহরণ

```bash
# প্রতিটি URL-এর আগে locale যোগ করুন
npx intlayer init --routing prefix-all

# প্রতি কম্পোনেন্টে একটি .content.ts ফাইল, সব locale সহ
npx intlayer init --content multilingual --content-format ts

# i18next সিনট্যাক্সে লেখা কেন্দ্রীয় JSON ক্যাটালগ
npx intlayer init --content centralized --message-format i18next

# monorepo-র একটি প্যাকেজ
npx intlayer init --project-root ./apps/web

# .gitignore যেমন আছে তেমন রাখুন
npx intlayer init --no-gitignore
```

### ইনফ্রাস্ট্রাকচার সেট আপ করুন (ডেস্কটপ অ্যাপ বা self-hosting)

```bash
npx intlayer init infra
```

হোস্ট করা ইনস্টলার (`https://intlayer.org/install.sh`, অথবা Windows-এ `install.ps1`) ডাউনলোড করে চালায়, যা জানতে চায় আপনি Intlayer কীভাবে চালাতে চান:

- **ডেস্কটপ অ্যাপ**: আপনার মেশিনে নেটিভ ড্যাশবোর্ড ইনস্টল করে, যা Intlayer Cloud-এর সাথে যুক্ত।
- **অল-ইন-ওয়ান Docker**: ড্যাশবোর্ড + API + MongoDB + Redis + MinIO একটি কন্টেইনারে।
- **Docker Compose**: প্রতিটি সার্ভিসের জন্য একটি কন্টেইনার, স্কেলযোগ্য self-hosting-এর জন্য।

`--mode` দিয়ে মেনু এড়িয়ে যান:

```bash
npx intlayer init infra --mode compose
```

ইনস্টলারের সেটিংসের জন্য [`init infra` রেফারেন্স](https://github.com/aymericzip/intlayer/blob/main/docs/docs/bn/cli/infra.md) দেখুন, এবং প্রতিটি মোড কী সেট আপ করে তা জানতে [self-hosting গাইড](https://github.com/aymericzip/intlayer/blob/main/docs/docs/bn/self_hosting.md)।

## আউটপুটের উদাহরণ

একটি Vite + React প্রজেক্টে:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## নোট

- কমান্ডটি idempotent: আপনি নিরাপদে আবার চালাতে পারেন, যা আগে থেকে সেট আপ করা আছে তা বাদ দেয়।
- বিদ্যমান কনফিগারেশন ফাইল কখনো ওভাররাইট হয় না।
- `include` array ছাড়া `tsconfig.json` ফাইল (references সহ solution-ধরনের কনফিগারেশন) বাদ দেওয়া হয়।
- প্রজেক্ট রুটে `package.json` না পেলে কমান্ডটি এরর দিয়ে বন্ধ হয়।
