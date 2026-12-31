---
createdAt: 2024-08-13
updatedAt: 2026-12-30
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
  - version: 10.1.0
    date: 2026-12-30
    changes: "`analytics.deviceSignature` ve `analytics.auth` eklendi"
  - version: 10.0.0
    date: 2026-12-30
    changes: "`claude-code`, `codex` ve `opencode` AI provider'ları eklendi. `studio.backendURL`, `auth.backendURL` olarak taşındı, eski anahtar hâlâ çalışır"
  - version: 10.0.0
    date: 2026-12-21
    changes: "`system` klasörlerini (`dictionariesDir`, `mainDir`, `cacheDir`…) `system.dir` ile değiştirin: oluşturulan her klasör ondan türetilir. Bir yapılandırma dosyasını güncellemek için `npx intlayer config migrate` çalıştırın. `system.codeDir` ve `system.excludedPath`, içerik kurallarının `code` ve `exclude` alanlarıyla değiştirildi. `codeDir`, `excludedPath` ve `outputFormat` `system` altına taşındı, `liveSync` adı `liveContent` oldu. `excludedPath` varsayılan olarak `out` ve diğer build çıktılarını dışarıda bırakır, adları bir `.gitignore` gibi okur ve çıkarma işlemine de uygulanır. `flags`, `experiments` ve `database` belgelendi. `content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` ve senkronizasyon eklentileri içerik kurallarıyla değiştirildi. `codeDir` ve `excludedPath` `system` altına, `watch` ve `formatCommand` ise `build` altına taşınır. `editor`, `auth`, `editor`, `studio` ve `liveContent` olarak bölündü: kimlik bilgileri ve `applicationURL` `auth`'a, `cmsURL` ve `backendURL` `studio`'e, `liveSync*` alanları `liveContent`'e taşındı ve `editorURL` `editor.url` oldu. Bir yapılandırma dosyasını güncellemek için `npx intlayer config migrate` komutunu çalıştırın. `liveSyncURL` isteğe bağlıdır ve yalnızca bir origin alır: live rotaları `/_intlayer` altındadır, ayarlanmadığında sayfanın origin'indedir. `liveSyncPort` varsayılan olarak `liveSyncURL` portunu kullanır"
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
    changes: "`analytics` yapılandırması eklendi. Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Sözlük yapılandırmasına `format` seçeneği eklendi"
  - version: 8.9.4
    date: 2026-05-12
    changes: "LM Studio sağlayıcısı için destek eklendi"
  - version: 8.7.0
    date: 2026-04-07
    changes: "Derleme yapılandırmasına `minify` ve `prune` seçenekleri eklendi. `currentDomain` seçeneği eklendi"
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
    changes: "Alttaki mekanizmayı daha iyi tanımlamak için `live` içe aktarma modu `fetch` olarak yeniden adlandırıldı. `importMode` derleme yapılandırması `dictionary` yapılandırmasına taşındı. Yönlendirme yapılandırmasına `rewrite` seçeneği eklendi. Sistem yapılandırması içerik yapılandırmasından ayrıldı. Dahili yollar `system` özelliğine taşındı. İçerik dosyalarını kod dönüşümünden ayırmak için `codeDir` eklendi. `location` ve `schema` sözlük seçenekleri eklendi"
  - version: 7.5.1
    date: 2026-01-10
    changes: "JSON5 ve JSONC dosya formatları için destek eklendi"
  - version: 7.5.0
    date: 2025-12-17
    changes: "`buildMode` seçeneği eklendi"
  - version: 7.0.0
    date: 2025-10-25
    changes: "`dictionary` yapılandırması eklendi. `middleware`, `routing` yapılandırması ile değiştirildi. `formatCommand` seçeneği eklendi"
  - version: 6.2.0
    date: 2025-10-12
    changes: "`excludedPath` seçeneği güncellendi"
  - version: 6.0.2
    date: 2025-09-23
    changes: "`outputFormat` seçeneği eklendi"
  - version: 6.0.0
    date: 2025-09-21
    changes: "`dictionaryOutput` alanı ve `i18nextResourcesDir` alanı kaldırıldı. `live` içe aktarma modu eklendi. `hotReload` alanı `liveSync` ile değiştirildi ve `liveSyncPort` ile `liveSyncURL` alanları eklendi"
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

