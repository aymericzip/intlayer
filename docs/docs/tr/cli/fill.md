---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: sözlükleri yapay zekayla çevirin"
description: "CLI'dan, yerelde veya CI'da eksik çevirileri tamamlayın, mevcut olanları denetleyin ve Intlayer sözlüklerini yapay zekayla çevirin."
keywords:
  - Doldurma
  - Denetleme
  - Çeviri
  - Sözlükler
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Sözlükleri doldurma / denetleme / çevirme

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill`, içerik bildirim dosyalarınızda eksik çevirileri, yapısal tutarsızlıkları ve tür uyuşmazlıklarını arar, ardından sözlüklerinizi tutarlı ve eksiksiz tutan güncellemeleri yazar.

<iframe title="i18n JSON dosyalarınız, yapay zeka ile denetlenip dolduruldu" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Ana Noktalar:

- Büyük JSON dosyalarını AI modelinin context window limitine uymak için parçalara böler.
- Çıktı formatı yanlışsa çeviriye yeniden dener.
- Çeviri doğruluğunu artırmak için uygulamaya ve dosyaya özgü context'i içerir.
- Derleyicinin çıkardığı içerik için kaynak bileşeni string'lerle birlikte gönderir, böylece her biri nerede gösterildiği bilinerek çevrilir (buton, başlık, placeholder…).
- `complete` modunda mevcut çevirilerin üzerine asla yazmaz.
- Dosyaları, parçaları ve locale'leri bir kuyruk sistemi kullanarak paralel olarak işler hız artışı için.

## Takma İsimler:

- `fill` için alias yoktur: `intlayer dictionary` (`dictionaries`, `dic`) yalnızca `build`, `watch`, `pull` ve `push` komutlarını gruplar.

## Çıktı örnekleri:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Argümanlar:

**Dosya listesi seçenekleri:**

- **`-f, --file [files...]`**: Denetlenecek belirli içerik bildirim dosyalarının listesi. Sağlanmazsa, yapılandırma dosyanızın ayarlarına göre bulunan tüm `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` dosyaları denetlenecektir.

  > Örnek: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Anahtarlara göre sözlükleri filtreler. Sağlanmazsa, tüm sözlükler denetlenecektir.

  > Örnek: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Anahtarlara göre sözlükleri filtreler (--keys için takma isim).

  > Örnek: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Anahtarlara göre sözlükleri filtre dışı bırakır. Sağlanmazsa, tüm sözlükler denetlenecektir.

  > Örnek: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Anahtarlara göre sözlükleri hariç tutar (--excluded-keys için takma isim).

  > Örnek: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Sözlükleri dosya yoluna göre filtreler. Yollar temel dizine göre birebir eşleştirilir: glob desenleri genişletilmez.

  > Örnek: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Girdi çıktı seçenekleri:**

- **`--source-locale [sourceLocale]`**: Çeviri yapılacak kaynak yerel ayar. Belirtilmezse, yapılandırmanızdaki varsayılan yerel ayar kullanılacaktır.

- **`--output-locales [outputLocales...]`**: Çeviri yapılacak hedef yerel ayarlar. Belirtilmezse, kaynak yerel ayar hariç yapılandırmanızdaki tüm yerel ayarlar kullanılacaktır.

- **`--mode [mode]`**: Çeviri modu: `complete`, `review`. Varsayılan `complete`'dır. `complete` tüm eksik içeriği doldurur, `review` eksik içeriği doldurur ve mevcut anahtarları gözden geçirir.

**Git seçenekleri:**

- **`--git-diff`**: Sadece temel (varsayılan `origin/main`) ile mevcut dal (varsayılan: `HEAD`) arasındaki değişiklikleri içeren sözlüklerde çalıştırır.
- **`--git-diff-base`**: Git diff için temel referansı belirtir (varsayılan `origin/main`).
- **`--git-diff-current`**: Git diff için mevcut referansı belirtir (varsayılan `HEAD`).
- **`--uncommitted`**: İşlenmemiş değişiklikleri dahil eder.
- **`--unpushed`**: Gönderilmemiş değişiklikleri dahil eder.
- **`--untracked`**: Takip edilmeyen dosyaları dahil eder.

  > Örnek: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Örnek: `npx intlayer fill --uncommitted --unpushed --untracked`

**AI seçenekleri:**

- **`--model [model]`**: Çeviri için kullanılacak AI modeli (varsayılan: `claude-haiku-5-5`). Yalnızca kendi API anahtarınızla veya `ollama` / `lmstudio` ile uygulanır.
- **`--provider [provider]`**: Çeviri için kullanılacak AI sağlayıcısı. Varsayılan olarak yapılandırmanızdaki `ai.provider`, yoksa `anthropic` kullanılır.
- **`--temperature [temperature]`**: AI modelinin temperature ayarı.
- **`--api-key [apiKey]`**: AI servisi için kendi API anahtarınızı sağlayın.
- **`--custom-prompt [prompt]`**: Çeviri talimatlarınız için özel bir prompt sağlayın.
- **`--application-context [applicationContext]`**: AI çevirisi için ek bağlam sağlayın.
- **`--data-serialization [dataSerialization]`**: Intlayer'ın AI özellikleri için kullanılacak veri serileştirme formatı. Seçenekler: `json` (standart, güvenilir), `toon` (daha az jeton, daha az tutarlı).

  > Örnek: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "Uygulamam bir kedi mağazasıdır"`

