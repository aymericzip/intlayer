---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: projenize Intlayer kurun"
description: "Mevcut bir projeye Intlayer eklemek için intlayer init çalıştırın: framework'ünüzü veya mevcut i18n kütüphanenizi algılar, paketleri yükler, yapılandırmayı yazar ve bundler'ınızı bağlar."
keywords:
  - Başlatma
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci, GitLab CI, Bitbucket Pipelines ve Codeberg pipeline'larını oluşturur"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`compiler.output` ve sync eklentileri yerine içerik kuralları yazma"
  - version: 9.12.1
    date: 2026-12-18
    changes: "init editor eklendi. init database eklendi. init analytics eklendi"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Framework kurulumu, i18n kütüphanesi algılama, interaktif sorular ve init repository belgelendi"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init artık lint / Prettier eklentilerini de kaydeder; init ai eklendi; TanStack rotalarındaki .content dosyaları yok sayılır"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init yalnızca paketleri kurar ve framework'ü ayarlar; her adım için ayrı bir alt komut; --interactive terminal olmadan başarısız olur"
  - version: 9.5.6
    date: 2026-09-21
    changes: "init infra alt komutunu ekle"
  - version: 8.6.4
    date: 2026-03-31
    changes: "--no-gitignore seçeneği eklendi"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init komutu eklendi"
author: aymericzip
---

# Intlayer'ı başlatın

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

`intlayer init`, mevcut bir projeye Intlayer ekler. Framework'ünüzü, paket yöneticinizi ve hâlihazırda kullandığınız i18n kütüphanesini algılar, ardından paketleri yükler ve kurulumu sizin için yazar. Bittiğinde, içeriğinizi tanımlamak için framework'ünüzün rehberini izleyin.