Intlayer yapılandırma dosyası uluslararasılaştırmayı, yönlendirmeyi, içerik işlemeyi ve build'i kontrol eder. Bu sayfa her özelliği açıklar.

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

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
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
     * - "fetch": Çalışma zamanında Live Content'ten alınır.
     * Varsayılan: "static"
     */
    importMode: "static",

    /**
     * Sözlüklerin varsayılan mesaj biçimi.
     * - "intlayer": yerel Intlayer biçimi.
     * - "icu": ICU mesaj biçimi (next-intl, react-intl…).
     * - "i18next": i18next enterpolasyon biçimi.
     * - "vue-i18n": vue-i18n biçimi.
     * - "po": GNU gettext biçimi.
     * Varsayılan: "intlayer"
     */
    format: "intlayer",

    /**
     * Sözlük dosyalarının fiziksel konumu.
     * - "local": Yerel dosya sisteminde saklanır.
     * - "remote": Intlayer Studio'de saklanır.
     * - "hybrid": Hem yerel dosya sisteminde hem de Intlayer Studio'de saklanır.
     * - "plugin" (veya herhangi bir özel dize): Bir eklenti veya özel bir kaynak tarafından sağlanır.
     * Varsayılan: "hybrid"
     */
    location: "hybrid",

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
   * İçeriğin yeri: `.content` dosyaları, bir kütüphanenin mesaj dosyaları,
   * çıkarma hedefleri ve AI çeviri hedefleri.
   * Varsayılan: projedeki tüm `.content.*` dosyaları.
   */
  content: [
    {
      // Bileşenlerden çıkarılan içerik yanlarına yazılır
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Mevcut bir kütüphanenin mesaj dosyaları
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
      // Hariç tutulan yollar. Ayarlanırsa varsayılan listenin yerini alır
      exclude: ["**/node_modules/**", "**/*.stories.*"],
    },
    {
      // Proje dışındaki kod, örneğin bir design system
      code: "../../packages/design-system/src/**",
    },
  ],

  /**
   * Projeyi Intlayer platformuna bağlayan kimlik bilgileri.
   */
  auth: {
    /**
     * Projenin erişim anahtarı, Intlayer Studio'dan.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * Kaynak doğrulaması için uygulamanızın URL'si.
     * Varsayılan: undefined
     */
    applicationURL: "http://localhost:3000",

    /**
     * Arka uç API URL'si.
     * Varsayılan: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",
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
   * Intlayer Studio yapılandırması.
   */
  studio: {
    /**
     * Build sırasında Intlayer Studio sözlüklerini yükler.
     * Varsayılan: true
     */
    enabled: true,

    /**
     * Intlayer Studio URL'si.
     * Varsayılan: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * Bir sözlük hem yerelde hem Studio'da varsa hangi tarafın kazanacağı.
     * Varsayılan: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Live Content yapılandırması.
   *
   * Uygulamanızın içeriğini canlıda
   * yeniden derlemeden veya yeniden dağıtmadan güncelleyin.
   */
  liveContent: {
    /**
     * Çalışma zamanında içerik güncellemelerinin etkinleştirilip etkinleştirilmeyeceği.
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

    /**
     * Proje üyelerini tanımak için cihazın özelliklerini (ekran, işlemci çekirdekleri, platform…) okur.
     * Intlayer provider'ında `isCookieEnabled` `false` olduğu sürece asla okunmaz.
     * Varsayılan: false
     */
    deviceSignature: false,

    /**
     * `INTLAYER_SESSION` cookie'si ile bir alt alan adından diğerine aynı ziyareti korur.
     * Intlayer provider'ında `isCookieEnabled` `false` olduğu sürece asla yazılmaz.
     * Varsayılan: false
     */
    crossDomain: false,

    /**
     * Uygulamanın `identify()` ile verilen oturum açmış kullanıcıları.
     */
    auth: {
      /**
       * Kullanıcı JWT'sinin güvenilir issuer'ları.
       * Varsayılan: `database.auth.jwt` içindeki issuer'lar
       */
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },

  /**
   * Yapay zeka destekli çeviri ve oluşturma ayarları.
   */
  ai: {
    /**
     * Kullanılacak yapay zeka sağlayıcısı.
     * Seçenekler: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'googlegenerativeai', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai', 'claude-code', 'codex', 'opencode'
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
     * Geliştirme sırasında değişikliklerin izlenip izlenmeyeceği ve sözlüklerin yeniden oluşturulup oluşturulmayacağı.
     * Varsayılan: Geliştirmede true
     */
    watch: true,

    /**
     * Intlayer'ın yazdığı içerik dosyalarını biçimlendiren komut.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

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
    minify: false,

    /**
     * Sözlüklerdeki kullanılmayan anahtarları temizleyin (Purge).
     * Varsayılan: false
     *
     * Not:
     * - `optimize` devre dışı bırakılırsa bu seçenek yoksayılır.
     */
    purge: false,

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
     * Üretilen sözlük giriş noktalarının biçimleri.
     * Varsayılan: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Intlayer'ın oluşturduğu tüm dosyaların dizini, `baseDir`'e göre.
     * Varsayılan: ".intlayer"
     */
    dir: ".intlayer",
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
     * Dönüştürüldükten sonra bileşenlerin kaydedilip kaydedilmeyeceği.
     * Bu sayede derleyici uygulamayı dönüştürmek için yalnızca bir kez çalıştırılabilir ve ardından kaldırılabilir.
     */
    saveComponents: false,
  },

  /**
   * Ada göre Zod şemaları.
   * - Bir sözlüğün içeriğini doğrular (`schema` alanı).
   * - Intlayer Database tablolarını tanımlar (bkz. `database`).
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: tabloya dönüşen şemalar ve seçenekleri.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Anahtara göre feature flag'ler. `useFlag` veya `getFlag` ile okuyun.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Flag'ler üzerindeki deneyler: kim hangi değeri alır,
   * ve flag'i izleyen sözlükler ile tablolar.
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## Yapılandırma Referansı

### Uluslararasılaştırma Yapılandırması

Mevcut diller ve uygulama için varsayılan dil de dahil olmak üzere uluslararasılaştırma ile ilgili ayarları tanımlar.

| Alan              | Açıklama                                                                             | Tür        | Varsayılan          | Örnek                | Not                                                                                                                                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------ | ---------- | ------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | Uygulamada desteklenen dillerin listesi.                                             | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                    |
| `requiredLocales` | Uygulamada gerekli olan dillerin listesi.                                            | `string[]` | `[]`                | `[]`                 | • Boşsa, `strict` modda tüm diller gereklidir.<br/>• Gerekli dillerin `locales` alanında da tanımlandığından emin olun.                                                                                                                                                                            |
| `strictMode`      | TypeScript kullanarak uluslararasılaştırılmış içeriğin sağlam uygulamalarını sağlar. | `string`   | `'inclusive'`       |                      | • `"strict"` ise: `t` fonksiyonu bildirilen her dilin tanımlanmış olmasını gerektirir - eksikse veya bildirilmemişse hata verir.<br/>• `"inclusive"` ise: Eksik diller için uyarı verir ancak bildirilmeyenlerin kullanımına izin verir.<br/>• `"loose"` ise: Mevcut herhangi bir dili kabul eder. |
| `defaultLocale`   | İstenen dil bulunamadığında geri dönüş olarak kullanılan varsayılan dil.             | `string`   | `Locales.ENGLISH`   | `'en'`               | URL'de, tanımlama bilgisinde (cookie) veya üstbilgide (header) belirtilmediğinde dili belirlemek için kullanılır.                                                                                                                                                                                  |

### Kimlik Doğrulama Yapılandırması

Projeyi Intlayer platformuna (Studio, Live Content, Intlayer Database, feature flag'ler, analytics) bağlayan kimlik bilgilerini ve uygulamanın URL'sini tanımlar.

| Alan             | Açıklama                                                                                                                                                                                          | Tür                               | Varsayılan                  | Örnek                                                   | Not                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `clientId`       | intlayer paketlerinin oAuth2 üzerinden arka uç ile kimlik doğrulaması yapmasına olanak tanır. Erişim belirteci almak için [Intlayer Studio](https://studio.intlayer.org/projects) adresine gidin. | `string` &#124; <br/> `undefined` | `undefined`                 |                                                         | Gizli tutulmalıdır; ortam değişkenlerinde saklayın.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `clientSecret`   | intlayer paketlerinin oAuth2 üzerinden arka uç ile kimlik doğrulaması yapmasına olanak tanır. Erişim belirteci almak için [Intlayer Studio](https://studio.intlayer.org/projects) adresine gidin. | `string` &#124; <br/> `undefined` | `undefined`                 |                                                         | Gizli tutulmalıdır; ortam değişkenlerinde saklayın.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `applicationURL` | Uygulamanın URL'si; görsel editör ve Studio onu açar.                                                                                                                                             | `string`                          | `undefined`                 | `'http://localhost:3000'` <br/> `'https://example.com'` | • `clientId` ile birlikte zorunludur. Genel anahtarı yalnızca bu alan adının ve alt alan adlarının sayfaları kullanabilir: analitik, başka bir origin'deki Live Content ve Intlayer Database. Değiştirdikten sonra `npx intlayer config push` komutunu çalıştırın.<br/>• Her [ortamın](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md#use-environments) herhangi bir alan adında kendi URL'si olabilir: `npx intlayer config push --env staging`.<br/>• Her uygulama için ayrı bir proje kullanın. Projeler [sözlükleri paylaşabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#projectids-string). |
| `backendURL`     | Arka uç sunucusunun URL'si.                                                                                                                                                                       | `string`                          | `https://back.intlayer.org` | `http://localhost:4000`                                 |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

### Editör Yapılandırması

Sunucu portu ve etkinleştirme durumu dahil olmak üzere yerleşik görsel editör ayarlarını tanımlar.

| Alan      | Açıklama                                                  | Tür       | Varsayılan                | Örnek                                                                                           | Not                                                                                                                                                                                                                                        |
| --------- | --------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `enabled` | Uygulamanın görsel editörle etkileşime girip girmeyeceği. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • `false` ise editör uygulama ile etkileşime giremez.<br/>• Belirli ortamlar için devre dışı bırakmak güvenliği artırır.                                                                                                                   |
| `port`    | Görsel editör sunucusu tarafından kullanılan port.        | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                            |
| `url`     | Editör sunucusunun URL'si.                                | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Uygulama ile etkileşime girebilecek kaynakları kısıtlamak için kullanılır.<br/>• `'*'` olarak ayarlanırsa, herhangi bir kaynaktan erişilebilir.<br/>• Port değiştirilirse veya editör farklı bir alanda barındırılıyorsa ayarlanmalıdır. |

### Studio Yapılandırması

Intlayer Studio'in nerede çalıştığını ve sözlüklerinin yerel sözlüklerle nasıl birleştirildiğini tanımlar.

| Alan                         | Açıklama                                                                              | Tür       | Varsayılan                      | Örnek                           | Not                                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------- | --------- | ------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Studio sözlüklerini build sırasında yükler.                                           | `boolean` | `true`                          | `false`                         | `auth.clientId` ve `auth.clientSecret` gerektirir.                                                                               |
| `url`                        | Intlayer Studio URL'si.                                                               | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                  |
| `dictionaryPriorityStrategy` | Hem yerel hem de uzak sözlükler mevcut olduğunda sözlüklere öncelik verme stratejisi. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: uzak sözlüklere yerellere göre öncelik verir.<br/>• `'local_first'`: yerellere uzaklara göre öncelik verir. |

### Live Content Yapılandırması

Live Content, çalışan bir uygulamanın içeriğini, canlı ortamda da, yeniden derlemeden veya yeniden dağıtmadan günceller. Intlayer Studio veya görsel editörde yapılan düzenlemeler açık sayfalara ulaşır. Bkz. [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md).

| Alan      | Açıklama                                                                                 | Tür       | Varsayılan                      | Örnek                     | Not                                                                                                                                                    |
| --------- | ---------------------------------------------------------------------------------------- | --------- | ------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `enabled` | İçerik Studio'da, görsel editörde veya backend'de değiştiğinde açık sayfaları günceller. | `boolean` | `false`                         | `true`                    | • Live Content olmadan yapılan bir build, kodunu bundle'dan çıkarır.<br/>• Sayfalar içeriği `intlayer live`'dan okur: onu uygulamaya yakın barındırın. |
| `port`    | `intlayer live` portsuz başlatıldığında (proxy yok) dinlediği port.                      | `number`  | `url` portu, yoksa `4000`       | `4000`                    |                                                                                                                                                        |
| `url`     | `intlayer live` origin'i, path olmadan. Live rotaları her zaman `/_intlayer` altındadır. | `string`  | `undefined` (sayfanın origin'i) | `'http://localhost:4000'` | • Proxy modunda (`intlayer live 3000:4143`) ayarlamayın.<br/>• `intlayer live` kendi portunda çalışıyorsa ve React Native için ayarlayın.              |

### Analitik Yapılandırması (Analytics)

Intlayer analitiğiyle ilgili ayarları tanımlar: kullanıcılara gerçekten gösterilen içeriğin (sayfa görüntülemeleri, içerik gösterimleri) toplanması ve içerik üzerinde A/B testinin desteklenmesi.

Analitik opt-out'tur: varsayılan olarak etkindir ve [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md) paketi kurulur kurulmaz **ve** atıflandırma için bir proje anahtarı (`auth.clientId`) yapılandırıldığı anda veri toplamaya başlar. `analytics.enabled` değerini `false` yapın, ya da paketi kurmayın, analitik entegrasyonunun tamamı uygulama paketinizden kaldırılır (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md)

| Alan              | Açıklama                                                                                                                                                                                                                                                                                     | Tür                                                                              | Varsayılan                              | Örnek            | Not                                                                                                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`         | Analitik toplamayı etkinleştirir (sayfa görüntülemeleri, içerik gösterimleri, A/B olayları).                                                                                                                                                                                                 | `boolean`                                                                        | `true`                                  | `false`          | `@intlayer/analytics` paketinin kurulu olması ve atıflandırma için `auth.clientId` ayarlanmış olması gerekir; aksi takdirde `enabled` `true` olsa bile analitik devre dışı kalır. |
| `flushInterval`   | Backend'e otomatik toplu gönderimler arasındaki milisaniye.                                                                                                                                                                                                                                  | `number`                                                                         | `20000`                                 | `10000`          |                                                                                                                                                                                   |
| `sampleRate`      | Kaydedilecek oturumların oranı, `0` (hiçbiri) ile `1` (tümü) arasında.                                                                                                                                                                                                                       | `number`                                                                         | `1`                                     | `0.5`            | Örnekleme oturum başına belirlenimlidir, bu nedenle kaydedilen bir oturum tüm olaylarını raporlar (kısmi huniler olmaz).                                                          |
| `deviceSignature` | [Proje üyelerini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md#ekibiniz) tanımak için cihazın özelliklerini (ekran, işlemci çekirdekleri, platform, dokunma noktaları, saat dilimi, diller) okur.                                                              | `boolean`                                                                        | `false`                                 | `true`           | Intlayer provider'ının `isCookieEnabled` seçeneği `false` olduğu sürece asla okunmaz.                                                                                             |
| `crossDomain`     | `INTLAYER_SESSION` cookie'si (30 dakika) ile sitenin [alt alan adları arasında aynı ziyareti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md#alt-alan-adları-arasında-ziyaretler) korur.                                                                         | `boolean`                                                                        | `false`                                 | `true`           | Her uygulamada açın. Intlayer provider'ının `isCookieEnabled` seçeneği `false` olduğu sürece asla yazılmaz.                                                                       |
| `domains`         | Uygulamanın sunulduğu ve ziyaretleri aynı raporlara katılan [diğer alan adları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md#birden-fazla-alan-adındaki-siteler). `auth.applicationURL` alan adı, alt alan adları ve `routing.domains` her zaman kabul edilir. | `string[]`                                                                       | `undefined`                             | `['example.cn']` | Değiştirdikten sonra `npx intlayer config push` çalıştırın. Tarayıcı bundle'ına asla dahil edilmez.                                                                               |
| `auth.jwt`        | `identify()` fonksiyonuna verilen JWT'nin güvenilir issuer'ları.                                                                                                                                                                                                                             | `{ jwksURL: string; issuer: string; audience: string }` veya bunların bir dizisi | `database.auth.jwt` içindeki issuer'lar |                  | Değiştirdikten sonra `npx intlayer config push` çalıştırın. Tarayıcı bundle'ına asla dahil edilmez.                                                                               |

### Yönlendirme Yapılandırması

URL yapısı, dil saklama ve ara yazılım yönetimi dahil olmak üzere yönlendirme davranışını kontrol eden ayarlar.

| Alan          | Açıklama                                                                                                                                                                                              | Tür                                                                                                                                                                                                          | Varsayılan             | Örnek                                                                                                                                                                                       | Not                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | Dil yönetimi için URL yönlendirme modu.                                                                                                                                                               | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) veya `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: dil başka yollarla yönetilir. `'search-params'`: `/dashboard?locale=fr` | Tanımlama bilgisi (cookie) veya dil saklama yönetimini etkilemez.                                                                                                                                                                                                                                                                                                                                                                                                          |
| `enableProxy` | Intlayer yerel ayar yönlendirme proxy'sini (middleware) etkinleştirir.                                                                                                                                | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                      | • Ayarlanmamış (auto): dev ve preview sunucuları çerezlerde/başlıklarda saklanan yerel ayarı yönlendirme kaynağı olarak yok sayar; önekler, kalıcılık ve `Accept-Language` tespiti yine geçerlidir. Üretimde `true` gibi davranır.<br/>• `true`: her yerde tam davranış.<br/>• `false`: yerel ayar yönlendirmesi yok. Next.js’te `intlayerProxy` middleware’i devre dışı geçiş haline gelir.                                                                               |
| `storage`     | İstemcide dilin saklanması için yapılandırma.                                                                                                                                                         | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                          | Aşağıdaki Saklama Seçenekleri tablosuna bakın.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `basePath`    | Uygulama URL'leri için temel yol.                                                                                                                                                                     | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                 | • Uygulama `https://example.com/my-app` adresindeyse `basePath` `'/my-app'` olur ve URL'ler `https://example.com/my-app/en` biçimini alır.<br/>• Aynı değeri framework'ünüzde de ayarlayın (Next.js'te `basePath`, Vite'ta `base`, TanStack Router'da `basepath`…).<br/>• `usePathname()` yolu, temel yol ve locale olmadan döndürür.<br/>• `getLocalizedUrl()` temel yolu taşıyan bir URL'de onu korur ve göreli bir yola eklemez, çünkü router'lar bunu kendileri yapar. |
| `rewrite`     | Belirli yollar için varsayılan yönlendirme modunu geçersiz kılan özel URL yeniden yazma kuralları. Dinamik `[param]` parametrelerini destekler.                                                       | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Aşağıdaki örneğe bakın                                                                                                                                                                      | • Yeniden yazma kuralları `mode` üzerinde önceliğe sahiptir.<br/>• Next.js ve Vite ile çalışır.<br/>• `getLocalizedUrl()` eşleşen kuralları otomatik olarak uygular.<br/>• Şuna bakın: [Özel URL Yeniden Yazmaları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_url_rewrites.md).                                                                                                                                                                 |
| `domains`     | Alan adı tabanlı yönlendirme için dilleri alan adı ana bilgisayar adlarıyla eşleştirir. Ayarlandığında, o dilin URL'leri bu alan adını temel (mutlak URL) olarak kullanır ve yola dil öneki eklenmez. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                 | • Ana bilgisayar adına dahil edilmediğinde varsayılan protokol `https://`'dir.<br/>• Alan adının kendisi dili tanımladığı için `/zh/` öneki eklenmez.<br/>• `getLocalizedUrl('/', 'zh')`, `https://intlayer.zh/` döndürür.                                                                                                                                                                                                                                                 |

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
| `path`     | Tanımlama bilgisi yolu. Varsayılan: `'/'`                                                                                                      | `string`                                              |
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

Yaygın yapılandırmalar:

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

`content` içerik kurallarını listeler: `.content` dosyalarınızın ve mesaj dosyalarınızın nerede olduğunu, compiler'ın çıkarılan içeriği nereye yazdığını ve AI çevirilerinin nereye gittiğini. Olmadığında projedeki tüm `.content.*` dosyaları okunur.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

Varsayılan davranışı koruyarak proje dışındaki bir design system'i kullanmak için kodunu belirtin: `content: [{ code: "../../packages/design-system/src/**" }]`. `exclude`, yolları bir kuralın, kodunun ve içeriğinin dışında bırakır.

Tüm alanlar, yol değişkenleri, formatlar ve tarifler için [içerik kurallarına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) bakın.

### Sistem Yapılandırması

Intlayer'ın okuduğu ve yazdığı yollar. Bunlar dahilidir ve nadiren değiştirilir. Proje dışındaki kodu okumak veya klasörleri hariç tutmak için [içerik kurallarının](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) `code` ve `exclude` alanlarını kullanın.

| Alan           | Açıklama                                                                                     | Tür                      | Varsayılan       | Örnek                | Not                                                                     |
| -------------- | -------------------------------------------------------------------------------------------- | ------------------------ | ---------------- | -------------------- | ----------------------------------------------------------------------- |
| `baseDir`      | Proje için temel dizin.                                                                      | `string`                 | `process.cwd()`  | `'/path/to/project'` | Tüm Intlayer ile ilgili dizinleri çözmek için kullanılır.               |
| `dir`          | Intlayer'ın oluşturduğu tüm dosyaların dizini: sözlükler, tipler, entry point'ler, önbellek. | `string`                 | `'.intlayer'`    | `'build/intlayer'`   | `.gitignore`'a ekleyin. İçindeki klasörler sabittir.                    |
| `outputFormat` | Üretilen sözlük giriş noktalarının biçimleri.                                                | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']` | `['esm']`            | Daha az dosya yazmak için yalnızca bundler'ınızın okuduğu biçimi tutun. |

### Sözlük Yapılandırması

Sözlük işlemlerini ve içerik üretimini kontrol eden ayarlar. AI çevirilerinin nereye gideceği [içerik kurallarının](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) `fill` alanıyla ayarlanır.

Bu sözlük yapılandırması iki ana amaca hizmet eder:

1. **Varsayılan Değerler**: İçerik bildirimi dosyaları oluştururken varsayılan değerler tanımlayın
2. **Fallback Davranışı**: Belirli alanlar tanımlanmadığında geri dönüş değerleri sağlayarak sözlük işlemi davranışını küresel olarak tanımlamanıza izin verin

İçerik bildirim dosyaları ve yapılandırma değerlerinin nasıl uygulandığı hakkında daha fazla bilgi için [İçerik Dosyası Belgesi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bölümüne bakın.

- [İçerik Dosyası Belgesi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

| Alan                        | Açıklama                                                                                                                                | Tür                                                                                                      | Varsayılan   | Örnek                    | Not                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | Editörün ve Studio'in sözlüğün amacını anlamasına yardımcı olur. Yapay zeka destekli çeviri oluşturma için bağlam olarak da kullanılır. | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `locale`                    | Sözlüğü dil başına bir formata dönüştürür. Bildirilen her alan bir çeviri düğümü olur. Yoksa, sözlük çok dilli olarak kabul edilir.     | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | Birden fazla dil için çeviriler içermek yerine sözlük belirli bir dil için olduğunda bunu kullanın.                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `contentAutoTransformation` | İçerik dizelerini otomatik olarak tiplendirilmiş düğümlere (markdown, HTML veya ekleme) dönüştürür.                                     | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')`.<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`.<br/>• Ekleme : `Merhaba {{name}}` → `insert('Merhaba {{name}}')`.                                                                                                                                                                                                                                                                                                                                                     |
| `location`                  | Sözlük dosyalarının nerede saklandığını ve Studio ile nasıl senkronize edildiğini belirtir.                                             | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: sadece yerel olarak yönetilir.<br/>• `'remote'`: sadece uzaktan yönetilir (Studio).<br/>• `'hybrid'`: hem yerel hem de uzaktan yönetilir.<br/>• `'plugin'` veya özel dize: bir eklenti veya özel bir kaynak tarafından yönetilir.                                                                                                                                                                                                                                                                                    |
| `importMode`                | Sözlüklerin nasıl içe aktarılacağını kontrol eder.                                                                                      | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: statik olarak içe aktarılır (`useIntlayer` → `useDictionary`).<br/>• `'dynamic'`: Suspense kullanılarak dinamik olarak içe aktarılır (`useIntlayer` → `useDictionaryDynamic`).<br/>• `'fetch'`: çalışma zamanında Live Content'ten alınır; hata durumunda `'dynamic'`'e döner.<br/>• `@intlayer/babel` ve `@intlayer/swc` eklentilerini gerektirir.<br/>• Anahtarlar statik olarak bildirilmelidir.<br/>• `optimize` kapalıysa yok sayılır.<br/>• `getIntlayer`, `getDictionary`, `useDictionary` vb.'ni etkilemez. |
| `format`                    | Projedeki tüm sözlükler için varsayılan mesaj biçimi.                                                                                   | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: Yerel intlayer biçimi.<br/>• `'icu'`: ICU mesaj biçimi.<br/>• `'i18next'`: i18next biçimi.<br/>• `'vue-i18n'`: Vue I18n biçimi.<br/>• `'po'`: GNU Gettext PO biçimi.                                                                                                                                                                                                                                                                                                                                              |
| `priority`                  | Sözlüğün önceliği. Sözlükler arasındaki çatışmaları çözerken yüksek değerler düşük değerleri yener.                                     | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `title`                     | Editörde ve Studio'de sözlüğü tanımlamaya yardımcı olur.                                                                                | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tags`                      | Sözlükleri kategorize eder ve editör ile yapay zeka için bağlam veya talimatlar sağlar.                                                 | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

### Logger Yapılandırması

Intlayer'dan gelen günlük çıkışını özelleştirmek için parametreler.

| Alan     | Açıklama                    | Tür                                                            | Varsayılan      | Örnek              | Not                                                                                                                           |
| -------- | --------------------------- | -------------------------------------------------------------- | --------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `mode`   | Logger modunu belirtir.     | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`        | • `'verbose'`: hata ayıklama için daha fazla bilgi günlüğe kaydeder.<br/>• `'disabled'`: logger'ı tamamen devre dışı bırakır. |
| `prefix` | Günlük mesajları için önek. | `string`                                                       | `'[intlayer] '` | `'[özel öneğim] '` |                                                                                                                               |

### Yapay Zeka (AI) Yapılandırması

Sağlayıcı, model ve API anahtarı dahil olmak üzere Intlayer'ın yapay zeka özelliklerini kontrol eden ayarlar.

Bir erişim anahtarı ile [Intlayer Studio](https://studio.intlayer.org/projects)'a kayıtlıysanız bu yapılandırma isteğe bağlıdır. Intlayer, ihtiyaçlarınız için en verimli ve uygun maliyetli yapay zeka çözümünü otomatik olarak yönetecektir. Varsayılan seçeneklerin kullanılması, Intlayer en ilgili modelleri kullanmak üzere sürekli güncellendiğinden daha iyi uzun vadeli bakılabilirlik sağlar.

Kendi API anahtarınızı veya belirli bir modeli kullanmayı tercih ederseniz, özel yapay zeka yapılandırmanızı tanımlayabilirsiniz.
Bu yapay zeka yapılandırması, Intlayer ortamınızda küresel olarak kullanılacaktır. CLI komutları, `fill` gibi komutlar için varsayılan olarak bu ayarları kullanacaktır; aynı şekilde SDK, Görsel Editör ve Studio de öyle. Komut parametreleri aracılığıyla belirli kullanım durumları için bu varsayılan değerleri geçersiz kılabilirsiniz.

Desteklenen sağlayıcılar:

- **OpenAI**
- **Anthropic Claude** (Varsayılan)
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
- **Moonshot AI**
- **[Claude Code, Codex, OpenCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)** (yalnızca CLI)

| Alan                 | Açıklama                                                                                                                                    | Tür                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Varsayılan  | Örnek                                                         | Not                                                                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Intlayer yapay zeka özellikleri için kullanılacak sağlayıcı.                                                                                | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googlegenerativeai'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` &#124; <br/> `'claude-code'` &#124; <br/> `'codex'` &#124; <br/> `'opencode'` | `undefined` | `'anthropic'`                                                 | Farklı sağlayıcılar farklı API anahtarları gerektirir ve farklı fiyatlandırmalara sahiptir.                                                                                                  |
| `model`              | Yapay zeka özellikleri için kullanılacak model.                                                                                             | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Yok         | `'gpt-5.6-terra'`                                             | Belirli model sağlayıcıya göre değişir.                                                                                                                                                      |
| `temperature`        | Yapay zeka yanıtlarının rastgeleliğini kontrol eder.                                                                                        | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Yok         | `0.1`                                                         | Daha yüksek sıcaklık = daha yaratıcı ve daha az tahmin edilebilir.                                                                                                                           |
| `apiKey`             | Seçilen sağlayıcı için API anahtarınız.                                                                                                     | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Yok         | `process.env.OPENAI_API_KEY`                                  | Gizli tutulmalıdır; ortam değişkenlerinde saklayın.                                                                                                                                          |
| `applicationContext` | Yapay zekanın daha doğru çeviriler üretmesine yardımcı olmak için uygulamanız hakkında ek bağlam (alan adı, hedef kitle, ton, terminoloji). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Yok         | `'Kendi uygulama bağlamım'`                                   | Kurallar eklemek için kullanılabilir (örneğin: `"URL'leri dönüştürmemelisiniz"`).                                                                                                            |
| `baseURL`            | Yapay zeka API'si için temel URL.                                                                                                           | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Yok         | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Yerel veya özel bir yapay zeka API uç noktasına işaret edebilir.                                                                                                                             |
| `dataSerialization`  | Yapay zeka özellikleri için veri serileştirme formatı.                                                                                      | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `undefined` | `'toon'`                                                      | • `'json'`: varsayılan, güvenilir; daha fazla token kullanır.<br/>• `'toon'`: daha az token, daha az tutarlı.<br/>• Modele bağlam olarak ek parametreler iletilir (akıl yürütme çabası vb.). |

### Derleme (Build) Yapılandırması

Intlayer'ın uygulamanızın uluslararasılaştırılmasını nasıl optimize ettiğini ve derlediğini kontrol eden parametreler.

Derleme seçenekleri `@intlayer/babel` ve `@intlayer/swc` eklentileri için geçerlidir.

> Geliştirme modunda Intlayer, geliştirme deneyimini basitleştirmek için sözlükler için statik içe aktarmalar kullanır.

> Optimizasyon sırasında Intlayer, yığınlamayı (chunking) optimize etmek için sözlük çağrılarını değiştirecektir, böylece final paketi yalnızca gerçekte kullanılan sözlükleri içe aktaracaktır.

| Alan                  | Açıklama                                                                                                                           | Tür                              | Varsayılan                                                                                                                                                                                                       | Örnek                                                                                                                                                                                                                                                  | Not                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Derleme modunu kontrol eder.                                                                                                       | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                                                         | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: uygulama derlemesi sırasında derleme otomatik olarak tetiklenir.<br/>• `'manual'`: yalnızca derleme komutu açıkça çağrıldığında yürütülür.<br/>• Sözlük derlemelerini devre dışı bırakmak için kullanılabilir (örneğin Node.js ortamlarında yürütmeyi durdurmak için).                                                                                                                                                                                                                                                                              |
| `optimize`            | Derlemenin optimize edilip edilmeyeceğini kontrol eder.                                                                            | `boolean`                        | `undefined`                                                                                                                                                                                                      | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • Tanımlanmazsa, optimizasyon framework derlemesinde (Vite/Next.js) tetiklenir.<br/>• `true` ise geliştirme modunda bile optimizasyonu zorlar.<br/>• `false` ise devre dışı bırakır.<br/>• Etkinse, yığınlamayı optimize etmek için sözlük çağrılarını yer değiştirir.<br/>• `@intlayer/babel` ve `@intlayer/swc` eklentilerini gerektirir.<br/>• Anahtarlar statik olarak tanımlanmalıdır.                                                                                                                                                                     |
| `minify`              | Demet boyutunu azaltmak için sözlükleri küçültün (Minify).                                                                         | `boolean`                        | `false`                                                                                                                                                                                                          |                                                                                                                                                                                                                                                        | • `optimize` devre dışı bırakılırsa bu seçenek yoksayılır.<br/>• `editor.enabled` true ise bu seçenek yoksayılır.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `purge`               | Sözlüklerdeki kullanılmayan anahtarları temizleyin (Purge).                                                                        | `boolean`                        | `false`                                                                                                                                                                                                          |                                                                                                                                                                                                                                                        | • `optimize` devre dışı bırakılırsa bu seçenek yoksayılır.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `cache`               | Build önbelleğini çalıştırmalar arasında diskte (`.intlayer/cache`) tutar.                                                         | `boolean`                        | `true`                                                                                                                                                                                                           | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `checkTypes`          | Derlemenin TypeScript türlerini kontrol edip etmeyeceğini ve hataları günlüğe kaydedip kaydetmeyeceğini belirtir.                  | `boolean`                        | `false`                                                                                                                                                                                                          |                                                                                                                                                                                                                                                        | Derleme sürecini yavaşlatabilir.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `chunkGrouping`       | Yerel ayara özgü sözlük parçalarının, onları kullanan kod bölme sınırına göre gruplanıp gruplanmayacağını belirtir.                | `boolean`                        | `true`                                                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Gruplama olmadan, çok sayıda bileşenden oluşan bir sayfa sözlük başına bir istek gönderir.<br/>• Birden fazla sınırdan erişilen sözlükler paylaşılan bir parçaya taşınır, böylece hiçbir sayfa başka bir sayfanın içeriğini taşımaz.<br/>• Yalnızca `importMode: 'dynamic'` kullanan sözlükler için geçerlidir.<br/>• Yalnızca istemci derlemesi için ve yalnızca paketleme sırasında geçerlidir (geliştirme modunda değil).                                                                                                                                  |
| `dictionariesPreload` | Bir sözlüğün, onu kullanan parça render edildikten sonra getirilmek yerine o parçayla birlikte yüklenip yüklenmeyeceğini belirtir. | `boolean`                        | `true`                                                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Oluşturulan giriş noktası gezinme yerel ayarını en üst düzeyde bekler, bu nedenle geç yüklenen bir rota, içeriği hazır olana kadar yüklenmiş sayılmaz.<br/>• Okumalar askıya alınmak yerine eşzamanlı render edilir, böylece gezinme sırasında artık yükleme durumu görünmez.<br/>• Yalnızca çözümlenen yerel ayar beklenir, bu nedenle sayfa yalnızca gösterdiği dili indirir.<br/>• Yalnızca istemci derlemesinde `importMode: 'dynamic'` kullanan sözlükler için geçerlidir.<br/>• Top-level await destekleyen bir paketleyici gerektirir (Vite, esbuild). |
| `traversePattern`     | Optimizasyon sırasında hangi dosyaların taranacağını tanımlayan kalıplar.                                                          | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,astro}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', …, '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*', '!**/*.d.ts', '!**/*.map']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • Derleme performansını artırmak için optimizasyonu ilgili dosyalarla sınırlayın.<br/>• `optimize` kapalıysa yok sayılır.<br/>• Glob kalıplarını kullanır.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `watch`               | Intlayer'ın sözlükleri yeniden oluşturmak için içerik bildirim dosyalarındaki değişiklikleri izleyip izlemeyeceği.                 | `boolean`                        | `true`                                                                                                                                                                                                           |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `formatCommand`       | Intlayer onları yerel olarak yazarken içerik dosyalarını biçimlendirme komutu.                                                     | `string`                         | `undefined`                                                                                                                                                                                                      | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` dosya yolu ile değiştirilecektir.<br/>• Tanımlanmazsa Intlayer, `package.json` dosyanızda (veya workspace kökündekinde) tanımlı ve `node_modules/.bin` içinde kurulu ilk formatter'ı kullanır: oxfmt, Prettier, Biome, Vite+ (`vp fmt`), ardından ESLint.<br/>• Kurulu olmayan formatter atlanır, bu yüzden dosyalar biçimlendirilmeden yazılır.                                                                                                                                                                                                   |

### Derleyici Yapılandırması

Sözlükleri doğrudan bileşenlerinizden çıkaran Intlayer derleyicisini kontrol eden ayarlar.
Çıkarılan içeriğin nereye yazılacağı [içerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) (`code` ve `content`), sözlük anahtarı ise onların `key` alanı ile ayarlanır.

| Alan                    | Açıklama                                                                                                                              | Tür                                   | Varsayılan  | Örnek                     | Not                                                                                                                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Sözlüklerin çıkarılması için derleyicinin etkinleştirilip etkinleştirilmeyeceği.                                                      | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'`, başlangıç sürelerini hızlandırmak için geliştirme sırasında derleyiciyi atlar; yalnızca derleme komutlarında yürütülür.                                                                                                                        |
| `saveComponents`        | Bileşenlerin dönüştürüldükten sonra kaydedilip kaydedilmeyeceği.                                                                      | `boolean`                             | `false`     |                           | • `true` ise derleyici, diskteki bileşen dosyasını yeniden yazar. Dönüşüm kalıcı olur ve derleyici daha sonra kaldırılabilir.<br/>• `false` ise derleyici `useIntlayer()` çağrısını yalnızca build çıktısındaki koda enjekte eder ve asıl codebase'e dokunmaz. |
| `extractAttributes`     | `title`, `description`, `placeholder`, `alt`, `aria-label` ve `label` özniteliklerine ek olarak her öğede çıkarılan öznitelikler.     | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • React, Vue ve Svelte bileşenleri için geçerlidir.                                                                                                                                                                                                            |
| `extractComponentProps` | Bileşenlerin düzyazı benzeri dize prop'larını da çıkarır (`<SettingsRow hint="Shown in the sidebar" />`).                             | `boolean`                             | `false`     | `true`                    | • Yalnızca büyük harfle başlayan öğelerde, iki veya daha fazla kelimelik değerler için.<br/>• Tanımlayıcı ve stil prop'ları asla çıkarılmaz: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…                                                           |
| `cache`                 | Kaynak kodu, derleyici yapılandırması ve içerik bildirimi son build'den bu yana değişmemiş bir bileşenin çıkarımını yeniden kullanır. | `boolean`                             | `true`      | `false`                   | • Sonuçlar `.intlayer/cache/compiler` içinde saklanır.<br/>• Bir bileşeni veya içerik dosyasını düzenlemek yalnızca o bileşeni yeniden çıkarır.                                                                                                                |

### Özel Şemalar (Custom Schemas)

| Alan      | Açıklama                                                                                                                                                               | Tür                         |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Adlandırılmış Zod şemaları. Her locale'in içeriğini doğrulamak için `schema` alanıyla bir sözlüğe bağlayın veya tablo yapmak için `database.tables` içinde listeleyin. | `Record<string, ZodSchema>` |

Aynı şema hem sözlükleri doğrular hem de bir Intlayer Database tablosunun alanlarını tanımlar; böylece içerik ve kayıtlar tek bir doğruluk kaynağını paylaşır. Bkz. [Sözlükleri şemalarla doğrulama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/schema.md) ve [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md).

### Veritabanı Yapılandırması

`database`, şemaları [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md) tablolarına dönüştürür: Studio'da yönetilen, `@intlayer/db` ile okunup yazılan çok dilli kayıtlar. `database.tables` içindeki her anahtar, `schemas` içindeki bir şemanın adıdır. Tabloları oluşturmak veya güncellemek için `npx intlayer config push` çalıştırın.

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| Alan              | Açıklama                                                                                                                     | Tür                                   | Varsayılan          | Not                                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------- |
| `tables`          | Oluşturulacak tablolar, `schemas` içindeki şema adlarına göre anahtarlanır.                                                  | `Record<string, DatabaseTableConfig>` | `undefined`         | Aşağıdaki tablo seçeneklerine bakın.                                                                |
| `auth`            | Son kullanıcı token'larının vereni (`{ jwt: { jwksURL, issuer, audience } }`), `owner` kuralları için.                       | `DatabaseAuthConfig`                  | `undefined`         | Kimlik doğrulama sağlayıcısını değiştirirken bir dizide birden fazla veren.                         |
| `migrationsDir`   | Migrasyon dosyalarının dizini, proje köküne göre.                                                                            | `string`                              | `'./db/migrations'` |                                                                                                     |
| `functions`       | `query` ve `mutation` fonksiyonlarını export eden dosyalar: proje köküne göre yollar veya glob'lar. `[]` algılamayı kapatır. | `string \| string[]`                  | `'**/*.db.*'`       | `comment.addComment()` gibi, kendi `key` değerleri üzerinden çağrılır, hem sunucuda hem tarayıcıda. |
| `exposeFunctions` | Tarayıcının fonksiyonları `intlayer live` üzerinden çağırmasını sağlar (`liveContent` gerektirir).                           | `boolean`                             | `false`             | Her ziyaretçi onları çağırabilir: her handler'da oturumu kontrol edin.                              |

Tablo seçenekleri (`database.tables.<name>`):

| Alan         | Açıklama                                                                                                | Tür                                                            | Varsayılan  |
| ------------ | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | Tablonun indeksleri.                                                                                    | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Her yazmadan sonra çok dilli alanları yapay zekayla çevirir.                                            | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Tarayıcının tabloyu genel token ile okumasına izin verir. Nesne biçimi kayıtları ve alanları kısıtlar.  | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Son kullanıcıların kendi kayıtlarını okuyup yazmasına izin verir (`{ field, allow, writableFields? }`). | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | `include`'un yükleyebileceği adlandırılmış ilişkiler.                                                   | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Kayıt varyantları (A/B testleri, kampanyalar, tenant başına geçersiz kılmalar).                         | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Tabloyu Studio'da gruplayan etiketler.                                                                  | `string[]`                                                     | `undefined` |

### Feature Flag Yapılandırması

`flags`, projenin [feature flag'lerini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md) anahtara göre tanımlar. `useFlag` (`react-intlayer/flags`, …) veya `getFlag` (`intlayer/flags`) ile okuyun ve Live Content açıkken Studio'dan yeniden derlemeden değiştirin. Geçerli değerler `.intlayer/flag/flags.json` içinde bulunur.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Alan          | Açıklama                                               | Tür                           | Varsayılan                               |
| ------------- | ------------------------------------------------------ | ----------------------------- | ---------------------------------------- |
| `type`        | Değerin türü.                                          | `'boolean'` &#124; `'string'` |                                          |
| `values`      | String flag'in izin verilen değerleri.                 | `string[]`                    | `type: 'string'` için zorunlu            |
| `default`     | Başka hiçbir şey değer belirlemediğinde sunulan değer. | `boolean` &#124; `string`     | `false` veya `values` içindeki ilk değer |
| `description` | Flag'in amacı, Studio'da gösterilir.                   | `string`                      | `undefined`                              |

### Deney Yapılandırması

`experiments`, ziyaretçi başına bir flag'in hangi değerinin sunulacağına ve hangi içeriğin onu izleyeceğine karar verir: hedefleme, kademeli yayınlar ve [A/B testleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md). Kurallar sırayla denenir; uygulanan ilk kural kazanır.

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| Alan           | Açıklama                                                                                                                                                 | Tür        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | Deneyin ayarladığı flag'in anahtarı (`flags.<key>`).                                                                                                     | `string`   |
| `dictionaries` | Varyantı flag'i izleyen sözlükler. Bir string flag değeriyle aynı adlı varyantı, bir boolean flag `true` olduğunda flag'in adını taşıyan varyantı sunar. | `string[]` |
| `database`     | Kayıt varyantı flag'i izleyen veritabanı tabloları.                                                                                                      | `string[]` |
| `rules`        | Ziyaretçi başına kurallar: `target` (bir kitle), `rollout` (ziyaretçilerin sabit bir payı) veya `experiment` (analytics'te karşılaştırılan kollar).      | `Rule[]`   |
| `description`  | Deneyin amacı.                                                                                                                                           | `string`   |

Bir kitle (`when`) `locales`, `countries`, `urlPatterns` (`/blog/*`) ve `devices` ile eşleşebilir. Bir `experiment` kuralı `arms` (`{ value, weight? }`, ilki kontroldür) ve 0 ile 100 arasında bir `allocation` alır.

### Eklentiler (Plugins)

| Alan      | Açıklama                                                                                                 | Tür                |
| --------- | -------------------------------------------------------------------------------------------------------- | ------------------ |
| `plugins` | Intlayer build'i çevresinde sözlükleri başka bir kaynaktan getiren veya başka bir yere yazan eklentiler. | `IntlayerPlugin[]` |

Bir eklenti, Intlayer'ı bir çeviri platformu gibi harici bir sisteme bağlar. Bir kütüphanenin mesaj dosyalarını (JSON, PO, Lingui katalogları…) okumak veya yazmak için bunun yerine [içerik kurallarını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) kullanın: bir proje için `content: { format: "next-intl" }` yeterlidir. [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md) ve [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) eklentileri hâlâ çalışır ve v9 davranışlarını korur.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="intlayer.config.ts dosyası nerede bulunmalıdır?">

Projenizin kökünde, `package.json` dosyasının yanında. Intlayer `intlayer.config.js`, `intlayer.config.mjs`, `intlayer.config.cjs` ve JSON da kabul eder, böylece dosya projenizin kullandığı modül sistemine uyar.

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

Evet. Bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) onları bulundukları yerde okur: `/messages/{locale}.json` için `content: { format: "next-intl" }`, `i18next`, `react-intl`, `vue-i18n` veya `lingui` katalogları (JSON ve PO) için de aynısı. Dosyalar doğruluk kaynağı olarak kalır: derleyicinin çıkardığı içerik ve `fill`'in yapay zeka çevirileri bunlara geri yazılır. [Locale başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md) ayrıca `.content` dosyalarını dile göre bölmenize olanak tanır.

- [içerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)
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
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP destekleyen her editörde aynı yetenekler: tanıma gitme, tüm referansları bulma, çevrilen değerin hover önizlemesi, anahtar ve alanlar için otomatik tamamlama ve hiçbir yerde tanımlanmamış anahtar için uyarı. Geçiş sırasında işe yarayan `i18next`, `react-i18next`, `next-intl` ve `use-intl` çağrılarını da çözer.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar; böylece asistan tahmin yürütmek yerine güncel dokümanlardan yanıt verir ve `intlayer fill` gibi komutları kendisi çalıştırabilir.
- **[Ajan becerileri (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklı skill'ler ve her framework için bir tane; ajana yönlendirme kurulumunuzu ve içerik düğümü tiplerini öğretir.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` koda gömülü string'leri işaretler; statik sözlük anahtarları ve kullanılmayan içerik için ek kurallar da vardır.

</Question>
<Question title="Uygulamama yeni bir dili nasıl eklerim?">

Locale'i `internationalization.locales` listesine ekleyin, ardından mevcut içeriği bu dile çevirmek için `npx intlayer fill` çalıştırın. Üretilen tipler aynı anda güncellenir, böylece yeni locale'i eksik olan bir içerik dosyası sessiz bir fallback yerine tip hatası olur.

</Question>
<Question title="URL'lerimden yerel ön ekini nasıl kaldırırım?">

`routing.mode` değerini ayarlayın. Varsayılan `"prefix-no-default"`, varsayılan locale için `/about`, diğerleri için `/fr/about` verir. `"prefix-all"` her locale'e ön ek ekler. `"no-prefix"` locale'i yoldan tamamen çıkarır ve cookie, header veya domain'den çözer. `"search-params"` onu `/about?locale=fr` gibi query string'e koyar.

</Question>
<Question title="Her dili kendi alan adından sunabilir miyim?">

Evet. `routing.domains` bir locale'i bir hostname'e eşler, örneğin `{ fr: 'example.fr', en: 'example.com' }`. Domain locale'i belirlediği için yola ön ek eklenmez ve `getLocalizedUrl` doğru domain üzerinde mutlak bir URL döndürür.

</Question>
<Question title="Kullanıcının dili nasıl algılanır?">

`routing.storage` üzerinden, öncelik sırasına göre: genellikle önce URL, ardından çerez, daha sonra `Accept-Language` başlığı ve son olarak varsayılan dil.

</Question>
<Question title="routing.enableProxy ne işe yarar?">

Ön ekleri çözen ve yönlendiren middleware olan locale yönlendirme proxy'sini kontrol eder. Ayarlanmazsa proxy çalışır, ancak dev ve preview sunucuları kayıtlı locale'i yönlendirme kaynağı olarak yok sayar, böylece test etmediğiniz bir dile atılmazsınız; production `true` gibi davranır. Locale yönlendirmesini kendiniz yönetmek için `false` yapın.

</Question>
<Question title="importMode static, dynamic ve fetch arasındaki fark nedir?">

URL'deki locale önceliklidir. Yoksa Intlayer, kayıtlı locale'i `routing.storage` içindeki kaynaklardan (cookie, header…), ardından `Accept-Language` header'ından okur, son olarak `defaultLocale` değerine döner. Kullanıcının açık seçimi kaydedilir ve sonraki ziyarette geçerli olur.

</Question>
<Question title="Otomatik çeviri için AI sağlayıcısını ve API anahtarını nereye ayarlamalıyım?">

Yapılandırma dosyasında veya komut satırında `--provider`, `--model` ve `--api-key` ile. Anahtar sizde kalır: çeviri çağrıları makinenizden veya CI runner'ınızdan doğrudan seçtiğiniz sağlayıcıya gider, bu nedenle hiçbir şey üçüncü bir taraf üzerinden geçmez. Bkz. [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md).

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)

</Question>
<Question title="Yapılandırmayı değiştirdikten sonra geliştirme sunucusunu yeniden başlatmam gerekir mi?">

Genellikle hayır. Intlayer watcher'ı `intlayer.config.ts` dosyasını izler: kaydettiğinizde yapılandırmayı yeniden yükler ve sözlükleri tekrar hazırlar, böylece yeni bir locale veya yönlendirme modu içerik değişikliği gibi algılanır. Başka araçlar yapılandırmayı cache'leyebilir; değişiklik görünmüyorsa uygulamayı yeniden başlatın.

</Question>

</FAQ>