**Ortam değişkenleri seçenekleri:**

- **`-e, --env`**: Ortamı belirtin (örneğin, `development`, `production`).
- **`--env-file [envFile]`**: Değişkenleri yüklemek için özel bir ortam dosyası sağlayın.

  > Örnek: `npx intlayer fill --env-file .env.production.local`

  > Örnek: `npx intlayer fill --env production`

**Yapılandırma seçenekleri:**

- **`--base-dir`**: Proje için temel dizini belirtin.

  > Örnek: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Önbelleği devre dışı bırakın.

  > Örnek: `npx intlayer fill --no-cache`

- **`--ci`**: Komutu monorepo'nun her Intlayer projesinde çalıştırır (bir proje dizininden çalıştırıldığında yalnızca mevcut projede). Proje başına kimlik bilgileri, proje yolunu `{ "clientId", "clientSecret" }` ile eşleyen bir JSON nesnesi olan `INTLAYER_PROJECT_CREDENTIALS` aracılığıyla eklenebilir.

  > Örnek: `npx intlayer fill --ci`

**Hazırlık seçenekleri:**

- **`--build`**: Doldurmadan önce sözlüklerin oluşturulmasını zorlar, `--build false` bunu atlar. Bayrak verilmezse yapı önbelleği kullanılır.

- **`--skip-metadata`**: Sözlükler için eksik meta verilerin (açıklama, başlık, etiketler) doldurulmasını atlayın.

- **`--no-component-context`**: Derleyicinin çıkardığı sözlüklerin kaynak bileşenini AI'ya göndermeyin. Varsayılan olarak bileşen kodu (30.000 karaktere kısaltılmış) çeviri isteğine context olarak eklenir.

**Günlük seçenekleri:**

- **`--verbose`**: Hata ayıklama için ayrıntılı günlüklemeyi etkinleştirir. (CLI kullanıldığında varsayılan olarak true)

## Claude Code, Codex veya OpenCode ile çeviri

Bir kodlama agent'ında zaten oturum açtıysanız `intlayer fill` onunla çeviri yapabilir. API anahtarı gerekmez:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Varsayılan yapmak için provider'ı yapılandırmanızda ayarlayın:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Agent'ın CLI'ını kurup oturum açın, ardından projenize `@intlayer/ai` paketini kurun.
- Intlayer, CLI'ı makinenizde başlatır ve kimlik bilgilerini asla okumaz. Kullanım kendi hesabınıza ve limitlerine sayılır.
- `claude-code` varsayılan olarak `haiku` modelini kullanır, `codex` ve `opencode` kendi modelini seçer. `--model` ile değiştirebilirsiniz.
- Ortamınızda `ANTHROPIC_API_KEY` tanımlıysa Claude Code, aboneliğiniz yerine bu anahtarı kullanır.
- Bu provider'lar yalnızca CLI'da çalışır, Studio'da çalışmaz. `--temperature` bunları etkilemez.

## Örnek:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

Bu komut, `src/home/` dizinindeki tüm içerik bildirim dosyaları için içeriği İngilizceden Fransızca ve İspanyolcaya Claude Haiku 5.5 modeli kullanarak çevirecektir.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="intlayer fill ile çeviri yapmak için Intlayer hesabı gerekir mi?">

Hayır. Kendi AI sağlayıcı anahtarınız (`--api-key` veya yapılandırmada `ai.apiKey`) ve kurulu `@intlayer/ai` paketi ile çeviri makinenizde çalışır ve ödemeyi sağlayıcınıza yaparsınız. Ollama anahtar gerektirmez. Yerel anahtar yoksa komut Intlayer backend'i üzerinden çalışır ve bunun için Studio kimlik bilgileri gerekir (`npx intlayer login`).

</Question>

<Question title="intlayer fill hangi AI sağlayıcılarını destekliyor?">

Varsayılan Anthropic'tir. `ai.provider` veya `--provider` değerini OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI veya Ollama ile yerel bir model gibi seçeneklere de ayarlayabilirsiniz. [Yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) kabul edilen tüm değerleri listeler. Modeli `ai.model` veya `--model` ile seçin.

</Question>

<Question title="Yalnızca bir pull request'te değişen içerik nasıl çevrilir?">

`fill` komutunu `--git-diff` ile çalıştırın. Run'ı, temel referans ile geçerli referans (varsayılan olarak `origin/main` ve `HEAD`) arasında değişiklik olan dictionary'lerle sınırlar:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

CI'da base branch'in erişilebilir olması için yeterli git geçmişini fetch edin.

</Question>

</FAQ>
