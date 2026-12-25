---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Intlayer Paketlerini Yükseltme
description: Projenizin veya monorepo'nuzun her Intlayer paketini yükseltmek, yapılandırmasını ve içerik dosyalarını taşımak için Intlayer CLI upgrade komutunu nasıl kullanacağınızı öğrenin.
keywords:
  - CLI
  - Upgrade
  - Yükselt
  - Paketler
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Kullanımdan kaldırılan Intlayer paketlerini kaldırma. İçerik bildirim dosyalarını `$` sözdizimine dönüştürme. Yapılandırma dosyalarını v10'a taşıma. İçerik kurallarına dönüştürülen sync plugin'lerini kaldırma. Yüklü Intlayer skill'lerini yenileme"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Lint / Prettier eklentilerini kurar ve kaydeder, MCP sunucu girdilerini günceller"
  - version: 9.5.8
    date: 2026-09-23
    changes: "upgrade komutunu ekle"
author: aymericzip
---

# Intlayer Paketlerini Yükseltme

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

`upgrade` komutu, monorepo workspace'leri dahil projenizdeki her `package.json` içinde tanımlanan Intlayer paketlerini listeler ve bunları yayınlanmış en son sürüme yükseltir: framework entegrasyonları, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` ve diğer tüm `@intlayer/*` paketleri. Ardından yapılandırma ve içerik bildirim dosyalarınızı taşır ve çevresindeki araçları günceller.

