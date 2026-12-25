---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: Markdown dokümanları çevirin"
description: AI çeviri servislerini kullanarak dokümantasyon dosyalarının otomatik olarak nasıl çevrileceğini öğrenin.
keywords:
  - Çeviri
  - Belge
  - Dokümantasyon
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# Belgeyi Çevir

`doc translate` komutu, dokümantasyon dosyalarını temel bir yerelden hedef yerellere AI çeviri servislerini kullanarak otomatik olarak çevirir.

## Önemli noktalar:

- Büyük markdown dosyalarını AI modelinin bağlam penceresine sığan parçalara böler.
- Çıktı formatı yanlışsa parçayı yeniden dener.
- Doğruluğu artırmak için uygulama bağlamınızı ve komşu parçaları gönderir.
- Mevcut çevirilerin üzerine yazar. Korumak için `--skip-if-exists` kullanın.
- Dosyaları, parçaları ve yerel ayarları bir kuyrukla paralel olarak işler.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` ve `--locales` zorunludur. Aşağıdaki örnekler her seferinde tek bir seçeneği göstermek için bunları atlar.

## Argümanlar:

**Dosya listesi seçenekleri:**

- **`--doc-pattern [docPattern...]`**: Çevrilecek dokümantasyon dosyalarını eşleştirmek için glob desenleri.

  > Örnek: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Çeviriden hariç tutulacak dosyaları eşleştirmek için glob desenleri.

  > Örnek: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Dosya belirtilen zamandan önce değiştirilmişse atla.
  - "2025-12-05" gibi mutlak bir zaman (string veya Date)
  - `1 * 60 * 60 * 1000` gibi ms cinsinden göreli bir zaman (1 saat)
  - Çevrilen dosyanın güncelleme zamanını `fs.stat` ile okur, bu yüzden Git veya dosyaları değiştiren diğer araçlar bunu etkileyebilir.

  > Örnek: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Dosya belirtilen zaman içinde değiştirilmişse atla.
  - "2025-12-05" gibi mutlak bir zaman (string veya Date)
  - `1 * 60 * 60 * 1000` gibi ms cinsinden göreli bir zaman (1 saat)
  - Çevrilen dosyanın güncelleme zamanını `fs.stat` ile okur, bu yüzden Git veya dosyaları değiştiren diğer araçlar bunu etkileyebilir.

  > Örnek: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Dosya zaten varsa atla.

  > Örnek: `npx intlayer doc translate --skip-if-exists`

**Girdi çıktı seçenekleri:**

- **`--locales [locales...]`**: Dokümantasyonun çevrileceği hedef diller.

  > Örnek: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: Çeviri yapılacak kaynak dil.

  > Örnek: `npx intlayer doc translate --base-locale en`

**Dosya işleme seçenekleri:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Tüm dosyalar ve yerel ayarlar genelinde eşzamanlı çevrilen parça sayısı. Varsayılan: 20.

  > Örnek: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**Yapay Zeka seçenekleri:**

- **`--model [model]`**: Çeviri için kullanılacak yapay zeka modeli (örneğin, `gpt-3.5-turbo`).
- **`--provider [provider]`**: Çeviri için kullanılacak yapay zeka sağlayıcısı.
- **`--temperature [temperature]`**: Yapay zeka modeli için sıcaklık ayarı.
- **`--api-key [apiKey]`**: Yapay zeka servisi için kendi API anahtarınızı sağlayın.
- **`--application-context [applicationContext]`**: Yapay zeka çevirisi için ek bağlam sağlayın.
- **`--data-serialization [dataSerialization]`**: Intlayer'ın AI özellikleri için kullanılacak veri serileştirme formatı. Seçenekler: `json` (standart, güvenilir), `toon` (daha az jeton, daha az tutarlı).
- **`--custom-prompt [prompt]`**: Temel çeviri promptunu özelleştirir. Çoğu durumda `--custom-instructions` tercih edin.

  > Örnek: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**Ortam değişkenleri seçenekleri:**

- **`--env`**: Ortamı belirtin (örneğin, `development`, `production`).
- **`--env-file [envFile]`**: Değişkenleri yüklemek için özel bir ortam dosyası sağlayın.
- **`--base-dir`**: Proje için temel dizini belirtin.
- **`--no-cache`**: Önbelleği devre dışı bırakın.

  > Örnek: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Komutu monorepo'nun her Intlayer projesinde çalıştırır (bir proje dizininden çalıştırıldığında yalnızca mevcut projede). Proje başına kimlik bilgileri, proje yolunu `{ "clientId", "clientSecret" }` ile eşleyen bir JSON nesnesi olan `INTLAYER_PROJECT_CREDENTIALS` aracılığıyla eklenebilir.

  > Örnek: `npx intlayer doc translate --ci`

**Günlük seçenekleri:**

- **`--verbose`**: Hata ayıklama için ayrıntılı günlüklemeyi etkinleştirir. (CLI kullanıldığında varsayılan olarak true)

  > Örnek: `npx intlayer doc translate --verbose`

**Özel talimatlar seçenekleri:**

- **`--custom-instructions [customInstructions]`**: Prompt'a eklenen talimatlar, örneğin biçimlendirme veya URL çevirisi kuralları.

  > Örnek: `npx intlayer doc translate --custom-instructions "URL çevirilerini yapmaktan kaçının ve markdown formatını koruyun"`

  > Örnek: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Git seçenekleri:**

- **`--git-diff`**: Yalnızca temel (varsayılan `origin/main`) ile mevcut dal (varsayılan `HEAD`) arasında değişen dosyalarda çalıştırır.
- **`--git-diff-base`**: git diff için temel referansı belirtir (varsayılan `origin/main`).
- **`--git-diff-current`**: git diff için mevcut referansı belirtir (varsayılan `HEAD`).
- **`--uncommitted`**: İşlenmemiş değişiklikleri dahil eder.
- **`--unpushed`**: Gönderilmemiş değişiklikleri dahil eder.
- **`--untracked`**: İzlenmeyen dosyaları dahil eder.

  > Örnek: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Örnek: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> Çıktı dosya yolu şu kalıplar değiştirilerek oluşturulur:
>
> - `/{{baseLocale}}/` yerine `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` yerine `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` yerine `_{{locale}}.`
> - `{{baseLocale}}_` yerine `{{locale}}_`
> - `.{{baseLocale}}.` yerine `.{{locale}}.`
>
> Hiçbir kalıp eşleşmezse `.{{locale}}` dosya uzantısından önce eklenir: `./my/file.md`, Fransızca için `./my/file.fr.md` olur.