Geri kalan her şey (AI ile çeviri, CI workflow'ları, agent skill'leri, MCP sunucusu, editör araçları, Studio, görsel düzenleyici, analitik, veritabanı, altyapı) isteğe bağlıdır: [`--interactive` kontrol listesinden](#interaktif-mod) seçin veya [ilgili alt komutu](#adım-adım-kurulum) çalıştırın.

## İçindekiler

<TOC/>

## Ne yapar

Proje kök dizininden çalıştırıldığında `intlayer init`:

1. Stack'iniz için **paketleri yükler** (ör. `intlayer`, `react-intlayer`, `vite-intlayer`) ve eski Intlayer paketlerini günceller.
2. **Yapılandırma dosyasını oluşturur**: `intlayer.config.ts` veya JavaScript projesinde `intlayer.config.mjs`. Mevcut bir yapılandırma dosyası asla üzerine yazılmaz.
3. **TypeScript'i yapılandırır**: Intlayer tiplerini (`.intlayer/**/*.ts`) her `tsconfig.json` dosyasına ekler.
4. **`.gitignore` dosyasını günceller**: oluşturulan `.intlayer` klasörünü mevcut dosyaya ekler (`--no-gitignore` ile atlayın).
5. **Framework'ünüzü bağlar**, [aşağıdaki tabloya](#framework-kurulumu) bakın.
6. **Lint ve format plugin'lerini kaydeder**: proje ESLint (9+) veya oxlint ile lint yapıyorsa ya da Prettier ile biçimlendiriyorsa `eslint-plugin-intlayer` / `prettier-plugin-intlayer` paketlerini yükler ve yapılandırmanıza ekler. Güvenle düzenleyemediği bir yapılandırma için yapıştırılacak snippet'i gösterir.

Oluşturulan yapılandırma yalnızca İngilizceyi veya bulduğu JSON mesaj dosyalarının locale'lerini tanımlar. Kendi locale'lerinizi `internationalization.locales` alanına ekleyin ([yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)).

### Framework kurulumu

| Framework                                                                              | `init` neyi değiştirir                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                     | `next.config.ts` dosyasını `withIntlayer()` ile sarar, `proxy.ts` oluşturur (Next.js 16 öncesinde `middleware.ts`), sayfalarınızı `app/[locale]` altına taşır ve kök layout'u `IntlayerProvider` ile sarar |
| Next.js Pages Router                                                                   | `next.config.ts` dosyasını `withIntlayer()` ile sarar                                                                                                                                                      |
| TanStack Start (React)                                                                 | `vite.config.ts` dosyasına `intlayer()` ekler, `routes/` içindeki `.content` dosyalarını yok sayar, route'larınızı `{-$locale}` altına taşır ve kök dokümanı `IntlayerProvider` ile sarar                  |
| Vite uygulamaları (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | `vite.config.ts` dosyasına `intlayer()` plugin'ini ekler ve TanStack Router ile `routes/` içindeki `.content` dosyalarını yok sayar                                                                        |
| Nuxt                                                                                   | `nuxt.config.ts` dosyasına `nuxt-intlayer` modülünü ekler                                                                                                                                                  |
| Astro                                                                                  | `astro.config.mjs` dosyasına `intlayer()` entegrasyonunu ekler                                                                                                                                             |
| React Native / Expo                                                                    | `metro.config.js` dosyasına Intlayer Metro plugin'ini ekler veya dosyayı oluşturur                                                                                                                         |
| Express, Fastify, Hono, Elysia, NestJS (Express üzerinde)                              | Intlayer middleware'ini sunucunuzun giriş dosyasına kaydeder                                                                                                                                               |

- Sayfalar ve route'lar, yalnızca locale URL'nin parçasıysa bir locale segmentinin altına taşınır (`prefix-no-default` veya `prefix-all` [routing](#secenekler)).
- Güvenle dönüştürülemeyen kod olduğu gibi bırakılır: komut bunun yerine elle eklenmesi gerekeni gösterir.
- `--no-framework-setup` proje kurulumunu atlar: yapılandırma dosyası, `tsconfig.json`, `.gitignore` ve framework dosyaları.

### Başka bir i18n kütüphanesinden geçiş

Proje zaten bir i18n kütüphanesi kullanıyorsa (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` bunun yerine Intlayer'ı onun arkasına bağlar:

- eşleşen `@intlayer/*` uyumluluk adaptörünü kurar
- orijinal kütüphaneyi `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
- bulunan locale'ler ve mesaj dosyalarınızı gösteren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile `intlayer.config.ts` oluşturur, örneğin `{ format: 'next-intl' }`
- adaptör plugin'ini `vite.config.ts`, `astro.config.mjs`, `next.config.ts` veya `nuxt.config.ts` dosyasına ekler
- route'larınıza, provider'larınıza ve layout'larınıza dokunmaz

Çeviri çağrılarınız olduğu gibi çalışmaya devam eder. Her kütüphane için [geçiş rehberine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration.md) bakın.

## Interaktif mod

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) neyin kurulacağını seçmenizi sağlar:

1. **Kurulum adımlarının kontrol listesi**, GitHub App, Chrome eklentisi, görsel düzenleyici, analitik, veritabanı ve altyapı dışında hepsi önceden seçili (lint ve Prettier yalnızca proje bunları zaten kullanıyorsa):
   - **Codebase**: paketler, proje kurulumu, AI ile çeviri, CI pipeline'ları, GitHub App
   - **DevTools**: VS Code eklentisi, lint kuralları, Prettier plugin'i, Chrome eklentisi
   - **Kodlama asistanı**: AI skill'leri, MCP sunucusu, editör LSP'si
   - **Studio**: Studio girişi, yerel görsel düzenleyici, analitik, veritabanı, git deposu, altyapı (masaüstü uygulaması veya self-hosting)
2. Web uygulamalarının **locale routing'i**, `--routing` ile olduğu gibi.
3. **İçeriğinizi nasıl tanımladığınız**, `--content` ile olduğu gibi: düzen, biçimi ve JSON kataloglar için mesaj sözdizimi.

Mevcut bir i18n kütüphanesi algılandığında routing ve içerik soruları atlanır, çünkü kütüphane kendi routing'ini ve kataloglarını korur.

`--interactive` bir terminal gerektirir. Terminal yoksa (AI agent, CI job) komut başarısız olur ve yerine çalıştırılacak [alt komutları](#adım-adım-kurulum) listeler.

## Seçenekler

- `--project-root [projectRoot]`: proje kök dizini. Varsayılan olarak çalışma dizininden başlayarak `package.json` içeren en yakın klasör.
- `-i, --interactive`: kurulum adımlarını bir kontrol listesinden seçin, [Interaktif mod](#interaktif-mod) bölümüne bakın.
- `--routing <routing>`: locale'in URL'lerinizde nasıl görüneceği:
  - `prefix-no-default` (varsayılan): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, locale bir cookie'den veya header'dan gelir
  - `search-params`: `/about?locale=fr`
  - `none`: proxy ve locale segmenti yok, locale'i kendiniz yönetirsiniz
- `--content <layout>`: içeriğinizi nasıl tanımladığınız:
  - `multilingual`: bileşenin yanında `{fileName}.content.{ts,json}`, tüm locale'ler tek dosyada (`ts` için varsayılan, `json` için bir içerik kuralı)
  - `per-locale`: bileşenin yanında `{fileName}.{locale}.content.{ts,json}` (bir içerik kuralı ekler)
  - `centralized`: locale başına bir `/locales/{locale}.{json,po}` dosyası (bir içerik kuralı ekler)
  - `namespaces`: `/locales/{locale}/{namespace}.{json,po}` dosyaları (bir içerik kuralı ekler)
- `--content-format <format>`: `--content` ile. `multilingual` / `per-locale` için `ts` veya `json`, `centralized` / `namespaces` için `json` veya `po`. Varsayılan ilkidir.
- `--message-format <format>`: JSON'da `--content centralized` veya `namespaces` ile. Dosyaların mesaj sözdizimi, kuralın `format` alanına yazılır: `icu` (varsayılan), `i18next`, `vue-i18n` veya `intlayer`.
- `--no-gitignore`: `.intlayer` klasörünü `.gitignore` dosyasına eklemez.
- `--no-framework-setup`: proje kurulumunu atlar.
- `--no-eslint`: Intlayer lint kurallarını etkinleştirmez.
- `--no-prettier`: Intlayer Prettier plugin'ini eklemez.
- `--no-github-actions`: `--interactive` ile, seçilmiş olsalar bile CI pipeline'larını asla oluşturmaz.

## Adım adım kurulum

`--interactive` kontrol listesindeki her adımın kendi alt komutu vardır. Değerleri flag olarak verildiğinde hiçbir şey sormazlar, bu yüzden bir AI agent'tan veya CI job'dan güvenle çalıştırılabilirler (`studio` ve `repository` yine de tarayıcınızı bekler).

| Komut                                                                          | Neyi kurar                                                                                                                                                                                      |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Eksik Intlayer paketlerini yükler ve eski olanları günceller                                                                                                                                    |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Yapılandırma dosyası, TypeScript, `.gitignore` ve [framework kurulumu](#framework-kurulumu)                                                                                                     |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | AI sağlayıcısının SDK'sını yükler, modellerini listeler ve API anahtarını `.env` dosyasına kaydeder                                                                                             |
| `intlayer init ci [--provider <provider>]`                                     | `github`, `gitlab`, `bitbucket` veya `codeberg` için `fill` ve `test` pipeline'ları. Varsayılan, `origin` remote'unuzun host'udur                                                               |
| `intlayer init github-app`                                                     | Aynı pipeline'ları bir pull request ile ekleyen [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/github_app.md) kurulum sayfasını açar. Yalnızca GitHub depoları için |
| `intlayer init vscode-extension`                                               | Intlayer eklentisini `.vscode/extensions.json` dosyasında önerir                                                                                                                                |
| `intlayer init lsp`                                                            | `.vscode/settings.json` içinde Intlayer dil sunucusu                                                                                                                                            |
| `intlayer init eslint`                                                         | Proje zaten lint yapıyorsa Intlayer lint kuralları (ESLint / oxlint)                                                                                                                            |
| `intlayer init prettier`                                                       | Proje zaten Prettier ile biçimlendiriyorsa Intlayer Prettier plugin'i                                                                                                                           |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | AI agent skill'leri olarak Intlayer dokümantasyonu                                                                                                                                              |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Intlayer MCP sunucusu                                                                                                                                                                           |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Intlayer tarayıcı eklentisinin mağaza sayfasını açar                                                                                                                                            |
| `intlayer init studio`                                                         | Tarayıcınız üzerinden Intlayer Studio'e giriş yapar ve kimlik bilgilerini `.env` dosyasına kaydeder                                                                                             |
| `intlayer init editor`                                                         | `intlayer-editor` paketini geliştirme bağımlılığı olarak kurar ve yapılandırmada düzenleyiciyi etkinleştirir                                                                                    |
| `intlayer init analytics`                                                      | Hangi içeriğin gösterildiğini izlemek ve üzerinde A/B testleri yapmak için `@intlayer/analytics` paketini kurar                                                                                 |
| `intlayer init database`                                                       | Uygulama verilerini çok dilli tablolarda saklamak için `@intlayer/db` ve `zod` paketlerini kurar                                                                                                |
| `intlayer init repository`                                                     | Tarayıcınız üzerinden git deponuzu Studio projesine bağlar ve build ayarlarını yapar                                                                                                            |
| `intlayer init infra --mode <desktop/docker/compose>`                          | Masaüstü uygulaması veya self-hosted bir stack                                                                                                                                                  |

### Bir AI agent'tan veya CI job'dan

Bir AI agent'ın shell'inde terminal yoktur, bu yüzden prompt'lara yanıt veremez. Varsayılan komutu, ardından ihtiyacınız olan alt komutları kullanın:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Terminal olmadan:

- `init skills`, `--skills` ayarlanmadıkça stack'inize uyan skill'leri yükler (ör. `--skills Usage Content React`).
- `init skills` ve `init mcp`, `--platform` ayarlanmadıkça algılanan AI platformunu (Claude Code, Cursor, VS Code, Windsurf, …) kullanır ve hiçbiri algılanmazsa platform listesiyle başarısız olur.
- `init mcp`, `--transport` ayarlanmadıkça `stdio` transport'unu kullanır.
- `init infra` için `--mode` gerekir; `init extension` ise `--browser` ayarlanmadıkça yalnızca mağaza bağlantılarını gösterir.

MCP sunucusu her zaman proje içinde yapılandırılır (Claude Code için `.mcp.json` içinde).

## Örnekler

```bash
# Her URL'nin başına locale ekle
npx intlayer init --routing prefix-all

# Bileşen başına bir .content.ts dosyası, tüm locale'ler içinde
npx intlayer init --content multilingual --content-format ts

# i18next sözdizimiyle yazılmış merkezi JSON kataloglar
npx intlayer init --content centralized --message-format i18next

# Bir monorepo içindeki paket
npx intlayer init --project-root ./apps/web

# .gitignore dosyasını olduğu gibi bırak
npx intlayer init --no-gitignore
```

### Altyapıyı kurun (masaüstü uygulaması veya self-hosting)

```bash
npx intlayer init infra
```

Intlayer'ı nasıl çalıştırmak istediğinizi sorar, ardından barındırılan yükleyiciyi (`https://intlayer.org/install.sh` veya Windows'ta `install.ps1`) indirip çalıştırır:

- **Masaüstü uygulaması**: native dashboard'u makinenize, Intlayer Cloud'a bağlı olarak kurar.
- **Hepsi bir arada Docker**: dashboard + API + MongoDB + Redis + MinIO tek bir container'da.
- **Docker Compose**: servis başına bir container, ölçeklenebilir self-hosting için.

Menüyü `--mode` ile atlayın:

```bash
npx intlayer init infra --mode compose
```

Yükleyici ayarları için [`init infra` referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/infra.md), her modun neyi kurduğu için [self-hosting rehberine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) bakın.

## Örnek çıktı

Bir Vite + React projesinde:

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

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Mevcut bir Next.js, Vite veya Nuxt projesine i18n nasıl eklenir?">

Proje kök dizininde `npx intlayer init` komutunu çalıştırın. Framework'ü ve paket yöneticisini algılar, paketleri kurar, `intlayer.config.ts` oluşturur, `tsconfig.json` ve `.gitignore` dosyalarını günceller ve bundler'ı veya modülü bağlar. Ardından dillerinizi `internationalization.locales` alanına ekleyin ve içeriğinizi bildirin. Güvenle değiştiremediği koda dokunmaz ve sizin için talimat yazdırır.

</Question>

<Question title="intlayer init komutunu iki kez çalıştırmak güvenli mi?">

Evet. Komut idempotent'tir: ikinci run zaten kurulu olanları atlar ve mevcut bir yapılandırma dosyasının üzerine asla yazmaz. Eski Intlayer paketlerini ise yükseltir. Yapılandırma dosyalarınızda, `tsconfig.json`, `.gitignore` veya framework dosyalarında değişiklik olmadan yalnızca paket kurulumu istiyorsanız `--no-framework-setup` verin.

</Question>

<Question title="intlayer init --interactive CI'da veya bir AI agent'ında neden başarısız oluyor?">

`--interactive` kontrol listesi yanıtlarınızı okumak için bir terminale ihtiyaç duyar; CI job'larında ve agent shell'lerinde terminal yoktur. `npx intlayer init` komutunu bu flag olmadan çalıştırın, ardından istediğiniz adımları `intlayer init ci` veya `intlayer init mcp --platform Claude` gibi alt komutlarla ekleyin. Flag olarak verilen değerler asla sorulmaz.

</Question>

</FAQ>

## Notlar

- Komut idempotent'tir: güvenle yeniden çalıştırabilirsiniz, zaten kurulu olanı atlar.
- Mevcut bir yapılandırma dosyası asla üzerine yazılmaz.
- `include` dizisi olmayan `tsconfig.json` dosyaları (references içeren solution tarzı yapılandırmalar) atlanır.
- Proje kök dizininde `package.json` bulunamazsa komut hatayla sonlanır.