> **v9'dan v10'a mı yükseltiyorsunuz?** `npx intlayer@latest upgrade` çalıştırın. `@latest` olmadan kurulu v9 CLI çalışır ve bu, ne yapılandırmayı ne de içerik dosyalarını taşır. [v10 migration notlarına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/releases/v10.md#tek-komutla-gecis) bakın.

## Argümanlar:

- `--project-root [projectRoot]` - İsteğe bağlı. Proje kök dizini. Varsayılan olarak komut, mevcut çalışma dizininin üzerindeki en yakın `package.json` dosyasından başlar.
- `--dry-run` - İsteğe bağlı. Hiçbir dosyayı değiştirmeden paketleri hedef sürümleriyle birlikte, taşınacak yapılandırma anahtarlarını ve içerik dosyalarını, ayrıca güncel olmayan Intlayer skill'lerini listeler.
- `--tag <tag>` - İsteğe bağlı. Yükseltilecek npm dist-tag (örneğin `canary`). Varsayılan olarak `latest` değeridir.
- `--no-eslint` - İsteğe bağlı. Intlayer lint kurallarını kurmaz ve kaydetmez.
- `--no-prettier` - İsteğe bağlı. Intlayer Prettier eklentisini kurmaz ve kaydetmez.

## Ne yapar:

1. **Intlayer paketlerini listeler** - `intlayer`, `@intlayer/*`, `*-intlayer` ve `intlayer-*` bağımlılıkları ve devDependencies için projenin her `package.json` dosyasını (`node_modules` ve derleme çıktılarını atlayarak) tarar.
2. **Hedef sürümü getirir** - Her paketin seçilen dist-tag (varsayılan olarak `latest`) sürümünü npm kayıt defterinden okur.
3. **Aralıkları yeniden yazar** - İşlecini (`^`, `~` veya hiçbiri) ve dosya girintisini koruyarak güncelliğini yitirmiş her aralığı doğrudan dosya içinde günceller. Bir dist-tag (`latest`, `canary`) `^` aralığıyla değiştirilir: npm bir etiket için kurulu veya önbellekteki herhangi bir sürümü korur, bu yüzden eski paketler CI ortamınızda kalabilirdi. `@intlayer/dictionaries-entry`, `@intlayer/chokidar` veya `intlayer-cli` gibi artık Intlayer'ın parçası olmayan paketler `package.json` dosyasından kaldırılır: sağladıkları her şey zaten `intlayer` içinde gelir.
4. **Tek seferde yükler** - Kilit dosyasına sahip paket yöneticisini kullanarak çalışma alanı kökünden (kilit dosyası olan en yakın dizin) tek bir yükleme çalıştırır:

| Kilit dosyası                      | Komut          |
| ---------------------------------- | -------------- |
| `bun.lock` / `bun.lockb`           | `bun install`  |
| `pnpm-lock.yaml`                   | `pnpm install` |
| `yarn.lock`                        | `yarn install` |
| `package-lock.json` veya kilit yok | `npm install`  |

Kilit dosyası yoksa, npm'e geri dönmeden önce `package.json` dosyasının `packageManager` alanı (örneğin `"bun@1.2.0"`) kullanılır.

`workspace:*`, `file:`, `link:`, `catalog:` veya git URL'leri gibi kayıt defterini işaret etmeyen aralıklar asla değiştirilmez.

5. **Yapılandırma dosyaları** - Projenin ve her workspace'in `intlayer.config.*` veya `.intlayerrc` dosyasını, [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/configuration.md#yapılandırmayı-tası) gibi güncel anahtarlara taşır. Tüm `syncJSON`, `loadJSON`, `syncPO` veya `loadPO` plugin'leri içerik kurallarına dönüştürüldüğünde `@intlayer/sync-json-plugin` veya `@intlayer/sync-po-plugin`, `package.json` dosyasından kaldırılır ve kurulum yeniden çalışır. Projedeki başka bir dosya paketten hâlâ bahsediyorsa paket kalır.
6. **İçerik bildirimleri** - Projedeki her `.json`, `.jsonc`, `.json5`, `.yaml` ve `.yml` dosyasının (hem `.content.*` bildirimleri hem de içerik kuralı kaynakları) içerik düğümlerini v9 `nodeType` biçiminden [`$` sözdizimine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/releases/v10.md#dolar-sozdizimli-icerik-dugumleri) dönüştürür: `{ "nodeType": "translation", "translation": { … } }`, `{ "$t": { … } }` olur. Yorumlar ve anahtar sırası korunur. Bunların korunamadığı bir dosya verilerinden yeniden yazdırılır ve bir uyarı gösterilir. Bir `.content.ts` veya `.content.js` dosyasında elle `nodeType` ile yazılmış nesneler yeniden yazılmaz, dosyası ve satırıyla birlikte listelenir: bunları karşılık gelen fonksiyonla (`t()`, `enu()`…) değiştirin. Zaten `$` sözdizimini kullanan dosyalar değiştirilmez.
7. **Lint ve Prettier eklentileri** - Proje lint için ESLint / oxlint veya biçimlendirme için Prettier kullanıyorsa, eksikse `eslint-plugin-intlayer` / `prettier-plugin-intlayer`'ı kurar ve kaydeder: ESLint flat config'e `...intlayer.configs.recommended`, `.oxlintrc.json`'a kurallar ve Prettier yapılandırmasına (JSON, YAML, JavaScript veya TypeScript) eklenti. Biçimi güvenle düzenlenemeyen bir yapılandırma için yapıştırılacak bir snippet gösterir.
8. **MCP sunucusu** - Projedeki stdio Intlayer MCP girdilerini (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) `@intlayer/mcp@<tag>`'e yönlendirir, böylece `npx` önbellekteki kopya yerine yükseltilmiş sunucuyu başlatır.
9. **Skill'ler** - [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) ile yüklenen Intlayer skill'lerini (`intlayer-usage`, `intlayer-react`…), çalışma alanları dahil, her AI aracının klasöründe (`.claude/skills`, `.cursor/skills`, `.agents/skills`…) arar. Dokümantasyon referansları dahil, güncel sürümden farklı olan dosyalar yeniden yazılır; bu nedenle bu dosyalarda yaptığınız değişikliklerin yerini yeni içerik alır. Yeni skill eklenmez ve diğer skill'leriniz değiştirilmez.

## Örnekler:

### Mevcut yükseltmeleri uygulamadan listeleme:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Canary sürümüne yükseltme:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Örnek çıktı:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Notlar:

- Her çalışma alanını yükseltmek için komutu deponuzun kökünden çalıştırın. Yalnızca ilgili çalışma alanını yükseltmek için o çalışma alanından çalıştırın.
- Kendi kodunuz kullanımdan kaldırılan bir paketi doğrudan import ediyorsa bu import'u güncelleyin: paket, kaynak dosyalarınız kontrol edilmeden kaldırılır.
- Sürümü alınamayan paketler (özel veya yayınlanmamış paket) listelenir ve değiştirilmeden bırakılır. Hiçbiri alınamazsa (çevrimdışı, proxy, bilinmeyen dist-tag), komut herhangi bir dosya yazmadan durur.
- Skill'ler, çalıştırdığınız CLI sürümünden gelir. En yenilerini almak için `npx intlayer@latest upgrade` kullanın.
- Yükleme başarısız olursa, yükseltilen aralıklar `package.json` dosyasında tutulur. Paket yöneticinizin yükleme komutunu manuel olarak çalıştırın.
