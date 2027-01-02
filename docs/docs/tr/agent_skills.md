---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Yapay zeka kodlama ajanları için Intlayer Agent Skills"
description: "Yapay zeka kodlama ajanınıza Intlayer yetenekleri verin: içerik, metadata, sitemap ve server actions için kurulum rehberleri."
keywords:
  - Intlayer
  - Agent Skills
  - AI Ajanı
  - Uluslararasılaştırma
  - Dokümantasyon
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "İlk kayıt"
author: aymericzip
---

# Agent Skills

## Kurulum

### CLI Kullanarak

`intlayer init skills`, Agent Skills kurmanın en kolay yoludur. Ortamınızı tespit eder ve platformlarınızın ihtiyaç duyduğu yapılandırma dosyalarını yükler.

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

### Vercel Skill SDK Kullanarak

```bash
npx skills add aymericzip/intlayer-skills
```

### VS Code Uzantısını Kullanarak

1. Komut Paletini açın (Ctrl+Shift+P veya Cmd+Shift+P).
2. `Intlayer: Setup AI Agent Skills` yazın.
3. Kullandığınız platformu seçin (ör. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` vb.).
4. Yüklemek istediğiniz Agent Skills'i seçin (ör. `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Enter'a basın.

## Agent Skills Listesi

**intlayer-config**

- Ajana projenizin i18n ayarlarını öğretir; böylece yerel ayarları, yönlendirme kalıplarını ve fallback stratejilerini doğru yapılandırır.

**intlayer-cli**

- Ajanın çevirileri komut satırından kendi başına yönetmesini sağlar: eksik çevirileri denetleme, sözlükleri derleme ve içeriği senkronize etme.

**intlayer-angular**

- Ajana Angular en iyi uygulamalarına göre reaktif i18n kalıplarını ve sinyalleri uygulamayı öğretir.

**intlayer-astro**

- Sunucu tarafı çevirileri ve Astro'ya özgü yerelleştirilmiş yönlendirme kalıplarını kapsar.

**intlayer-content**

- Ajana çoğullaştırma, koşullar ve markdown gibi içerik düğümleriyle zengin, dinamik, yerelleştirilmiş sözlükler oluşturmayı öğretir.

**intlayer-next-js**

- Next.js Sunucu ve İstemci bileşenlerinde i18n'i, SEO optimizasyonu ve yerelleştirilmiş yönlendirmeyle kapsar.

**intlayer-react**

- React tabanlı her ortamda bildirimsel i18n bileşenlerini ve hook'larını kapsar.

**intlayer-preact**

- Ajana `useIntlayer` hook'u ile hafif, yerelleştirilmiş Preact bileşenleri yazmayı öğretir.

**intlayer-solid**

- Yüksek performanslı yerelleştirilmiş içerik için SolidJS'in ince taneli reaktivitesini kullanır.

**intlayer-svelte**

- Ajana Svelte ve SvelteKit uygulamalarında reaktif, tip güvenli yerelleştirilmiş içerik için Svelte store'larını ve deyimsel sözdizimini kullanmayı öğretir.

**intlayer-remote-content**

- Ajanın, Intlayer Studio üzerinden canlı senkronizasyon ve uzaktan çeviri dahil uzak içeriği entegre edip yönetmesini sağlar.

**intlayer-usage**

- Ajana i18n için en verimli proje yapısını ve içerik bildirimi iş akışlarını öğretir.

**intlayer-vue**

- Yerelleştirilmiş web uygulamaları için Composables ve Nuxt desteği dahil Vue kalıplarını kapsar.

**intlayer-compiler**

- Ajan çevrilebilir stringleri doğrudan kodunuza yazar: içerik, elle sözlük dosyası olmadan otomatik çıkarılır.

**intlayer-bundle-optimization**

- Ajana `build.purge` ile kullanılmayan sözlük alanlarını silerek, `build.minify` ile anahtarları kısaltarak ve `importMode` ile sözlüklerin yüklenme biçimini seçerek bundle boyutunu küçültmeyi öğretir.

**intlayer-dynamic-dictionaries**

- Ajana birden fazla içerik dosyasını tek bir sözlük anahtarı altında gruplamayı ve `useIntlayer` çağrısında `item` ile bir koleksiyon öğesi veya `variant` ile bir içerik varyantı seçmeyi öğretir.

**intlayer-lit**

- Ajana, Lit web bileşenlerini `useIntlayer` ve `useLocale` ReactiveController'ları ile çevirmeyi öğretir.

**intlayer-vanilla**

- Ajanın, düz JavaScript / TypeScript sayfalarını bundler ile veya bundler olmadan `vanilla-intlayer` ile yerelleştirmesini sağlar.

**intlayer-remix**

- Ajana Remix 3 router middleware'ini ve istek kapsamlı `useIntlayer` / `useLocale` hook'larını sağlar.

**intlayer-backend**

- Ajanı, ortak bir middleware + `t` / `getIntlayer` kalıbı aracılığıyla Express, Fastify, Hono, NestJS, AdonisJS ve Elysia'da sunucu yanıtlarını çevirmek için donatır.

**intlayer-dev-tools**

- Ajanın kodunuz etrafında Intlayer araçlarını kurmasını sağlar: sabit kodlanmış dizeler için ESLint kuralları, Language Server, VS Code ve Chrome eklentileri, MCP sunucusu ve CI/CD çeviri kontrolleri.

**intlayer-markdown**

- Ajana Markdown içeriği (`md()`, `.content.md` dosyaları, harici dosyalar) tanımlamayı ve bunu MDX bileşenleri, global bir `MarkdownProvider`, Suspense ve sunucu tarafı ayrıştırma ile render etmeyi öğretir.

**intlayer-compat**

- Ajanı, orijinal API'yi koruyan uyumluluk adaptörleriyle i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n veya Lingui'den geçiş sürecinde yönlendirir; böylece çeviri çağrılarının yeniden yazılması gerekmez.

**intlayer-database**

- Ajana Zod ile çok dilli tablolar tanımlamayı, `@intlayer/db` ile veri okuyup yazmayı, alanları Auto Fill ile çevirmeyi ve kullanıcıların kendi kayıtlarını tarayıcıdan düzenlemesine olanak tanımayı öğretir.

**intlayer-analytics**

- Ajana `@intlayer/analytics` ile sayfa görüntülemelerini ve gösterilen içeriği ölçmeyi, `useTracker` ile hedefleri izlemeyi ve A/B testi sonuçlarını varyant bazında okumayı öğretir.

**intlayer-feature-flags**

- Ajana `intlayer.config.ts` içinde feature flag'leri tipleriyle birlikte tanımlamayı, her framework'te `useFlag` veya `getFlag` ile değerlerini okumayı ve yeniden build almadan bu değerleri Live Content aracılığıyla Studio üzerinden değiştirmeyi öğretir.

**intlayer-ab-testing**

- Ajana içerik veya kod üzerinde A/B testi yapmayı öğretir: deneyi tanımlamak, her grup için bir varyant yazmak, ziyaretçileri hedeflemek, hedefleri ölçmek ve testi sonlandırmak.

**intlayer-live-content**

- Ajana `intlayer live` kurulumunu, dağıtımını ve hata ayıklamasını öğretir; böylece Studio'daki değişiklikler yeniden build almadan çalışan uygulamaya ulaşır.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Hangi AI kodlama agent'ları Intlayer Agent Skills kullanabilir?">

`intlayer init skills`; Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro ve diğerlerini destekler. Mümkün olduğunda platformunuzu algılar. Algılayamazsa adını kendiniz verin:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Intlayer skill'leri projemde nereye kurulur?">

Her skill, `SKILL.md` dosyası içeren bir klasördür ve agent'ınızın skills dizinine yerleştirilir: Claude Code için `.claude/skills`, Cursor için `.cursor/skills`, Windsurf için `.windsurf/skills`, GitHub Copilot için `.github/skills`. Ekibinizin agent'larının aynı talimatları izlemesini istiyorsanız bu dosyaları commit edin.

</Question>

<Question title="Intlayer'ı yükselttikten sonra Intlayer Agent Skills nasıl güncellenir?">

`npx intlayer upgrade` komutunu çalıştırın. Paket ve yapılandırma migration'ının yanı sıra, projenizde ve workspace'lerinde kurulu olan Intlayer skill'lerini de yeniler. İlk seferde seçmediğiniz skill'leri eklemek için `npx intlayer init skills` komutunu tekrar çalıştırabilirsiniz. [upgrade komutuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/upgrade.md) bakın.

</Question>

</FAQ>
