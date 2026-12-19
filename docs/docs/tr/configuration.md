---
createdAt: 2024-08-13
updatedAt: 2026-12-19
priority: 8
title: "Intlayer yapılandırması (intlayer.config.ts)"
description: Uygulamanız için Intlayer'ı nasıl yapılandıracağınızı öğrenin. Intlayer'ı ihtiyaçlarınıza göre özelleştirmek için çeşitli ayarları ve seçenekleri anlayın.
keywords:
  - Yapılandırma
  - Ayarlar
  - Özelleştirme
  - Intlayer
  - Seçenekler
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor`, `auth`, `editor`, `cms` ve `liveSync` olarak bölündü: kimlik bilgileri ve `applicationURL` `auth`'a, `cmsURL` ve `backendURL` `cms`'e, `liveSync*` alanları `liveSync`'e taşındı ve `editorURL` `editor.url` oldu. Bir yapılandırma dosyasını güncellemek için `npx intlayer config migrate` komutunu çalıştırın"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` isteğe bağlıdır ve yalnızca bir origin alır: live rotaları `/_intlayer` altındadır, ayarlanmadığında sayfanın origin'indedir. `liveSyncPort` varsayılan olarak `liveSyncURL` portunu kullanır"
  - version: 9.11.0
    date: 2026-12-08
    changes: "`excludedPath` içinde test ve spec dosyalarını varsayılan olarak hariç tut"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Yapılandırma dosyalarını devralmak için `preset` alanı eklendi"
  - version: 9.9.7
    date: 2026-12-02
    changes: "`description` varsayılan olarak çıkarılır; `compiler.extractAttributes`, `compiler.extractComponentProps` ve `compiler.cache` seçenekleri eklendi"
  - version: 9.3.3
    date: 2026-08-22
    changes: "`@intlayer/analytics` kuruluyken analitiği varsayılan olarak etkinleştir"
  - version: 9.1.3
    date: 2026-08-06
    changes: "`routing.enableProxy` üç durumlu hale getirildi: ayarlanmamış (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "`analytics` yapılandırması eklendi"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Sözlük yapılandırmasına `format` seçeneği eklendi"
  - version: 8.9.4
    date: 2026-05-12
    changes: "LM Studio sağlayıcısı için destek eklendi"
  - version: 8.7.0
    date: 2026-04-07
    changes: "Derleme yapılandırmasına `minify` ve `prune` seçenekleri eklendi"
  - version: 8.7.0
    date: 2026-04-03
    changes: "`currentDomain` seçeneği eklendi"
  - version: 8.4.0
    date: 2026-03-20
    changes: "'compiler.output' ve 'dictionary.fill' için dil başına nesne notasyonu eklendi"
  - version: 8.3.0
    date: 2026-03-11
    changes: "'baseDir', 'content' yapılandırmasından 'system' yapılandırmasına taşındı"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Derleyici seçenekleri güncellendi, 'output' ve 'noMetadata' desteği eklendi"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Derleyici seçenekleri güncellendi"
  - version: 8.1.5
    date: 2026-02-23
    changes: "'build-only' derleyici seçeneği ve sözlük öneki eklendi"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face ve Together.ai sağlayıcıları için destek eklendi"
  - version: 8.0.5
    date: 2026-02-06
    changes: "Yapay Zeka yapılandırmasına `dataSerialization` eklendi"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Alttaki mekanizmayı daha iyi tanımlamak için `live` içe aktarma modu `fetch` olarak yeniden adlandırıldı."
  - version: 8.0.0
    date: 2026-01-22
    changes: "`importMode` derleme yapılandırması `dictionary` yapılandırmasına taşındı."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Yönlendirme yapılandırmasına `rewrite` seçeneği eklendi"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Sistem yapılandırması içerik yapılandırmasından ayrıldı. Dahili yollar `system` özelliğine taşındı. İçerik dosyalarını kod dönüşümünden ayırmak için `codeDir` eklendi."
  - version: 8.0.0
    date: 2026-01-18
    changes: "`location` ve `schema` sözlük seçenekleri eklendi"
  - version: 7.5.1
    date: 2026-01-10
    changes: "JSON5 ve JSONC dosya formatları için destek eklendi"
  - version: 7.5.0
    date: 2025-12-17
    changes: "`buildMode` seçeneği eklendi"
  - version: 7.0.0
    date: 2025-10-25
    changes: "`dictionary` yapılandırması eklendi"
  - version: 7.0.0
    date: 2025-10-21
    changes: "`middleware`, `routing` yapılandırması ile değiştirildi"
  - version: 7.0.0
    date: 2025-10-12
    changes: "`formatCommand` seçeneği eklendi"
  - version: 6.2.0
    date: 2025-10-12
    changes: "`excludedPath` seçeneği güncellendi"
  - version: 6.0.2
    date: 2025-09-23
    changes: "`outputFormat` seçeneği eklendi"
  - version: 6.0.0
    date: 2025-09-21
    changes: "`dictionaryOutput` alanı ve `i18nextResourcesDir` alanı kaldırıldı"
  - version: 6.0.0
    date: 2025-09-16
    changes: "`live` içe aktarma modu eklendi"
  - version: 6.0.0
    date: 2025-09-04
    changes: "`hotReload` alanı `liveSync` ile değiştirildi ve `liveSyncPort` ile `liveSyncURL` alanları eklendi"
  - version: 5.6.1
    date: 2025-07-25
    changes: "`activateDynamicImport`, `importMode` seçeneği ile değiştirildi"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Varsayılan `contentDir`, `['src']` yerine `['.']` olarak değiştirildi"
  - version: 5.5.11
    date: 2025-06-29
    changes: "`docs` komutları eklendi"
author: aymericzip
---

# Yapılandırma

## Genel Bakış

Intlayer yapılandırma dosyaları, uluslararasılaştırma, ara yazılım (middleware) ve içerik yönetimi gibi eklentinin çeşitli yönlerini özelleştirmenize olanak tanır. Bu belge, yapılandırmadaki her özelliğin ayrıntılı bir açıklamasını sunar.

## İçindekiler

<TOC/>

## Yapılandırma Dosyası Desteği

Intlayer, JSON, JS, MJS ve TS yapılandırma dosyası formatlarını kabul eder:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Örnek Yapılandırma Dosyası

````typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { syncJSON } from "@intlayer/sync-json-plugin";
import { z } from "zod";

/**
 * Mevcut tüm seçenekleri gösteren Intlayer yapılandırma dosyası örneği.
 */
