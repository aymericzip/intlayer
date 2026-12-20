---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "@intlayer/cli Paket Dokümantasyonu"
description: Intlayer için CLI aracı, sözlükleri oluşturma ve denetleme komutları sağlar.
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` kaldırıldı, CLI artık `@intlayer/cli` paketinde"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Tüm dışa aktarımlar için birleştirilmiş dokümantasyon"
author: aymericzip
---

# @intlayer/cli Paketi

`@intlayer/cli` paketi, Intlayer sözlüklerini ve yapılandırmasını yönetmek için bir dizi komut sağlar.

## Kurulum

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> `intlayer` paketi zaten yüklüyse, CLI otomatik olarak yüklenir. Bu adımı atlayabilirsiniz.

## Dışa Aktarılanlar

### CLI Komutları (Fonksiyonlar)

Paket, CLI komutlarını çalıştıran fonksiyonları dışa aktarır; bu sayede Intlayer işlemlerini programlı olarak tetikleyebilirsiniz.

İçe Aktarma:

```tsx
import { build } from "@intlayer/cli";
```

| Function                  | Description                                              |
| ------------------------- | -------------------------------------------------------- |
| `build`                   | Intlayer sözlüklerini oluşturur.                         |
| `liveContent`             | Sözlükleri gerçek zamanlı olarak senkronize eder.        |
| `pull`                    | Sözlükleri uzak bir kaynaktan çeker.                     |
| `push`                    | Sözlükleri uzak bir kaynağa gönderir.                    |
| `testMissingTranslations` | Sözlükler üzerinde testleri çalıştırır.                  |
| `fill`                    | Eksik çevirileri AI kullanarak sözlüklere doldurur.      |
| `reviewDoc`               | Uluslararasılaştırma için dokümantasyonu gözden geçirir. |
| `translateDoc`            | Dokümantasyonu AI kullanarak çevirir.                    |
