---
createdAt: 2025-03-17
updatedAt: 2026-12-25
priority: 6
title: Resmi VS Code Eklentisi
description: Geliştirme iş akışınızı geliştirmek için VS Code'da Intlayer eklentisinin nasıl kullanılacağını öğrenin. Yerelleştirilmiş içerikler arasında hızlıca gezin ve sözlüklerinizi verimli bir şekilde yönetin.
keywords:
  - VS Code Eklentisi
  - Intlayer
  - Yerelleştirme
  - Geliştirme Araçları
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Uyumlu i18n kütüphaneleri ve yeniden adlandırma komutu eklendi"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Intlayer sekmesinde eksik çeviriler ve metne göre arama"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Yüklü Intlayer sürümü eklentiyle uyumlu olmadığında uyarı"
  - version: 7.3.0
    date: 2025-11-25
    changes: "İçerik çıkarma komutu eklendi"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Demo gif eklendi"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Ortam seçimi bölümü eklendi"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Intlayer Sekmesi / Doldur & Test komutları"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Başlangıç geçmişi"
author: aymericzip
---

# Resmi VS Code Eklentisi

## Genel Bakış

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension), projelerinizde yerelleştirilmiş içeriklerle çalışırken geliştirici deneyimini iyileştirmek için tasarlanmış **Intlayer**'ın resmi Visual Studio Code eklentisidir.