const config: IntlayerConfig = {
  /**
   * Yapılandırmayı başka bir Intlayer yapılandırma dosyasına dayandırır.
   * Yollar, onları bildiren dosyaya göre çözümlenir
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Uluslararasılaştırma ayarları için yapılandırma.
   */
  internationalization: {
    /**
     * Uygulamada desteklenen dillerin listesi.
     * Varsayılan: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Her sözlükte tanımlanması gereken zorunlu dillerin listesi.
     * Boşsa, `strict` modda tüm diller zorunludur.
     * Varsayılan: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Uluslararasılaştırılmış içerik için katılık seviyesi.
     * - "strict": Bildirilen bir dil eksikse veya bildirilmemişse hata verir.
     * - "inclusive": Bildirilen bir dil eksikse uyarı verir.
     * - "loose": Mevcut herhangi bir dili kabul eder.
     * Varsayılan: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * İstenen dil bulunamadığında geri dönüş (fallback) olarak kullanılan varsayılan dil.
     * Varsayılan: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Sözlük işlemlerini ve geri dönüş davranışını kontrol eden ayarlar.
   */
  dictionary: {
    /**
     * Sözlüklerin nasıl içe aktarılacağını kontrol eder.
     * - "static": Derleme zamanında statik olarak içe aktarılır.
     * - "dynamic": Suspense kullanılarak dinamik olarak içe aktarılır.
     * - "fetch": Live Sync API aracılığıyla dinamik olarak getirilir.
     * Varsayılan: "static"
     */
    importMode: "static",

    /**
     * Eksik çevirileri yapay zeka kullanarak otomatik doldurma stratejisi.
     * Bir boolean değer veya doldurulan içeriği saklamak için bir yol kalıbı olabilir.
     * Varsayılan: true
     */
    fill: true,

    /**
     * Sözlük dosyalarının fiziksel konumu.
     * - "local": Yerel dosya sisteminde saklanır.
     * - "remote": Intlayer CMS'de saklanır.
     * - "hybrid": Hem yerel dosya sisteminde hem de Intlayer CMS'de saklanır.
     * - "plugin" (veya herhangi bir özel dize): Bir eklenti veya özel bir kaynak tarafından sağlanır.
     * Varsayılan: "local"
     */
    location: "local",

    /**
     * İçeriklerin otomatik olarak dönüştürülüp dönüştürülmeyeceği (örneğin Markdown'dan HTML'e).
     * Varsayılan: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Yönlendirme ve ara yazılım yapılandırması.
   */
  routing: {
    /**
     * Dil yönlendirme stratejisi.
     * - "prefix-no-default": Varsayılan dil dışındaki tüm diller için önek (örneğin /dashboard, /fr/dashboard).
     * - "prefix-all": Tüm diller için önek (örneğin /en/dashboard, /fr/dashboard).
     * - "no-prefix": URL'de dil yok.
     * - "search-params": ?locale=... kullanır.
     * Varsayılan: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Intlayer yerel ayar yönlendirme proxy'sini (middleware) etkinleştirir.
     * dev, preview ve SSR ortamlarında yerel ayar tespiti, yönlendirme ve yeniden yazmayı yönetir.
     * - ayarlanmamış (auto): dev ve preview sunucuları, çerezlerde ve başlıklarda saklanan
     *   yerel ayarı yok sayarak yönlendirmeyi URL odaklı tutar. Önekler yine çözümlenir,
     *   yerel ayar yine kalıcı hale getirilir ve Accept-Language tespiti yine geçerlidir.
     *   Üretimde `true` gibi davranır.
     * - true: her ortamda tam davranış.
     * - false: yerel ayar yönlendirmesi yok.
     * Varsayılan: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Kullanıcının seçtiği dilin nerede saklanacağı.
     * Seçenekler: 'cookie', 'localStorage', 'sessionStorage', 'header' veya bunların bir dizisi.
     * Varsayılan: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Uygulama URL'leri için temel yol.
     * Varsayılan: ""
     */
    basePath: "",

    /**
     * Dile özel yollar için özel URL yeniden yazma kuralları.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Alan adı tabanlı yönlendirme için dilleri alan adı ana bilgisayar adlarıyla eşleştirir.
     * Bu dillerin URL'leri mutlak olacaktır (örneğin, https://intlayer.cn/).
     * Alan adı dili ima eder, bu nedenle yola herhangi bir dil öneki eklenmez.
     * Varsayılan: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * İçerik dosyalarını bulma ve işleme ayarları.
   */
  content: {
    /**
     * Sözlükler için taranacak dosya uzantıları.
     * Varsayılan: ['.content.ts', '.content.js', '.content.json', vb.]
     */
    fileExtensions: [".content.ts", ".content.js", ".content.json"],

    /**
     * .content dosyalarının bulunduğu dizinler.
     * Varsayılan: ["."]
     */
    contentDir: ["src"],

    /**
     * Kaynak kodun bulunduğu dizin.
     * Derleme optimizasyonu ve kod dönüşümü için kullanılır.
     * Varsayılan: ["."]
     */
    codeDir: ["src"],

    /**
     * Taramadan hariç tutulacak kalıplar.
     * Varsayılan: ['node_modules', '.intlayer', vb.]
     */
    excludedPath: ["node_modules"],

    /**
     * Geliştirme sırasında değişikliklerin izlenip izlenmeyeceği ve sözlüklerin yeniden oluşturulup oluşturulmayacağı.
     * Varsayılan: Geliştirmede true
     */
    watch: true,

    /**
     * Yeni oluşturulan / güncellenen .content dosyalarını biçimlendirmek için komut.
     */
    formatCommand: 'npx prettier --write "{{file}}"',
  },

  /**
   * Projeyi Intlayer platformuna bağlayan kimlik bilgileri.
   */
  auth: {
    /**
     * Kaynak doğrulaması için uygulamanızın URL'si.
     * Varsayılan: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Görsel Editör yapılandırması.
   */
  editor: {
    /**
     * Görsel editörün etkin olup olmadığı.
     * Varsayılan: false
     */
    enabled: true,

    /**
     * Yerel editör sunucusu için port.
     * Varsayılan: 8000
     */
    port: 8000,

    /**
     * Editör için genel URL.
     * Varsayılan: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Intlayer CMS yapılandırması.
   */
  cms: {
    /**
     * Intlayer CMS URL'si.
     * Varsayılan: "https://app.intlayer.org"
     */
    url: "https://app.intlayer.org",

    /**
     * Arka uç API URL'si.
     * Varsayılan: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",
  },

  /**
   * Live Sync yapılandırması.
   */
  liveSync: {
    /**
     * Gerçek zamanlı içerik senkronizasyonunun etkinleştirilip etkinleştirilmeyeceği.
     * Varsayılan: false
     */
    enabled: true,
  },

  /**
   * Analitik (analytics) yapılandırması.
   */
  analytics: {
    /**
     * Analitik toplamanın etkin olup olmadığı (sayfa görüntülemeleri, içerik gösterimleri, A/B olayları).
     * `@intlayer/analytics` paketinin kurulu olması ve atıflandırma (attribution) için `auth.clientId` ayarlanmış olması gerekir.
     * Varsayılan: true
     */
    enabled: true,

    /**
     * Backend'e otomatik toplu gönderimler arasındaki milisaniye.
     * Varsayılan: 20000
     */
    flushInterval: 20000,

    /**
     * Kaydedilecek oturumların oranı, 0 (hiçbiri) ile 1 (tümü) arasında.
     * Varsayılan: 1
     */
    sampleRate: 1,
  },

  /**
   * Yapay zeka destekli çeviri ve oluşturma ayarları.
   */
  ai: {
    /**
     * Kullanılacak yapay zeka sağlayıcısı.
     * Seçenekler: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Varsayılan: 'openai'
     */
    provider: "openai",

    /**
     * Seçilen sağlayıcıdan kullanılacak model.
     */
    model: "gpt-5.6-terra",

    /**
     * Sağlayıcının API anahtarı.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Çeviri oluştururken yapay zekaya rehberlik edecek küresel bağlam.
     */
    applicationContext: "Bu bir seyahat rezervasyon uygulamasıdır.",

    /**
     * Yapay zeka API'si için temel URL.
     */
    baseURL: "http://localhost:3000",

    /**
     * Veri Serileştirme
     *
     * Seçenekler:
     * - "json": Varsayılan, güvenilir; daha fazla token tüketir.
     * - "toon": Daha az token, JSON kadar tutarlı değil.
     *
     * Varsayılan: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Derleme ve optimizasyon ayarları.
   */
  build: {
    /**
     * Derleme yürütme modu.
     * - "auto": Uygulama derlemesi sırasında otomatik derleme.
     * - "manual": Açık bir derleme komutu gerektirir.
     * Varsayılan: "auto"
     */
    mode: "auto",

    /**
     * Kullanılmayan sözlükleri kaldırarak final paketinin optimize edilip edilmeyeceği.
     * Varsayılan: Üretimde true
     */
    optimize: true,

    /**
     * Demet boyutunu azaltmak için sözlükleri küçültün (Minify).
     * Varsayılan: false
     *
     * Not:
     * - `optimize` devre dışı bırakılırsa bu seçenek yoksayılır.
     * - `editor.enabled` true ise bu seçenek yoksayılır.
     */
    minify: true,

    /**
     * Sözlüklerdeki kullanılmayan anahtarları temizleyin (Purge).
     * Varsayılan: false
     *
     * Not:
     * - `optimize` devre dışı bırakılırsa bu seçenek yoksayılır.
     */
    purge: true,

    /**
     * Yerel ayara özgü sözlük parçalarını, onları kullanan kod bölme sınırına göre
     * grupla; böylece geç yüklenen bir sayfa içeriğini tek istekte alır.
     * Varsayılan: true
     *
     * Not:
     * - Yalnızca `importMode: 'dynamic'` kullanan sözlükler için geçerlidir.
     */
    chunkGrouping: true,

    /**
     * Bir sözlüğü, onu kullanan parça render edildikten sonra getirmek yerine o
     * parçayla birlikte yükle. Okumalar askıya alınmak yerine eşzamanlı render
     * edilir, böylece gezinme sırasında artık yükleme durumu görünmez.
     * Varsayılan: true
     *
     * Not:
     * - Yalnızca çözümlenen yerel ayar beklenir, bu nedenle sayfa yalnızca
     *   gösterdiği dili indirir.
     */
    dictionariesPreload: true,

    /**
     * Oluşturulan sözlük dosyaları için çıktı formatı.
     * Varsayılan: ['cjs', 'esm']
     */
    outputFormat: ["cjs", "esm"],

    /**
     * Derlemenin TypeScript türlerini kontrol edip etmeyeceği.
     * Varsayılan: false
     */
    checkTypes: false,
  },

  /**
   * Logger yapılandırması.
   */
  log: {
    /**
     * Günlük kaydı seviyesi.
     * - "default": Standart günlük kaydı.
     * - "verbose": Ayrıntılı hata ayıklama günlüğü.
     * - "disabled": Günlük kaydı yok.
     * Varsayılan: "default"
     */
    mode: "default",

    /**
     * Tüm günlük mesajları için önek.
     * Varsayılan: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Sistem Yapılandırması (Gelişmiş Kullanım Durumları)
   */
  system: {
    /**
     * Yerelleştirilmiş sözlükleri saklamak için dizin.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Modül genişletme (module augmentation) dizini.
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Birleştirilmemiş sözlükleri saklamak için dizin.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Sözlük türlerini saklamak için dizin.
     */
    typesDir: ".intlayer/types",

    /**
     * Ana uygulama dosyalarının saklandığı dizin.
     */
    mainDir: ".intlayer/main",

    /**
     * Yapılandırma dosyalarının saklandığı dizin.
     */
    configDir: ".intlayer/config",

    /**
     * Önbellek dosyalarının saklandığı dizin.
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Derleyici Yapılandırması (Gelişmiş Kullanım Durumları)
   */
  compiler: {
    /**
     * Derleyicinin etkin olup olmayacağı.
     *
     * - false: Derleyiciyi devre dışı bırak.
     * - true: Derleyiciyi etkinleştir.
     * - "build-only": Başlangıç sürelerini hızlandırmak için geliştirme sırasında derleyiciyi atla.
     *
     * Varsayılan: false
     */
    enabled: true,

    /**
     * Çıktı dosyaları için yolu belirler. `outputDir` yerine geçer.
     *
     * - `./` yolları bileşen dizinine göre çözümlenir.
     * - `/` yolları proje köküne (`baseDir`) göre çözümlenir.
     *
     * - Yol içinde `{{locale}}` değişkeninin bulunması, dile göre ayrı sözlükler oluşturulmasını tetikler.
     *
     * Örnek:
     * ```ts
     * {
     *   // Bileşenin yanında çok dilli .content.ts dosyaları oluştur
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Şablon dizesi kullanarak eşdeğer
     * }
     * ```
     *
     * ```ts
     * {
     *   // Proje kökünde dile göre merkezileştirilmiş JSON'lar oluştur
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Şablon dizesi kullanarak eşdeğer
     * }
     * ```
     *
     * Değişken Listesi:
     *   - `fileName`: Dosya adı.
     *   - `key`: İçerik anahtarı.
     *   - `locale`: İçerik dili (locale).
     *   - `extension`: Dosya uzantısı.
     *   - `componentFileName`: Bileşen dosya adı.
     *   - `componentExtension`: Bileşen dosya uzantısı.
     *   - `format`: Sözlük formatı.
     *   - `componentFormat`: Bileşen sözlük formatı.
     *   - `componentDirPath`: Bileşen dizin yolu.
     */
    output: ({ locale, key }) => `compiler/${locale}/${key}.json`,

    /**
     * Dönüştürüldükten sonra bileşenlerin kaydedilip kaydedilmeyeceği.
     * Bu sayede derleyici uygulamayı dönüştürmek için yalnızca bir kez çalıştırılabilir ve ardından kaldırılabilir.
     */
    saveComponents: false,

    /**
     * Oluşturulan dosyaya yalnızca içeriği ekle. Dile göre i18next veya ICU MessageFormat JSON çıktıları için yararlıdır.
     */
    noMetadata: false,

    /**
     * Sözlük anahtar öneki
     */
    dictionaryKeyPrefix: "", // Çıkarılan sözlük anahtarları için isteğe bağlı önek ekleyin
  },

  /**
   * Sözlüklerin içeriğini doğrulamak için özel şemalar.
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
  },

  /**
   * Sözlük yapılandırması.
   */
  dictionary: {
    /**
     * Sözlüklerin nasıl içe aktarıldığını kontrol eder.
     * - "static": Derleme zamanında statik olarak içe aktarılır.
     * - "dynamic": Suspense kullanılarak dinamik olarak içe aktarılır.
     * - "fetch": Canlı senkronizasyon API'si aracılığıyla dinamik olarak alınır.
     */
    importMode: "static",

    /**
     * Projedeki tüm sözlükler için varsayılan mesaj biçimi.
     * - 'intlayer': Yerel intlayer biçimi (varsayılan).
     * - 'icu': ICU mesaj biçimi.
     * - 'i18next': i18next biçimi.
     * - 'vue-i18n': Vue I18n biçimi.
     * - 'po': GNU Gettext PO biçimi.
     */
    format: "icu",
  },

  /**
   * Eklenti yapılandırması.
   */
  plugins: [
    syncJSON({
      format: "icu",
      source: ({ locale }) => `./messages/${locale}.json`,
    }),
  ],
};

export default config;
````

## Yapılandırma Referansı

Aşağıdaki bölümler Intlayer için mevcut olan çeşitli yapılandırma ayarlarını açıklamaktadır.

### Uluslararasılaştırma Yapılandırması

Mevcut diller ve uygulama için varsayılan dil de dahil olmak üzere uluslararasılaştırma ile ilgili ayarları tanımlar.

| Alan              | Açıklama                                                                             | Tür        | Varsayılan          | Örnek                | Not                                                                                                                                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------ | ---------- | ------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | Uygulamada desteklenen dillerin listesi.                                             | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                    |
| `requiredLocales` | Uygulamada gerekli olan dillerin listesi.                                            | `string[]` | `[]`                | `[]`                 | • Boşsa, `strict` modda tüm diller gereklidir.<br/>• Gerekli dillerin `locales` alanında da tanımlandığından emin olun.                                                                                                                                                                            |
| `strictMode`      | TypeScript kullanarak uluslararasılaştırılmış içeriğin sağlam uygulamalarını sağlar. | `string`   | `'inclusive'`       |                      | • `"strict"` ise: `t` fonksiyonu bildirilen her dilin tanımlanmış olmasını gerektirir - eksikse veya bildirilmemişse hata verir.<br/>• `"inclusive"` ise: Eksik diller için uyarı verir ancak bildirilmeyenlerin kullanımına izin verir.<br/>• `"loose"` ise: Mevcut herhangi bir dili kabul eder. |
| `defaultLocale`   | İstenen dil bulunamadığında geri dönüş olarak kullanılan varsayılan dil.             | `string`   | `Locales.ENGLISH`   | `'en'`               | URL'de, tanımlama bilgisinde (cookie) veya üstbilgide (header) belirtilmediğinde dili belirlemek için kullanılır.                                                                                                                                                                                  |

### Kimlik Doğrulama Yapılandırması

Projeyi Intlayer platformuna (CMS, Live Sync, Intlayer Database, analytics) bağlayan kimlik bilgilerini ve uygulamanın URL'sini tanımlar.

| Alan             | Açıklama                                                                                                                                                                                           | Tür                               | Varsayılan  | Örnek                                                                                           | Not                                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `clientId`       | intlayer paketlerinin oAuth2 üzerinden arka uç ile kimlik doğrulaması yapmasına olanak tanır. Erişim belirteci almak için [intlayer.org/project](https://app.intlayer.org/project) adresine gidin. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Gizli tutulmalıdır; ortam değişkenlerinde saklayın.                                                                                              |
| `clientSecret`   | intlayer paketlerinin oAuth2 üzerinden arka uç ile kimlik doğrulaması yapmasına olanak tanır. Erişim belirteci almak için [intlayer.org/project](https://app.intlayer.org/project) adresine gidin. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Gizli tutulmalıdır; ortam değişkenlerinde saklayın.                                                                                              |
| `applicationURL` | Uygulamanın URL'si.                                                                                                                                                                                | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Güvenlik nedeniyle editörün kaynağını kısıtlamak için kullanılır.<br/>• `'*'` olarak ayarlanırsa, editöre herhangi bir kaynaktan erişilebilir. |

### Editör Yapılandırması

Sunucu portu ve etkinleştirme durumu dahil olmak üzere yerleşik görsel editör ayarlarını tanımlar.

| Alan      | Açıklama                                                  | Tür       | Varsayılan                | Örnek                                                                                           | Not                                                                                                                                                                                                                                        |
| --------- | --------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `enabled` | Uygulamanın görsel editörle etkileşime girip girmeyeceği. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • `false` ise editör uygulama ile etkileşime giremez.<br/>• Belirli ortamlar için devre dışı bırakmak güvenliği artırır.                                                                                                                   |
| `port`    | Görsel editör sunucusu tarafından kullanılan port.        | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                            |
| `url`     | Editör sunucusunun URL'si.                                | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Uygulama ile etkileşime girebilecek kaynakları kısıtlamak için kullanılır.<br/>• `'*'` olarak ayarlanırsa, herhangi bir kaynaktan erişilebilir.<br/>• Port değiştirilirse veya editör farklı bir alanda barındırılıyorsa ayarlanmalıdır. |

### CMS Yapılandırması

Intlayer CMS'in nerede çalıştığını ve sözlüklerinin yerel sözlüklerle nasıl birleştirildiğini tanımlar.

| Alan                         | Açıklama                                                                              | Tür       | Varsayılan                   | Örnek                        | Not                                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------- | --------- | ---------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | CMS sözlüklerini build sırasında yükler.                                              | `boolean` | `true`                       | `false`                      | `auth.clientId` ve `auth.clientSecret` gerektirir.                                                                               |
| `url`                        | Intlayer CMS URL'si.                                                                  | `string`  | `'https://app.intlayer.org'` | `'https://app.intlayer.org'` |                                                                                                                                  |
| `backendURL`                 | Arka uç sunucusunun URL'si.                                                           | `string`  | `https://back.intlayer.org`  | `http://localhost:4000`      |                                                                                                                                  |
| `dictionaryPriorityStrategy` | Hem yerel hem de uzak sözlükler mevcut olduğunda sözlüklere öncelik verme stratejisi. | `string`  | `'local_first'`              | `'distant_first'`            | • `'distant_first'`: uzak sözlüklere yerellere göre öncelik verir.<br/>• `'local_first'`: yerellere uzaklara göre öncelik verir. |

### Live Sync Yapılandırması

CMS değişikliklerini rebuild olmadan çalışan uygulamalara gönderen Live Sync'i tanımlar. Bkz. [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md).

| Alan      | Açıklama                                                                                                                                   | Tür       | Varsayılan                      | Örnek                     | Not                                                                                                                                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | CMS <br/> Görsel Editör <br/> Arka Uç'ta bir değişiklik algılandığında uygulama sunucusunun içeriği anında yeniden yükleyip yüklemeyeceği. | `boolean` | `false`                         | `true`                    | • Bir sözlük eklendiğinde/güncellendiğinde uygulama sayfa içeriğini yeniler.<br/>• Live Sync, içeriği başka bir sunucuya taşır ve bu performansı biraz etkileyebilir.<br/>• Her ikisinin de aynı makinede barındırılması önerilir. |
| `port`    | `intlayer live` portsuz başlatıldığında (proxy yok) dinlediği port.                                                                        | `number`  | `url` portu, yoksa `4000`       | `4000`                    |                                                                                                                                                                                                                                    |
| `url`     | `intlayer live` origin'i, path olmadan. Live rotaları her zaman `/_intlayer` altındadır.                                                   | `string`  | `undefined` (sayfanın origin'i) | `'http://localhost:4000'` | • Proxy modunda (`intlayer live 3000:4143`) ayarlamayın.<br/>• `intlayer live` kendi portunda çalışıyorsa ve React Native için ayarlayın.                                                                                          |

### Analitik Yapılandırması (Analytics)

Intlayer analitiğiyle ilgili ayarları tanımlar: kullanıcılara gerçekten gösterilen içeriğin (sayfa görüntülemeleri, içerik gösterimleri) toplanması ve içerik üzerinde A/B testinin desteklenmesi.

Analitik opt-out'tur: varsayılan olarak etkindir ve [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md) paketi kurulur kurulmaz **ve** atıflandırma için bir proje anahtarı (`auth.clientId`) yapılandırıldığı anda veri toplamaya başlar. `analytics.enabled` değerini `false` yapın, ya da paketi kurmayın, analitik entegrasyonunun tamamı uygulama paketinizden kaldırılır (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md)

| Alan            | Açıklama                                                                                     | Tür       | Varsayılan | Örnek   | Not                                                                                                                                                                               |
| --------------- | -------------------------------------------------------------------------------------------- | --------- | ---------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | Analitik toplamayı etkinleştirir (sayfa görüntülemeleri, içerik gösterimleri, A/B olayları). | `boolean` | `true`     | `false` | `@intlayer/analytics` paketinin kurulu olması ve atıflandırma için `auth.clientId` ayarlanmış olması gerekir; aksi takdirde `enabled` `true` olsa bile analitik devre dışı kalır. |
| `flushInterval` | Backend'e otomatik toplu gönderimler arasındaki milisaniye.                                  | `number`  | `20000`    | `10000` |                                                                                                                                                                                   |
| `sampleRate`    | Kaydedilecek oturumların oranı, `0` (hiçbiri) ile `1` (tümü) arasında.                       | `number`  | `1`        | `0.5`   | Örnekleme oturum başına belirlenimlidir, bu nedenle kaydedilen bir oturum tüm olaylarını raporlar (kısmi huniler olmaz).                                                          |

### Yönlendirme Yapılandırması

URL yapısı, dil saklama ve ara yazılım yönetimi dahil olmak üzere yönlendirme davranışını kontrol eden ayarlar.

| Alan          | Açıklama                                                                                                                                                                                              | Tür                                                                                                                                                                                                          | Varsayılan             | Örnek                                                                                                                                                                                       | Not                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | Dil yönetimi için URL yönlendirme modu.                                                                                                                                                               | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) veya `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: dil başka yollarla yönetilir. `'search-params'`: `/dashboard?locale=fr` | Tanımlama bilgisi (cookie) veya dil saklama yönetimini etkilemez.                                                                                                                                                                                                                                                                                                                            |
| `enableProxy` | Intlayer yerel ayar yönlendirme proxy'sini (middleware) etkinleştirir.                                                                                                                                | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                      | • Ayarlanmamış (auto): dev ve preview sunucuları çerezlerde/başlıklarda saklanan yerel ayarı yönlendirme kaynağı olarak yok sayar; önekler, kalıcılık ve `Accept-Language` tespiti yine geçerlidir. Üretimde `true` gibi davranır.<br/>• `true`: her yerde tam davranış.<br/>• `false`: yerel ayar yönlendirmesi yok. Next.js’te `intlayerProxy` middleware’i devre dışı geçiş haline gelir. |
| `storage`     | İstemcide dilin saklanması için yapılandırma.                                                                                                                                                         | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                          | Aşağıdaki Saklama Seçenekleri tablosuna bakın.                                                                                                                                                                                                                                                                                                                                               |
| `basePath`    | Uygulama URL'leri için temel yol.                                                                                                                                                                     | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                 | Uygulama `https://example.com/my-app` adresindeyse, basePath `'/my-app'` olur ve URL'ler `https://example.com/my-app/en` şekline dönüşür.                                                                                                                                                                                                                                                    |
| `rewrite`     | Belirli yollar için varsayılan yönlendirme modunu geçersiz kılan özel URL yeniden yazma kuralları. Dinamik `[param]` parametrelerini destekler.                                                       | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Aşağıdaki örneğe bakın                                                                                                                                                                      | • Yeniden yazma kuralları `mode` üzerinde önceliğe sahiptir.<br/>• Next.js ve Vite ile çalışır.<br/>• `getLocalizedUrl()` eşleşen kuralları otomatik olarak uygular.<br/>• Şuna bakın: [Özel URL Yeniden Yazmaları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_url_rewrites.md).                                                                                   |
| `domains`     | Alan adı tabanlı yönlendirme için dilleri alan adı ana bilgisayar adlarıyla eşleştirir. Ayarlandığında, o dilin URL'leri bu alan adını temel (mutlak URL) olarak kullanır ve yola dil öneki eklenmez. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                 | • Ana bilgisayar adına dahil edilmediğinde varsayılan protokol `https://`'dir.<br/>• Alan adının kendisi dili tanımladığı için `/zh/` öneki eklenmez.<br/>• `getLocalizedUrl('/', 'zh')`, `https://intlayer.zh/` döndürür.                                                                                                                                                                   |

**`rewrite` Örneği**:

```typescript
routing: {
  mode: "prefix-no-default", // Geri dönüş stratejisi
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### Saklama Seçenekleri

| Değer              | Not                                                                                                                                                                                                            | Açıklama                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `'cookie'`         | • GDPR uyumluluğu için uygun kullanıcı onayını aldığınızdan emin olun.<br/>• `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`) aracılığıyla özelleştirilebilir. | Dili tanımlama bilgilerinde (cookies) saklar - hem istemci hem de sunucu tarafından erişilebilir. |
| `'localStorage'`   | • Açıkça silinmedikçe süresi dolmaz.<br/>• Intlayer proxy'si buna erişemez.<br/>• `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`) aracılığıyla özelleştirilebilir.                     | Dili tarayıcıda süresiz olarak saklar - sadece istemci tarafı.                                    |
| `'sessionStorage'` | • Sekme/pencere kapatıldığında silinir.<br/>• Intlayer proxy'si buna erişemez.<br/>• `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`) aracılığıyla özelleştirilebilir.                | Dili sayfa oturumu süresince saklar - sadece istemci tarafı.                                      |
| `'header'`         | • API çağrıları için yararlıdır.<br/>• İstemci tarafı buna erişemez.<br/>• `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`) aracılığıyla özelleştirilebilir.                                  | Dili HTTP üstbilgileri (headers) üzerinden aktarır - sadece sunucu tarafı.                        |

#### Tanımlama Bilgisi (Cookie) Nitelikleri

Tanımlama bilgisi saklama alanını kullanırken, ek nitelikler yapılandırabilirsiniz:

| Alan       | Açıklama                                                                                                                                       | Tür                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `name`     | Tanımlama bilgisi adı. Varsayılan: `'INTLAYER_LOCALE'`                                                                                         | `string`                                              |
| `domain`   | Tanımlama bilgisi alanı. Varsayılan: `undefined`                                                                                               | `string`                                              |
| `path`     | Tanımlama bilgisi yolu. Varsayılan: `undefined`                                                                                                | `string`                                              |
| `secure`   | HTTPS gerektirir. Varsayılan: `undefined`                                                                                                      | `boolean`                                             |
| `httpOnly` | HTTP-only bayrağı. Varsayılan: `undefined`                                                                                                     | `boolean`                                             |
| `sameSite` | SameSite politikası.                                                                                                                           | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | Sayı, oluşturulmasından itibaren günleri temsil eder; tarih (veya ISO tarih dizesi) mutlak bir son kullanma tarihidir. Varsayılan: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | Oluşturulmasından itibaren saniye cinsinden ömrü. `expires` seçeneğinden önceliklidir. Varsayılan: `undefined`                                 | `number`                                              |

#### Saklama Nitelikleri

localStorage veya sessionStorage kullanırken:

| Alan   | Açıklama                                              | Tür                                              |
| ------ | ----------------------------------------------------- | ------------------------------------------------ |
| `type` | Saklama türü.                                         | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | Saklama anahtarı adı. Varsayılan: `'INTLAYER_LOCALE'` | `string`                                         |

#### Yapılandırma Örnekleri

İşte yeni v7 yönlendirme yapısı için bazı yaygın yapılandırma örnekleri:

**Temel Yapılandırma (Varsayılan)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**GDPR Uyumlu Yapılandırma**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**Arama Parametresi Modu**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Özel Saklama ile Öneksiz Mod**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**Dinamik Rotalar ile Özel URL Yeniden Yazma**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Yeniden yazılmayan yollar için geri dönüş
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### İçerik Yapılandırması

Dizin adları, dosya uzantıları ve türetilmiş yapılandırmalar dahil olmak üzere uygulama içindeki içeriğin nasıl yönetileceği ile ilgili ayarlar.

| Alan             | Açıklama                                                                                                           | Tür        | Varsayılan                                                                                                                                                                                                                                    | Örnek                                                                                                                                                                                                                                                  | Not                                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------ | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `watch`          | Intlayer'ın sözlükleri yeniden oluşturmak için içerik bildirim dosyalarındaki değişiklikleri izleyip izlemeyeceği. | `boolean`  | `true`                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                        |                                                                                                                                                                                    |
| `fileExtensions` | Sözlükleri derlerken taranacak dosya uzantıları.                                                                   | `string[]` | `['.content.ts', '.content.js', '.content.cjs', '.content.mjs', '.content.json', '.content.json5', '.content.jsonc', '.content.tsx', '.content.jsx']`                                                                                         | `['.data.ts', '.data.js', '.data.json']`                                                                                                                                                                                                               | Özelleştirme çatışmaları önlemeye yardımcı olabilir.                                                                                                                               |
| `contentDir`     | İçerik tanımlama dosyalarının (`.content.*`) saklandığı dizin yolu.                                                | `string[]` | `['.']`                                                                                                                                                                                                                                       | `['src', '../../ui-library', require.resolve("@my-package/content"), '@my-package/content']`                                                                                                                                                           | İçerik dosyalarını izlemek ve sözlükleri yeniden oluşturmak için kullanılır.                                                                                                       |
| `codeDir`        | Kodun saklandığı temel dizine göre dizin yolu.                                                                     | `string[]` | `['.']`                                                                                                                                                                                                                                       | `['src', '../../ui-library']`                                                                                                                                                                                                                          | • Dönüşüm (budama, optimizasyon) için kod dosyalarını izlemek için kullanılır.<br/>• `contentDir`den ayırmak performansı artırabilir.                                              |
| `excludedPath`   | İçerik aramasından ve kod taramasından hariç tutulan glob kalıpları.                                               | `string[]` | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.expo/**', '**/.vercel/**', '**/.turbo/**', '**/.tanstack/**', '**/.output/**', '**/.svelte-kit/**', '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']`                                                                                                                                                                                                             | • Eşleşen dosyalar içerik tanımlama dosyası olarak okunmaz.<br/>• VS Code eklentisi bu dosyalardan içerik çıkarmayı önermez.<br/>• Ayarlandığında varsayılan listenin yerini alır. |
| `formatCommand`  | Intlayer onları yerel olarak yazarken içerik dosyalarını biçimlendirme komutu.                                     | `string`   | `undefined`                                                                                                                                                                                                                                   | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` dosya yolu ile değiştirilecektir.<br/>• Tanımlanmazsa, Intlayer bunu otomatik olarak algılar (prettier, biome, eslint'i test eder).                                   |

### Sistem Yapılandırması

Intlayer'ın iç yolları ve çıktı sonuçlarıyla ilgili ayarlar. Bu ayarlar tipik olarak dahili olup kullanıcı tarafından değiştirilmesi gerekmez.

| Alan                      | Açıklama                                                                   | Tür      | Varsayılan                        | Örnek                | Not                                                          |
| ------------------------- | -------------------------------------------------------------------------- | -------- | --------------------------------- | -------------------- | ------------------------------------------------------------ |
| `baseDir`                 | Proje için temel dizin.                                                    | `string` | `process.cwd()`                   | `'/path/to/project'` | Tüm Intlayer ile ilgili dizinleri çözmek için kullanılır.    |
| `dictionariesDir`         | Yerelleştirme sözlüklerinin depolanması için dizin yolu.                   | `string` | `'.intlayer/dictionary'`          |                      |                                                              |
| `moduleAugmentationDir`   | Modül artırması için dizin, daha iyi IDE önerileri ve tür kontrolü sağlar. | `string` | `'.intlayer/types'`               | `'intlayer-types'`   | Bunu `tsconfig.json` dosyasına dahil ettiğinizden emin olun. |
| `unmergedDictionariesDir` | Birleştirilmemiş sözlükleri depolamak için dizin.                          | `string` | `'.intlayer/unmerged_dictionary'` |                      |                                                              |
| `typesDir`                | Sözlük türlerini depolamak için dizin.                                     | `string` | `'.intlayer/types'`               |                      |                                                              |
| `mainDir`                 | Ana uygulama dosyalarının depolandığı dizin.                               | `string` | `'.intlayer/main'`                |                      |                                                              |
| `configDir`               | Yapılandırma dosyalarının depolandığı dizin.                               | `string` | `'.intlayer/config'`              |                      |                                                              |
| `cacheDir`                | Önbellek dosyalarının depolandığı dizin.                                   | `string` | `'.intlayer/cache'`               |                      |                                                              |

### Sözlük Yapılandırması

Otomatik doldurma davranışı ve içerik oluşturma dahil olmak üzere sözlük işlemlerini kontrol eden parametreler.

Bu sözlük yapılandırması iki ana amaca hizmet eder:

1. **Varsayılan Değerler**: İçerik bildirimi dosyaları oluştururken varsayılan değerler tanımlayın
2. **Fallback Davranışı**: Belirli alanlar tanımlanmadığında geri dönüş değerleri sağlayarak sözlük işlemi davranışını küresel olarak tanımlamanıza izin verin

İçerik bildirim dosyaları ve yapılandırma değerlerinin nasıl uygulandığı hakkında daha fazla bilgi için [İçerik Dosyası Belgesi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bölümüne bakın.

- [İçerik Dosyası Belgesi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

| Alan                        | Açıklama                                                                                                                                                                    | Tür                                                                                                             | Varsayılan           | Örnek                                                                                       | Not                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fill`                      | Otomatik doldurma (yapay zeka çevirisi) çıktı dosyalarının nasıl oluşturulacağını kontrol eder.                                                                             | `boolean` &#124; <br/> `FilePathPattern` &#124; <br/> `Partial<Record<Locale, boolean &#124; FilePathPattern>>` | `true`               | `{ en: '/locales/en/{{key}}.json', fr: ({ key }) => '/locales/fr/${key}.json', es: false }` | • `true`: varsayılan yol (kaynakla aynı dosya).<br/>• `false`: devredışı.<br/>• Dize/fonksiyon kalıbı dil başına dosyalar oluşturur.<br/>• Dil başına nesne: her dil kendi kalıbına karşılık gelir; `false` o dili yok sayar.<br/>• `{{locale}}` eklemek dil başına oluşturmayı tetikler.<br/>• Sözlük düzeyindeki `fill` her zaman bu genel ayardan önceliklidir.                                                                     |
| `description`               | Editörün ve CMS'in sözlüğün amacını anlamasına yardımcı olur. Yapay zeka destekli çeviri oluşturma için bağlam olarak da kullanılır.                                        | `string`                                                                                                        | `undefined`          | `'Kullanıcı profili bölümü'`                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `locale`                    | Sözlüğü dil başına bir formata dönüştürür. Bildirilen her alan bir çeviri düğümü olur. Yoksa, sözlük çok dilli olarak kabul edilir.                                         | `LocalesValues`                                                                                                 | `undefined`          | `'en'`                                                                                      | Birden fazla dil için çeviriler içermek yerine sözlük belirli bir dil için olduğunda bunu kullanın.                                                                                                                                                                                                                                                                                                                                    |
| `contentAutoTransformation` | İçerik dizelerini otomatik olarak tiplendirilmiş düğümlere (markdown, HTML veya ekleme) dönüştürür.                                                                         | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                            | `false`              | `true`                                                                                      | • Markdown : `### Title` → `md('### Title')`.<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`.<br/>• Ekleme : `Merhaba {{name}}` → `insert('Merhaba {{name}}')`.                                                                                                                                                                                                                                                          |
| `location`                  | Sözlük dosyalarının nerede saklandığını ve CMS ile nasıl senkronize edildiğini belirtir.                                                                                    | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`         | `'local'`            | `'hybrid'`                                                                                  | • `'local'`: sadece yerel olarak yönetilir.<br/>• `'remote'`: sadece uzaktan yönetilir (CMS).<br/>• `'hybrid'`: hem yerel hem de uzaktan yönetilir.<br/>• `'plugin'` veya özel dize: bir eklenti veya özel bir kaynak tarafından yönetilir.                                                                                                                                                                                            |
| `importMode`                | Sözlüklerin nasıl içe aktarılacağını kontrol eder.                                                                                                                          | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                                      | `'static'`           | `'dynamic'`                                                                                 | • `'static'`: statik olarak içe aktarılır.<br/>• `'dynamic'`: Suspense kullanılarak dinamik olarak içe aktarılır.<br/>• `'fetch'`: Live Sync API aracılığıyla getirilir; başarısız olursa `'dynamic'`e geri döner.<br/>• `@intlayer/babel` ve `@intlayer/swc` eklentilerini gerektirir.<br/>• Anahtarlar statik olarak bildirilmelidir.<br/>• `optimize` kapalıysa yok sayılır.<br/>• `getIntlayer`, `getDictionary` vb.'ni etkilemez. |
| `format`                    | Projedeki tüm sözlükler için varsayılan mesaj biçimi.                                                                                                                       | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'`        | `'intlayer'`         | `'icu'`                                                                                     | • `'intlayer'`: Yerel intlayer biçimi.<br/>• `'icu'`: ICU mesaj biçimi.<br/>• `'i18next'`: i18next biçimi.<br/>• `'vue-i18n'`: Vue I18n biçimi.<br/>• `'po'`: GNU Gettext PO biçimi.                                                                                                                                                                                                                                                   |
| `priority`                  | Sözlüğün önceliği. Sözlükler arasındaki çatışmaları çözerken yüksek değerler düşük değerleri yener.                                                                         | `number`                                                                                                        | `undefined`          | `1`                                                                                         |                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `live`                      | Kullanımdan kaldırıldı - bunun yerine `importMode: 'fetch'` kullanın. Sözlük içeriğinin Live Sync API aracılığıyla dinamik olarak getirilip getirilmeyeceğini belirtiyordu. | `boolean`                                                                                                       | `undefined`          |                                                                                             | v8.0.0'da `importMode: 'fetch'` olarak yeniden adlandırıldı.                                                                                                                                                                                                                                                                                                                                                                           |
| `schema`                    | JSON şema doğrulaması için Intlayer tarafından otomatik olarak oluşturulur.                                                                                                 | `'https://intlayer.org/schema.json'`                                                                            | otomatik oluşturulur |                                                                                             | Manuel olarak düzenlemeyin.                                                                                                                                                                                                                                                                                                                                                                                                            |
| `title`                     | Editörde ve CMS'de sözlüğü tanımlamaya yardımcı olur.                                                                                                                       | `string`                                                                                                        | `undefined`          | `'Kullanıcı Profili'`                                                                       |                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tags`                      | Sözlükleri kategorize eder ve editör ile yapay zeka için bağlam veya talimatlar sağlar.                                                                                     | `string[]`                                                                                                      | `undefined`          | `['kullanıcı', 'profil']`                                                                   |                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `version`                   | Uzak sözlüğün sürümü; şu anda kullanılan sürümün izlenmesine yardımcı olur.                                                                                                 | `string`                                                                                                        | `undefined`          | `'1.0.0'`                                                                                   | • CMS'de yönetilebilir.<br/>• Yerel olarak düzenlemeyin.                                                                                                                                                                                                                                                                                                                                                                               |

**`fill` Örneği**:

```ts
dictionary: {
  fill: {
    en: "/locales/en/{{key}}.content.json",
    fr: ({ key }) => `/locales/fr/${key}.content.json`,
    es: false,
  },
};
```

### Logger Yapılandırması

Intlayer'dan gelen günlük çıkışını özelleştirmek için parametreler.

| Alan     | Açıklama                    | Tür                                                            | Varsayılan      | Örnek              | Not                                                                                                                           |
| -------- | --------------------------- | -------------------------------------------------------------- | --------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `mode`   | Logger modunu belirtir.     | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`        | • `'verbose'`: hata ayıklama için daha fazla bilgi günlüğe kaydeder.<br/>• `'disabled'`: logger'ı tamamen devre dışı bırakır. |
| `prefix` | Günlük mesajları için önek. | `string`                                                       | `'[intlayer] '` | `'[özel öneğim] '` |                                                                                                                               |

### Yapay Zeka (AI) Yapılandırması

Sağlayıcı, model ve API anahtarı dahil olmak üzere Intlayer'ın yapay zeka özelliklerini kontrol eden ayarlar.

Bir erişim anahtarı ile [Intlayer Dashboard](https://app.intlayer.org/project)'a kayıtlıysanız bu yapılandırma isteğe bağlıdır. Intlayer, ihtiyaçlarınız için en verimli ve uygun maliyetli yapay zeka çözümünü otomatik olarak yönetecektir. Varsayılan seçeneklerin kullanılması, Intlayer en ilgili modelleri kullanmak üzere sürekli güncellendiğinden daha iyi uzun vadeli bakılabilirlik sağlar.

Kendi API anahtarınızı veya belirli bir modeli kullanmayı tercih ederseniz, özel yapay zeka yapılandırmanızı tanımlayabilirsiniz.
Bu yapay zeka yapılandırması, Intlayer ortamınızda küresel olarak kullanılacaktır. CLI komutları, `fill` gibi komutlar için varsayılan olarak bu ayarları kullanacaktır; aynı şekilde SDK, Görsel Editör ve CMS de öyle. Komut parametreleri aracılığıyla belirli kullanım durumları için bu varsayılan değerleri geçersiz kılabilirsiniz.

Intlayer, maksimum esneklik için birden fazla yapay zeka sağlayıcısını destekler. Şu anda desteklenen sağlayıcılar şunlardır:

- **OpenAI** (Varsayılan)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| Alan                 | Açıklama                                                                                                                                    | Tür                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Varsayılan  | Örnek                                                         | Not                                                                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Intlayer yapay zeka özellikleri için kullanılacak sağlayıcı.                                                                                | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | Farklı sağlayıcılar farklı API anahtarları gerektirir ve farklı fiyatlandırmalara sahiptir.                                                                                                  |
| `model`              | Yapay zeka özellikleri için kullanılacak model.                                                                                             | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Yok         | `'gpt-5.6-terra'`                                             | Belirli model sağlayıcıya göre değişir.                                                                                                                                                      |
| `temperature`        | Yapay zeka yanıtlarının rastgeleliğini kontrol eder.                                                                                        | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Yok         | `0.1`                                                         | Daha yüksek sıcaklık = daha yaratıcı ve daha az tahmin edilebilir.                                                                                                                           |
| `apiKey`             | Seçilen sağlayıcı için API anahtarınız.                                                                                                     | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Yok         | `process.env.OPENAI_API_KEY`                                  | Gizli tutulmalıdır; ortam değişkenlerinde saklayın.                                                                                                                                          |
| `applicationContext` | Yapay zekanın daha doğru çeviriler üretmesine yardımcı olmak için uygulamanız hakkında ek bağlam (alan adı, hedef kitle, ton, terminoloji). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Yok         | `'Kendi uygulama bağlamım'`                                   | Kurallar eklemek için kullanılabilir (örneğin: `"URL'leri dönüştürmemelisiniz"`).                                                                                                            |
| `baseURL`            | Yapay zeka API'si için temel URL.                                                                                                           | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Yok         | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Yerel veya özel bir yapay zeka API uç noktasına işaret edebilir.                                                                                                                             |
| `dataSerialization`  | Yapay zeka özellikleri için veri serileştirme formatı.                                                                                      | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: varsayılan, güvenilir; daha fazla token kullanır.<br/>• `'toon'`: daha az token, daha az tutarlı.<br/>• Modele bağlam olarak ek parametreler iletilir (akıl yürütme çabası vb.). |

### Derleme (Build) Yapılandırması

Intlayer'ın uygulamanızın uluslararasılaştırılmasını nasıl optimize ettiğini ve derlediğini kontrol eden parametreler.

Derleme seçenekleri `@intlayer/babel` ve `@intlayer/swc` eklentileri için geçerlidir.

> Geliştirme modunda Intlayer, geliştirme deneyimini basitleştirmek için sözlükler için statik içe aktarmalar kullanır.

> Optimizasyon sırasında Intlayer, yığınlamayı (chunking) optimize etmek için sözlük çağrılarını değiştirecektir, böylece final paketi yalnızca gerçekte kullanılan sözlükleri içe aktaracaktır.

| Alan                  | Açıklama                                                                                                                           | Tür                              | Varsayılan                                                                                                                                                                        | Örnek                                                                         | Not                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Derleme modunu kontrol eder.                                                                                                       | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                    | • `'auto'`: uygulama derlemesi sırasında derleme otomatik olarak tetiklenir.<br/>• `'manual'`: yalnızca derleme komutu açıkça çağrıldığında yürütülür.<br/>• Sözlük derlemelerini devre dışı bırakmak için kullanılabilir (örneğin Node.js ortamlarında yürütmeyi durdurmak için).                                                                                                                                                                                                                                                                              |
| `optimize`            | Derlemenin optimize edilip edilmeyeceğini kontrol eder.                                                                            | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                       | • Tanımlanmazsa, optimizasyon framework derlemesinde (Vite/Next.js) tetiklenir.<br/>• `true` ise geliştirme modunda bile optimizasyonu zorlar.<br/>• `false` ise devre dışı bırakır.<br/>• Etkinse, yığınlamayı optimize etmek için sözlük çağrılarını yer değiştirir.<br/>• `@intlayer/babel` ve `@intlayer/swc` eklentilerini gerektirir.                                                                                                                                                                                                                     |
| `minify`              | Demet boyutunu azaltmak için sözlükleri küçültün (Minify).                                                                         | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | • Paketin küçültülüp küçültülmeyeceğini belirtir.<br/>• Varsayılan: Üretimde `true`.<br/>• `optimize` devre dışı bırakılırsa bu seçenek yoksayılır.<br/>• `editor.enabled` true ise bu seçenek yoksayılır.                                                                                                                                                                                                                                                                                                                                                      |
| `purge`               | Sözlüklerdeki kullanılmayan anahtarları temizleyin (Purge).                                                                        | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | • Paketin temizlenip temizlenmeyeceğini belirtir.<br/>• Varsayılan: Üretimde `true`.<br/>• `optimize` devre dışı bırakılırsa bu seçenek yoksayılır.                                                                                                                                                                                                                                                                                                                                                                                                             |
| `checkTypes`          | Derlemenin TypeScript türlerini kontrol edip etmeyeceğini ve hataları günlüğe kaydedip kaydetmeyeceğini belirtir.                  | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | Derleme sürecini yavaşlatabilir.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `chunkGrouping`       | Yerel ayara özgü sözlük parçalarının, onları kullanan kod bölme sınırına göre gruplanıp gruplanmayacağını belirtir.                | `boolean`                        | `true`                                                                                                                                                                            |                                                                               | • Gruplama olmadan, çok sayıda bileşenden oluşan bir sayfa sözlük başına bir istek gönderir.<br/>• Birden fazla sınırdan erişilen sözlükler paylaşılan bir parçaya taşınır, böylece hiçbir sayfa başka bir sayfanın içeriğini taşımaz.<br/>• Yalnızca `importMode: 'dynamic'` kullanan sözlükler için geçerlidir.<br/>• Yalnızca istemci derlemesi için ve yalnızca paketleme sırasında geçerlidir (geliştirme modunda değil).                                                                                                                                  |
| `dictionariesPreload` | Bir sözlüğün, onu kullanan parça render edildikten sonra getirilmek yerine o parçayla birlikte yüklenip yüklenmeyeceğini belirtir. | `boolean`                        | `true`                                                                                                                                                                            |                                                                               | • Oluşturulan giriş noktası gezinme yerel ayarını en üst düzeyde bekler, bu nedenle geç yüklenen bir rota, içeriği hazır olana kadar yüklenmiş sayılmaz.<br/>• Okumalar askıya alınmak yerine eşzamanlı render edilir, böylece gezinme sırasında artık yükleme durumu görünmez.<br/>• Yalnızca çözümlenen yerel ayar beklenir, bu nedenle sayfa yalnızca gösterdiği dili indirir.<br/>• Yalnızca istemci derlemesinde `importMode: 'dynamic'` kullanan sözlükler için geçerlidir.<br/>• Top-level await destekleyen bir paketleyici gerektirir (Vite, esbuild). |
| `outputFormat`        | Sözlüklerin çıktı formatını kontrol eder.                                                                                          | `('esm' &#124; 'cjs')[]`         | `['esm', 'cjs']`                                                                                                                                                                  | `['cjs']`                                                                     |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `traversePattern`     | Optimizasyon sırasında hangi dosyaların taranacağını tanımlayan kalıplar.                                                          | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']` | • Derleme performansını artırmak için optimizasyonu ilgili dosyalarla sınırlayın.<br/>• `optimize` kapalıysa yok sayılır.<br/>• Glob kalıplarını kullanır.                                                                                                                                                                                                                                                                                                                                                                                                      |

### Derleyici Yapılandırması

Sözlükleri doğrudan bileşenlerinizden çıkaran Intlayer derleyicisini kontrol eden ayarlar.

| Alan                    | Açıklama                                                                                                                                                                                                                                                                                                                 | Tür                                                                                                             | Varsayılan  | Örnek                                                                                                                                                    | Not                                                                                                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Sözlüklerin çıkarılması için derleyicinin etkinleştirilip etkinleştirilmeyeceği.                                                                                                                                                                                                                                         | `boolean` &#124; <br/> `'build-only'`                                                                           | `true`      | `'build-only'`                                                                                                                                           | `'build-only'`, başlangıç sürelerini hızlandırmak için geliştirme sırasında derleyiciyi atlar; yalnızca derleme komutlarında yürütülür.                                                              |
| `dictionaryKeyPrefix`   | Çıkarılan sözlük anahtarları için önek.                                                                                                                                                                                                                                                                                  | `string`                                                                                                        | `''`        | `'özel-önekim-'`                                                                                                                                         | Çatışmaları önlemek için (dosya adına dayalı) oluşturulan anahtara eklenir.                                                                                                                          |
| `saveComponents`        | Bileşenlerin dönüştürüldükten sonra kaydedilip kaydedilmeyeceği.                                                                                                                                                                                                                                                         | `boolean`                                                                                                       | `false`     |                                                                                                                                                          | • `true` ise, orijinal dosyaları dönüştürülmüş sürümleriyle değiştirir.<br/>• Derleyici bir çalıştırmadan sonra kaldırılabilir.                                                                      |
| `output`                | Çıktı dosyaları için yolu belirler. `outputDir` yerine geçer. Şablon değişkenlerini destekler: `{{fileName}}`, <br/> `{{key}}`, <br/> `{{locale}}`, <br/> `{{extension}}`, <br/> `{{componentFileName}}`, <br/> `{{componentExtension}}`, <br/> `{{format}}`, <br/> `{{componentFormat}}`, <br/> `{{componentDirPath}}`. | `boolean` &#124; <br/> `FilePathPattern` &#124; <br/> `Partial<Record<Locale, boolean &#124; FilePathPattern>>` | `undefined` | `'./{{fileName}}{{extension}}'` <br/> `'/locales/{{locale}}/{{key}}.json'` <br/> `{ en: ({ key }) => './locales/en/${key}.json', fr: '...', es: false }` | • `./` yolları bileşen dizinine göre çözümlenir.<br/>• `/` yolları köke göredir.<br/>• `{{locale}}` dil başına oluşturmayı tetikler.<br/>• Dil başına nesne notasyonunu destekler.                   |
| `noMetadata`            | `true` ise, derleyici sözlük meta verilerini (anahtar, içerik sarmalayıcı) çıktıdan çıkarır.                                                                                                                                                                                                                             | `boolean`                                                                                                       | `false`     | `false` → `{"key":"anahtarım","content":{"key":"değer"}}` <br/> `true` → `{"key":"değer"}`                                                               | • i18next veya ICU MessageFormat JSON çıktıları için yararlıdır.<br/>• `loadJSON` eklentisi ile iyi çalışır.                                                                                         |
| `extractAttributes`     | `title`, `description`, `placeholder`, `alt`, `aria-label` ve `label` özniteliklerine ek olarak her öğede çıkarılan öznitelikler.                                                                                                                                                                                        | `string[]`                                                                                                      | `undefined` | `['subtitle', 'tooltip']`                                                                                                                                | • React, Vue ve Svelte bileşenleri için geçerlidir.                                                                                                                                                  |
| `extractComponentProps` | Bileşenlerin düzyazı benzeri dize prop'larını da çıkarır (`<SettingsRow hint="Shown in the sidebar" />`).                                                                                                                                                                                                                | `boolean`                                                                                                       | `false`     | `true`                                                                                                                                                   | • Yalnızca büyük harfle başlayan öğelerde, iki veya daha fazla kelimelik değerler için.<br/>• Tanımlayıcı ve stil prop'ları asla çıkarılmaz: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`… |
| `cache`                 | Kaynak kodu, derleyici yapılandırması ve içerik bildirimi son build'den bu yana değişmemiş bir bileşenin çıkarımını yeniden kullanır.                                                                                                                                                                                    | `boolean`                                                                                                       | `true`      | `false`                                                                                                                                                  | • Sonuçlar `.intlayer/cache/compiler` içinde saklanır.<br/>• Bir bileşeni veya içerik dosyasını düzenlemek yalnızca o bileşeni yeniden çıkarır.                                                      |
| `dictionaryKeyPrefix`   | Sözlük anahtar öneki                                                                                                                                                                                                                                                                                                     | `string`                                                                                                        | `''`        |                                                                                                                                                          | Çıkarılan sözlük anahtarları için isteğe bağlı önek ekleyin                                                                                                                                          |

### Özel Şemalar (Custom Schemas)

| Alan      | Açıklama                                                                          | Tür                         |
| --------- | --------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Sözlüklerinizin yapısını doğrulamak için Zod şemaları tanımlamanıza olanak tanır. | `Record<string, ZodSchema>` |

### Eklentiler (Plugins)

| Alan      | Açıklama                                           | Tür                |
| --------- | -------------------------------------------------- | ------------------ |
| `plugins` | Etkinleştirilecek Intlayer eklentilerinin listesi. | `IntlayerPlugin[]` |

## Sıkça Sorulan Sorular

<FAQ>

<Question title="intlayer.config.ts dosyası nerede bulunmalıdır?">

Projenizin kök dizininde, `package.json` dosyasının yanında. Intlayer çalışma dizinini ve üst dizinleri `intlayer.config.ts`, `intlayer.config.js`, `intlayer.config.mjs` veya `intlayer.config.cjs` için tarar. CLI komutlarında `--config` bayrağı ile özel bir yol da belirtebilirsiniz.

</Question>
<Question title="Bir monorepodaki birden fazla uygulama tek bir yapılandırmayı paylaşabilir mi?">

Evet. Ortak ayarları (locale'ler, AI sağlayıcısı…) tek bir dosyaya koyun, ardından her uygulamanın `preset` alanını bu dosyaya yönlendirin: `preset: "../../packages/i18n/intlayer.config.ts"`. Her uygulama yalnızca farklı olanı bildirir ve kendi değerleri önceliklidir.

</Question>
<Question title="i18n paket boyutuma ne kadar ekler?">

Ad alanı (namespace) tabanlı bir kuruluma kıyasla çok daha az, çünkü bir sayfa render etmediği bir sözlüğü asla indirmez. Sunucu tarafında render edilen markup içeriği sunucuda çözer ve derleme zamanı derleyicisi `useIntlayer` çağrılarını bileşenin kullandığı kesin sözlük kayıtlarıyla değiştirir, böylece kullanılmayan anahtarlar ve diller elenir. [Dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) geri kalanını yerel başına böler. Yaygın alternatiflerle karşılaştırıldığında Intlayer paket ve sayfa boyutunu %50'ye kadar azaltır. Bkz. [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) ve [kıyaslama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md).

- [Dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)
- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [kıyaslama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)

</Question>
<Question title="i18next, next-intl veya react-i18next'ten bileşenlerimi yeniden yazmadan geçiş yapabilir miyim?">

Evet, iki yol mevcuttur. [i18next geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md) veya [next-intl geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md) ile içeriği aşamalı olarak taşıyabilirsiniz. Ya da mevcut API'nizi tamamen koruyabilirsiniz: [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md), `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` ve `Lingui` ile tamamen aynı API'yi sunar, ancak Intlayer sözlükleri tarafından desteklenir; böylece yalnızca import satırları değişir, bileşen kodu aynı kalır.

- [i18next geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md)
- [next-intl geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md)
- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı koruyabilir miyim?">

Evet. [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md), `/messages/{locale}/{namespace}.json` dosyalarınızı doğruluk kaynağı olarak tutar ve her iki yönde Intlayer sözlükleri üretir. [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) gettext katalogları için aynısını yapar ve [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md), yerelleri tek bir dosyada gruplamak yerine içeriği dile göre ayırmanıza olanak tanır.

- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)
- [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md)
- [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

</Question>
<Question title="İçeriğimi anahtar anahtar taşımak zorunda mıyım?">

Hayır. `npx intlayer extract` komutunu çalıştırın; Intlayer kaynak dosyalarınızı okur, kullanıcıya dönük dizeleri çıkarır ve her birinin yanına bir `.content` dosyası yazar, böylece dizeleri tek tek kopyalamak yerine bir diff incelersiniz. Bkz. [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md).

- [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

Tam otomatik bir akış için [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) derleme sırasında JSX, TSX, Vue ve Svelte kodunda aynı işlemi yapar ve sözlükleri her değişiklikte otomatik üretir, böylece elle anahtar yönetimi gerekmez. Statik analizle çalıştığından, yalnızca çalışma zamanında var olan dizeler kapsam dışı kalır.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Question>
<Question title="Hangi editör ve AI aracı araçları mevcuttur?">

Beş araç, hepsi isteğe bağlı:

- **[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir `useIntlayer` anahtarından onu tanımlayan içerik dosyasına atlayın, bileşenden içerik çıkarın ve komut paletinden build, fill, test, push ve pull komutlarını çalıştırın.
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP destekleyen tüm editörlerde tanıma gitme, tüm referansları bulma, çevrilmiş değerlerin fareyle üzerine gelindiğinde önizlemesi ve otomatik tamamlama. `i18next`, `react-i18next`, `next-intl` ve `use-intl` çağrılarını da çözer.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar.
- **[Ajan becerileri (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklanmış beceriler.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` kuralı doğrudan kodlanmış metinleri işaretler.

</Question>
<Question title="Uygulamama yeni bir dili nasıl eklerim?">

Dili `internationalization.locales` dizisine ekleyin, ardından mevcut içeriği bu dile çevirmek için `npx intlayer fill` komutunu çalıştırın. Derleyici bir sonraki çalıştırmada yeni dili otomatik olarak dahil eder.

</Question>
<Question title="URL'lerimden yerel ön ekini nasıl kaldırırım?">

`routing.mode` ayarını yapın. `"no-prefix"` modu tüm diller için ön eki kaldırır ve yereli çerezden veya başlıktan çözer. `"prefix-no-default"` (varsayılan) ise ön eki yalnızca varsayılan dil için kaldırır.

</Question>
<Question title="Her dili kendi alan adından sunabilir miyim?">

Evet. `routing.domains` ayarı her yereli bir alan adına eşler, örneğin `{ tr: 'example.com.tr', en: 'example.com' }`. Alan adı tespiti yol ön eklerinden önce gelir ve `getMultilingualUrls` tam URL'leri üretir.

</Question>
<Question title="Kullanıcının dili nasıl algılanır?">

`routing.storage` üzerinden, öncelik sırasına göre: genellikle önce URL, ardından çerez, daha sonra `Accept-Language` başlığı ve son olarak varsayılan dil.

</Question>
<Question title="routing.enableProxy ne işe yarar?">

Ön ekleri ve yönlendirmeleri çözen yerel yönlendirme ara katman yazılımını (proxy) kontrol eder. Tanımlanmadığında geliştirme ve üretim ortamlarında otomatik çalışır. `false` olarak ayarlanırsa tamamen devre dışı bırakılır.

</Question>
<Question title="importMode static, dynamic ve fetch arasındaki fark nedir?">

Varsayılan olan `"static"`, sözlükleri statik olarak içe aktarır, böylece pakete dahil edilir ve senkronize okunur. `"dynamic"` bunları Suspense aracılığıyla içe aktarır, böylece bir dil yalnızca bir bileşen onu işlediğinde indirilir; büyük içerik kümeleri için istediğiniz budur. `"fetch"` bunları live sync API'sinden alır ve başarısız olursa `"dynamic"` moduna geri döner. Bkz. [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) ve [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md).

- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)

</Question>
<Question title="Otomatik çeviri için AI sağlayıcısını ve API anahtarını nereye ayarlamalıyım?">

Yapılandırma dosyasında veya komut satırında `--provider`, `--model` ve `--api-key` ile. Anahtar sizde kalır: çeviri çağrıları makinenizden veya CI runner'ınızdan doğrudan seçtiğiniz sağlayıcıya gider, bu nedenle hiçbir şey üçüncü bir taraf üzerinden geçmez. Bkz. [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md).

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)

</Question>
<Question title="Yapılandırmayı değiştirdikten sonra geliştirme sunucusunu yeniden başlatmam gerekir mi?">

Genellikle hayır. Intlayer watcher `intlayer.config.ts` dosyasını izler: kaydettiğinizde yapılandırmayı yeniden yükler ve sözlükleri arka planda günceller.

</Question>

</FAQ>
