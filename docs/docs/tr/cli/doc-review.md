---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: çevrilmiş dokümanları inceleyin"
description: Farklı yerellerdeki dokümantasyon dosyalarını kalite, tutarlılık ve tamlık açısından nasıl inceleyeceğinizi öğrenin.
keywords:
  - İnceleme
  - Doküman
  - Dokümantasyon
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "`--ci` bayrağı eklendi"
  - version: 9.0.0
    date: 2026-06-17
    changes: "--log seçeneği eklendi"
author: aymericzip
---

# Doküman İncelemesi

`doc review` komutu, dokümantasyon dosyalarını farklı yerellerde kalite, tutarlılık ve tamlık açısından analiz eder.

## Önemli noktalar:

- Büyük markdown dosyalarını yapay zeka modelinin bağlam penceresine sığan chunk'lara böler.
- Zaten çevrilmiş ve değişmemiş chunk'ları atlar.
- Dosyaları ve yerel ayarları bir kuyrukla paralel işler.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` ve `--locales` zorunludur. Aşağıdaki örnekler her seferinde tek bir seçeneği göstermek için bunları atlar.

Zaten çevrilmiş dosyaların doğruluğunu kontrol etmek için kullanın. Çoğu durumda:

- Çevrilmiş dosya henüz yoksa `doc translate` kullanın.
- Zaten varsa `doc review` kullanın.

> Bir dosyanın tamamını incelemek, onu çevirmekten daha fazla girdi token'ı tüketir; ancak `doc review` değişmeyen kısımları atlar.

## Argümanlar:

**Dosya listesi seçenekleri:**

- **`--doc-pattern [docPattern...]`**: İncelenecek dosyaların glob desenleri.

  > Örnek: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Hariç tutulacak dosyaların glob desenleri.

  > Örnek: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Dosya belirtilen zamandan önce değiştirilmişse atla.
  - "2025-12-05" gibi mutlak bir zaman (string veya Date)
  - `1 * 60 * 60 * 1000` (1 saat) gibi ms cinsinden göreli bir zaman
  - Dosyanın güncellenme zamanını `fs.stat` ile okur; bu yüzden Git veya dosyaları değiştiren diğer araçlar bunu etkileyebilir.

  > Örnek: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Dosya belirtilen zaman içinde değiştirilmişse atla.
  - "2025-12-05" gibi mutlak bir zaman (string veya Date)
  - `1 * 60 * 60 * 1000` (1 saat) gibi ms cinsinden göreli bir zaman
  - Dosyanın güncellenme zamanını `fs.stat` ile okur; bu yüzden Git veya dosyaları değiştiren diğer araçlar bunu etkileyebilir.

  > Örnek: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Dosya zaten varsa atla.

  > Örnek: `npx intlayer doc review --skip-if-exists`

**İnceleme modu seçenekleri:**

- **`--mode [mode]`**: İncelemenin nasıl çalışacağı. Varsayılan `apply`.

  - `apply`: farklılaşan blokları yapay zeka ile çevirir ve dosyaları yazar.
  - `report`: yapay zeka çağrısı yok. Başka bir ajanın çevirileri yazabilmesi için dikkat gerektiren blokları (satır numaraları ve içerik, temel ve hedef yerel ayarlar) günlüğe kaydeder.
  - `synthesis`: yapay zeka çağrısı ve blok başına çıktı yok. Yalnızca son özeti günlüğe kaydeder.

  > Örnek: `npx intlayer doc review --mode report`

  > Örnek: `npx intlayer doc review --mode synthesis`

Her mod bir sentezle biter: temel belgesiyle hizalı belgeler ve düzenlenecek bloğu kalan belgeler.

**Girdi çıktı seçenekleri:**

- **`--locales [locales...]`**: İncelenecek hedef yerel ayarlar.

  > Örnek: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Karşılaştırılacak kaynak dil (temel belge).

  > Örnek: `npx intlayer doc review --base-locale en`

**Dosya işleme seçenekleri:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Aynı anda çalışan inceleme sayısı (bir yerel ayarda bir dosya). Varsayılan: 3, en fazla: 10.

  > Örnek: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Yapay Zeka seçenekleri:**

- **`--model [model]`**: Yapay zeka modeli (ör. `gpt-3.5-turbo`).
- **`--provider [provider]`**: Yapay zeka sağlayıcısı.
- **`--temperature [temperature]`**: Yapay zeka modelinin sıcaklık değeri.
- **`--api-key [apiKey]`**: Yapay zeka hizmeti için kendi API anahtarınız.
- **`--application-context [applicationContext]`**: Yapay zeka için ek bağlam.
- **`--data-serialization [dataSerialization]`**: Yapay zeka özelliklerinin veri formatı: `json` (standart, güvenilir), `toon` (daha az token, daha az tutarlı).
- **`--custom-prompt [prompt]`**: Temel inceleme prompt'unu özelleştirir. Çoğu durumda `--custom-instructions` tercih edin.

  > Örnek: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**Ortam değişkenleri seçenekleri:**

- **`--env`**: Ortamı belirtin (örneğin, `development`, `production`).
- **`--env-file [envFile]`**: Değişkenleri yüklemek için özel bir ortam dosyası sağlayın.
- **`--base-dir`**: Proje için temel dizini belirtin.
- **`--no-cache`**: Önbelleği devre dışı bırakın.

  > Örnek: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Komutu monorepo'nun her Intlayer projesinde çalıştırır (bir proje dizininden çalıştırıldığında yalnızca mevcut projede). Proje başına kimlik bilgileri, proje yolunu `{ "clientId", "clientSecret" }` ile eşleyen bir JSON nesnesi olan `INTLAYER_PROJECT_CREDENTIALS` aracılığıyla eklenebilir.

  > Örnek: `npx intlayer doc review --ci`

**Günlük seçenekleri:**

- **`--verbose`**: Hata ayıklama için ayrıntılı günlüklemeyi etkinleştirir. (CLI kullanıldığında varsayılan olarak true)

  > Örnek: `npx intlayer doc review --verbose`

**Özel talimatlar seçenekleri:**

- **`--custom-instructions [customInstructions]`**: Biçimlendirme veya URL çevirisi kuralları gibi, prompt'a eklenen talimatlar.

  > Örnek: `npx intlayer doc review --custom-instructions "URL çevirilerini yapmaktan kaçının ve markdown formatını koruyun"`

  > Örnek: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Git seçenekleri:**

- **`--git-diff`**: Yalnızca temel (varsayılan `origin/main`) ile geçerli dal (varsayılan `HEAD`) arasında değişen dosyalarda çalışır.
- **`--git-diff-base`**: git diff için temel referansı belirtir (varsayılan `origin/main`).
- **`--git-diff-current`**: git diff için mevcut referansı belirtir (varsayılan `HEAD`).
- **`--uncommitted`**: İşlenmemiş değişiklikleri dahil eder.
- **`--unpushed`**: Gönderilmemiş değişiklikleri dahil eder.
- **`--untracked`**: İzlenmeyen dosyaları dahil eder.

  > Örnek: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Örnek: `npx intlayer doc review --uncommitted --unpushed --untracked`

> Çıktı dosyasının yolu şu desenler değiştirilerek oluşturulur:
>
> - `/{{baseLocale}}/` yerine `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` yerine `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` yerine `_{{locale}}.`
> - `{{baseLocale}}_` yerine `{{locale}}_`
> - `.{{baseLocale}}.` yerine `.{{locale}}.`
>
> Hiçbir desen eşleşmezse `.{{locale}}` dosya uzantısının önüne eklenir: `./my/file.md`, Fransızca için `./my/file.fr.md` olur.