![Intlayer VS Code Eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

Eklenti bağlantısı: [https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

## Özellikler

![İçerik çıkar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

- **İçerik Çıkar** – React / Vue / Svelte / Angular bileşenlerinizden içeriği tek seferde veya satır sonundaki `Extract · Ignore` ipuçlarıyla metin metin çıkarın

![Sözlükleri doldur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

- **Sözlükleri Doldur** – Bir içerik dosyasındaki eksik dilleri yapay zeka ile çevirin.

![Bir bileşen ile içerik dosyası arasında gezinme](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

- **Anında Gezinme** – Çevirilerini okumak için bir anahtarın üzerine gelin, içerik dosyasına gitmek için tıklayın.

![Sözlük anahtarını yeniden adlandırma](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

- **Anahtarları Yeniden Adlandır** – Bir sözlük anahtarının üzerindeyken `F2` tuşuna basın; anahtar, içerik dosyalarında ve onu kullanan tüm bileşenlerde yeniden adlandırılır.

![Komutları listele](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

- **Intlayer Komutlarına Kolay Erişim** – İçerik sözlüklerini kolayca oluşturun, gönderin, çekin, doldurun ve test edin.

![İçerik dosyası oluştur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

- **İçerik Beyanı Oluşturucu** – Sözlük içerik dosyalarını çeşitli formatlarda oluşturun (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Sözlükleri test et](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

- **Sözlükleri Test Et** – Eksik çeviriler için sözlükleri test edin.

![Sözlüğü yeniden oluştur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

- **Sözlüklerinizi güncel tutun** – Projenizden en son içeriklerle sözlüklerinizi güncel tutun.

![Intlayer Sekmesi (Aktivite Çubuğu)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

- **Intlayer Sekmesi (Aktivite Çubuğu)** – Hangi sözlüklerde çeviri eksik olduğunu görün, bunları doldurun ve içeriğinizi özel bir yan sekmeden anahtara veya metne göre arayın.

![Çıkarılmamış bileşenler ve kullanılmayan içerik](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

- **Proje Taraması** – Metinleri hâlâ hardcoded olan bileşenleri ve kodunuzun hiç kullanmadığı sözlükleri listeleyin.

## Uyumlu i18n kütüphaneleri

Eklentiyi kullanmak için kodunuzu yeniden yazmanız gerekmez. Intlayer, aşağıdaki her kütüphane için bir adaptör sunar: import'larınız ve çeviri çağrılarınız aynı kalır, içeriği Intlayer sağlar.

![Bir react-i18next anahtarında üzerine gelme ve tanıma gitme](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Bu çağrılarda satır sonu metinlerini, üzerine gelince açılan önizlemeleri, tanıma gitmeyi, **Active File** listesini ve kullanılmayan içerik tespitini kullanabilirsiniz.

| Kütüphane                                                                                                   | Adaptör                   | Eklentinin anladığı çağrılar                                                                          |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, template'lerde de                                               |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Bu kütüphanelerden birini Intlayer olmadan kullanan bir proje açtığınızda, eklenti adaptörü kurmayı önerir. `intlayer init` komutunu çalıştırmak için **Set up Intlayer** seçeneğini seçin.

## Kullanım

### Hızlı Navigasyon

1. Intlayer veya [uyumlu bir i18n kütüphanesi](#uyumlu-i18n-kutuphaneleri) kullanan bir projeyi açın.
2. Şu gibi bir `useIntlayer()` çağrısı bulun:

   ```tsx
   const content = useIntlayer("app");
   ```

3. Anahtar üzerinde **Command-click** (`⌘+Click` macOS'ta) veya **Ctrl+Click** (Windows/Linux'ta) yapın (örneğin, `"app"`).
4. VS Code otomatik olarak ilgili sözlük dosyasını açacaktır, örneğin `src/app.content.ts`.

### Intlayer Sekmesi (Aktivite Çubuğu)

Yan sekmeyi kullanarak sözlüklerde gezinin ve yönetin:

- Aktivite Çubuğu'ndaki Intlayer simgesini açın. Rozeti, çevirisi eksik olan sözlüklerin sayısını gösterir.
- **Actions**, Studio hesabınızla başlar: oturum açmak, Studio'yu açmak veya oturumu kapatmak için tıklayın. Altında tüm Intlayer komutları bulunur: içerik (Fill, Review, Test, Build, Extract), Studio (Pull, Push), araçlar ve kurulum (yapay zeka sağlayıcısı, MCP sunucusu, agent skills, dil sunucusu, lint kuralları, CI…).
- **Active File**, açık dosyanın kullandığı veya bildirdiği sözlükleri her alanın metniyle birlikte listeler. Bildirimini açmak için bir alana tıklayın. Dosyada hardcoded metinler varsa bunları buradan çıkarın.
- **Missing Translations**, tamamlanmamış sözlükleri ve eksik dillerini listeler. Eksik bir dil uyarı olarak, `requiredLocales` içindeyse hata olarak gösterilir.
- **All Dictionaries**, tüm sözlükleri durumlarıyla birlikte listeler. Çevirileri önizlemek için bir satırın üzerine gelin, içerik dosyasını açmak için tıklayın. Editörde açık olan içerik dosyası seçili görünür.
- **Not Extracted**, metinleri hâlâ hardcoded olan bileşenleri listeler. Projeyi taramak için bölümü açın, ardından bir bileşeni kendi satırından çıkarın.
- **Unused Content**, kodunuzun hiç kullanmadığı sözlükleri listeler. Projeyi taramak için bölümü açın.
- Bir sözlüğü anahtarıyla veya bir alanı uygulamanızda görünen metinle bulmak için **All Dictionaries** bölümündeki büyüteci (**Intlayer: Search Dictionaries**) kullanın.
- Eksik çevirileri doldurmak için satırdaki sihirli değneği kullanın. Pull veya push yapmak için satıra sağ tıklayın.

### Komutlara Erişim

Komutlara **Komut Paleti** üzerinden erişebilirsiniz.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Sözlükleri Oluştur**
- **Sözlükleri Gönder**
- **Sözlükleri Çek**
- **Sözlükleri Doldur**
- **Sözlükleri Test Et**
- **Sözlük Dosyası Oluştur**

### Sürüm uyumluluğu

Eklenti, Intlayer'ın ana sürümünü takip eder. Projeniz daha eski bir ana sürüm kullandığında (örneğin v10 eklentisiyle Intlayer v9) içerik dosyası formatı, yapılandırma ve dil sunucusu farklıdır. Bu nedenle eklenti, iki eylem içeren bir uyarı gösterir:

- **Run intlayer upgrade** – Yeni sürümün [`upgrade` komutunu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/upgrade.md) bir terminalde çalıştırır. Paketleri yükseltir, ardından yapılandırmayı ve içerik dosyalarını taşır.
- **Migration guide** – Geçiş sırasında uğranması gereken her ana sürümün sürüm notlarını açar.

Komut yalnızca bir önceki ana sürümün dosyalarını taşır. v6 gibi daha eski bir sürümden geçerken geçiş kılavuzlarını sırayla izleyin. Yükseltme tamamlanmadığında eklenti de sizi bu kılavuzlara yönlendirir.

### Ortam Değişkenlerini Yükleme

Yapay zeka API anahtarlarınızı, Intlayer istemci kimliğinizi ve gizli anahtarınızı ortam değişkenlerinde saklayın.

`intlayer.config`, `process.env` okuduğunda eklenti, Intlayer komutlarını çalıştırmak için projenizde bulduğu ilk env dosyasını yükler.

- **Yükleme sırası (öncelik sırasına göre)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Yıkıcı olmayan**: mevcut `process.env` değerleri üzerine yazılmaz.
- **Kapsam**: dosyalar Intlayer projesinin dizininden okunur. Bir monorepo'da her proje kendi dosyalarını kullanır.

#### Aktif ortamı seçme

Komut Paleti'ni açıp `Intlayer: Select Environment` komutunu çalıştırın, ardından ortamı seçin (örneğin `development`, `staging`, `production`). Varsayılan değer `development` ortamıdır.
