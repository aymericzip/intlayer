---
createdAt: 2026-09-02
updatedAt: 2026-12-20
priority: 8
title: next-intl 2026'da Güncelliğini Yitirdi mi?
description: next-intl, Next.js App Router için varsayılan çözüm haline geldi. Ancak arka planda çalışma zamanı paket şişkinliği ve manuel ad alanı yükü taşımayı sürdürüyor.
keywords:
  - next-intl
  - Intlayer
  - Uluslararasılaştırma
  - i18n
  - Next.js
  - Paket boyutu
  - Blog
  - JavaScript
slugs:
  - blog
  - is-next-intl-outdated
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1617s
---

# next-intl 2026'da Güncelliğini Yitirdi mi?

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1617&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Vercel, App Router yapısını tanıtıp Pages Router'daki yerleşik i18n desteğini sonlandırdığında, `next-intl` bu boşluğu hızla doldurdu. Jan Amann'ın hazırladığı anlaşılır dokümantasyon ve zamanında sağlanan App Router desteği, kütüphaneyi topluluğun bir numaralı tercihi yaptı.

Öyleyse bugün neden güncelliği tartışılıyor?

**Web mimarisi son üç yılda köklü bir değişim geçirdi, ancak `next-intl`'in temel yaklaşımı aynı kaldı.**

Next.js; React Server Components (RSC), akış (streaming) ve derleyici düzeyinde optimizasyonlara odaklanırken, `next-intl` yerelleştirmeyi halen bir çalışma zamanı meselesi olarak görüyor: istemci sağlayıcılarına büyük JSON nesneleri geçiyor, tarayıcıda ICU formatlayıcıları çalıştırıyor ve paket büyümesini önlemek için manuel ad alanı ayrımına güveniyor.

<TOC/>

## Öne Çıkanlar

**Geliştirme temposunda yavaşlama:**

Son 12 ayda `next-intl` ~187 commit kaydetti, bu çalışmaların neredeyse tamamı Next.js sürümleriyle uyumluluk ve hata düzeltmeleri üzerine yoğunlaştı.

**İstemci çalışma zamanı yükü:**

`NextIntlClientProvider` bileşenini `useTranslations()` ile bağlamak, tek bir kelime görüntülemeden önce ~12.8 KB gzipped (51 KB minified) kod ekler, bu da `next-intlayer`'ın (4.3 KB) yaklaşık 3 katıdır.

**%90 oranında içerik sızıntısı:**

Yaygın kurulumlarda, **bir sayfaya aktarılan çevirilerin %89.8'i diğer sayfalara aittir**. Kullanıcı `/contact` sayfasına girdiğinde `/pricing` ve yönetim paneli metinlerini de indirmek zorunda kalır.

**Manuel ad alanı yönetimi:**

Paket şişkinliğini önlemek için ad alanlarını rota rota elle bölmek gerekir, bu da üretim ortamında eksik metin riskini artırır.

**Ticari ortaklık:**

Crowdin'in resmi ortağı olan bir kütüphanenin, CLI içine yerel ve ücretsiz bir yapay zeka çeviri komutu geliştirmesi için ticari bir gerekçesi yoktur.

## Bakım vs. Modern Araçlar

Son 12 aydaki commit hareketliliği:

| Depo                  | Yıldızlar                                                                                                                                              | Toplam commit                                                                                                                                                       | Yıllık commit                                                                                                                                                      | Son commit                                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `amannn/next-intl`    | [![stars](https://img.shields.io/github/stars/amannn/next-intl?style=for-the-badge&label=stars)](https://github.com/amannn/next-intl/stargazers)       | [![commits](https://img.shields.io/github/commit-activity/t/amannn/next-intl?style=for-the-badge&label=commits)](https://github.com/amannn/next-intl/commits)       | [![yearly](https://img.shields.io/github/commit-activity/y/amannn/next-intl?style=for-the-badge&label=%2Fyear)](https://github.com/amannn/next-intl/commits)       | [![last](https://img.shields.io/github/last-commit/amannn/next-intl?style=for-the-badge)](https://github.com/amannn/next-intl/commits)       |
| `aymericzip/intlayer` | [![stars](https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&label=stars)](https://github.com/aymericzip/intlayer/stargazers) | [![commits](https://img.shields.io/github/commit-activity/t/aymericzip/intlayer?style=for-the-badge&label=commits)](https://github.com/aymericzip/intlayer/commits) | [![yearly](https://img.shields.io/github/commit-activity/y/aymericzip/intlayer?style=for-the-badge&label=%2Fyear)](https://github.com/aymericzip/intlayer/commits) | [![last](https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge)](https://github.com/aymericzip/intlayer/commits) |

Geçtiğimiz 12 ayın özeti:

- `amannn/next-intl`: **187 commit** (çoğunlukla sürüm geçişleri ve küçük yamalar).
- `aymericzip/intlayer`: **4.343 commit** (derleyiciler, IDE eklentileri, MCP sunucuları ve çeviri araçları üzerinde kesintisiz geliştirme).

[![Star History Chart](https://api.star-history.com/chart?repos=amannn%2Fnext-intl%2Caymericzip%2Fintlayer&type=date&legend=top-left)](https://star-history.com/#amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="amannn/next-intl,aymericzip/intlayer" />

Kararlı bir kütüphane güven verir. Fakat i18n dünyası evrildi: derleyiciler çağrılmayan çevirileri build aşamasında atıyor, LLM'ler CI süreçlerinde otomatik çeviri sağlıyor ve editörler özel LSP ile yapay zeka asistanlarından yararlanıyor. Sadece runtime'a bağlı bir kütüphanenin bu dönüşüme uyum sağlaması zordur.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## npm indirmeleri

<NpmDownloads packages="next-intl,next-intlayer" period="last-6-months" />

İndirme sayıları en iyi çözümleri değil, en eski çözümleri ödüllendirir. Yıllar önce yayımlanmış bir kütüphane, onu o zaman seçen her proje, her CI çalışması ve ona bağımlı her paket tarafından hâlâ kurulur. Bu sayı yeni bir tercihten çok ataleti ölçer.

Yapay zekâ asistanları bu etkiyi büyütür. `next-intl`, `i18next` ve `vue-i18n` eğitildikleri kodun her yerinde bulunduğu için, alternatifleri karşılaştırmadan bunları varsayılan olarak önerirler. Her öneri indirme sayısını artırır, bu da bir sonraki öneriyi besler. İndirme sayısına değil, benchmark sonuçlarına göre karşılaştırın.

## Next.js 16 App Router Performans Testi

10 rota ve 10 dil içeren tipik bir App Router uygulamasında ölçüm yapılmıştır:

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

> Gerçek tarayıcı ortamlarında gzip sıkıştırmasıyla test edilmiştir. Tüm detaylar [Next.js benchmark raporunda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md).

- [Next.js benchmark raporunda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)

### Kütüphane Ayak İzi

Çeviri metinleri eklenmeden önceki istemci yükü:

| Kütüphane              | Gzipped    | Minified    |
| ---------------------- | ---------- | ----------- |
| `next-intl@4.9.1`      | 12.8 KB    | 51.0 KB     |
| `next-intlayer@8.7.12` | **4.3 KB** | **13.3 KB** |

### Sayfa Ağırlığı ve Veri Sızıntısı

| Kurulum               | Ort. sayfa JS (gz) | Dil sızıntısı | Diğer sayfa sızıntısı | Ort. bileşen (gz) |
| --------------------- | ------------------ | ------------- | --------------------- | ----------------- |
| Temel (i18n yok)      | 150.8 KB           | 0.0%          | 0.0%                  | 0.7 KB            |
| `next-intl` (statik)  | 163.5 KB           | 4.2%          | **89.8%**             | 20.5 KB           |
| `next-intl` (dinamik) | 163.4 KB           | 9.7%          | **89.9%**             | 20.5 KB           |
| `next-intlayer`       | **152.1 KB**       | **0.0%**      | **0.0%**              | **7.2 KB**        |

### Rotalar Arası Veri Sızıntısı Neden Olur?

Klasik `next-intl` projelerinde kök layout tüm sözlüğü tek seferde çeker:

```tsx fileName="app/[locale]/layout.tsx"
export default async function RootLayout({ children, params }) {
  const messages = await getMessages();

  return (
    <html>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

`messages` kök düzeyinde istemci sağlayıcısına teslim edildiğinde, tarayıcı her sayfada tüm kelime havuzunu edinir. `/login` sayfasına giren bir ziyaretçi yardım, rehber ve gösterge paneli içeriklerini de birlikte indirir.

Bunu önlemek için JSON dosyalarını ad alanlarına ayırmak mümkündür. Ancak bu eşleştirmeleri elle yönetmek zahmetlidir ve gözden kaçan eksikliklere yol açar.

Aşağıdaki grafik, sayfa başına yaklaşık 30 KB metin içeren, 1 ila 10 sayfadan oluşan ve 1 ila 10 dile çevrilmiş teorik bir uygulamanın içerik yükünü tahmin eder. İçeriği locale bazında dinamik yüklemek dil eksenini ortadan kaldırır, içeriği bileşen veya rota bazında sınırlamak sayfa eksenini ortadan kaldırır ve yalnızca ikisinin birleşimi yükü sabit tutar.

![Mimariye göre teorik içerik sızıntısı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Intlayer bunu statik analiz ile çözer: [Intlayer derleyicisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) sadece o rotada çağrılan metinleri paketler, rotalar arası sızıntıyı **%0.0'a** indirir.

- [Intlayer derleyicisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

## next-intl Neden Tree-Shaking'e İzin Vermez?

Kütüphanenin arayüzü çalışma zamanında çözülen dinamik dize anahtarlarına dayanır:

<Tabs defaultTab="intlayer" group="techno">
  <Tab label="next-intl" value="next-intl">

```tsx fileName="UserProfile.tsx"
"use client";

import { useTranslations } from "next-intl";

export function UserProfile() {
  const t = useTranslations("UserProfile");

  return <h2>{t("heading")}</h2>;
}
```

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```tsx fileName="UserProfile.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function UserProfile() {
  const { heading } = useIntlayer("user-profile");

  return <h2>{heading}</h2>;
}
```

  </Tab>
</Tabs>

Turbopack ve Webpack, `UserProfile` içinde hangi anahtarların çağrılacağını bilemez. Çalışma anında hata oluşmaması için **paketleyici tüm ad alanını istemci paketine dahil eder**. Intlayer'ın parçalanmış özellikleri sayesinde derleyici erişilen alanları analiz eder ve gereksiz metinleri ayıklar. Detaylar için [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) konusuna göz atın.

- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)

## Geliştirici Deneyimi

### Ayrı JSON Klasörleri vs. Birlikte Konumlandırma

`next-intl` ile metinler `messages/` dizininde koddan uzakta durur. Intlayer ise içerik tanımlarını doğrudan bileşenlerin yanına koyar:

<Tabs defaultTab="intlayer" group="techno">
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "authModal": {
    "title": "Sign in to your account",
    "submitButton": "Continue"
  }
}
```

```json fileName="messages/tr.json"
{
  "authModal": {
    "title": "Hesabınıza giriş yapın",
    "submitButton": "Devam Et"
  }
}
```

```tsx fileName="AuthModal.tsx"
import { useTranslations } from "next-intl";

export const AuthModal = () => {
  const t = useTranslations("authModal");
  return (
    <form>
      <h2>{t("title")}</h2>
      <button type="submit">{t("submitButton")}</button>
    </form>
  );
};
```

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="AuthModal.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "auth-modal",
  content: {
    title: t({
      en: "Sign in to your account",
      tr: "Hesabınıza giriş yapın",
    }),
    submitButton: t({
      en: "Continue",
      tr: "Devam Et",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="AuthModal.tsx"
import { useIntlayer } from "next-intlayer";

export const AuthModal = () => {
  const { title, submitButton } = useIntlayer("auth-modal");
  return (
    <form>
      <h2>{title}</h2>
      <button type="submit">{submitButton}</button>
    </form>
  );
};
```

  </Tab>
</Tabs>

`AuthModal.tsx` bileşenini taşıdığınızda veya sildiğinizde, çevirileri de birlikte taşınır ya da silinir.

### Otomatik Tamamlama vs. Kesin Tip Denetimi

`next-intl` içinde `IntlMessages` arayüzünü genişletmek ana dile göre otomatik tamamlama sunar:

```ts fileName="global.d.ts"
import en from "./messages/en.json";

type Messages = typeof en;

declare global {
  interface IntlMessages extends Messages {}
}
```

Ancak yalnızca temel dil doğrulanır. `tr.json` içinden bir anahtar silindiğinde TypeScript hata vermez, CI başarılı görünür ve kullanıcılar boş metinlerle karşılaşır.

Intlayer, tipleri tüm bildirimlerden çıkarır. [`strictMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) modu etkinleştirildiğinde herhangi bir dildeki eksik çeviri derleme hatası oluşturur.

- [`strictMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

### Araç Ekosistemi ve Yapay Zeka

| Özellik                      | `next-intl` | Intlayer                                                                                                              |
| ---------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------- |
| **VS Code Eklentisi**        | ❌ Yok      | ✅ [Resmi eklenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)                |
| **Language Server (LSP)**    | ❌ Yok      | ✅ [Özel LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)                                   |
| **MCP Sunucusu (AI İçin)**   | ❌ Yok      | ✅ [Entegre MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)                |
| **Ajan Becerileri (Skills)** | ❌ Yok      | ✅ [Kullanıma hazır beceriler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)         |
| **Görsel CMS**               | ❌ Yok      | ✅ [Ücretsiz ve Açık Kaynak](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) |

Entegre LSP ve MCP sunucuları sayesinde yapay zeka kodlama asistanları projenin içerik yapısını eksiksiz algılar ve çevirileri hatasız biçimde tamamlar.

## Crowdin Ortaklığı

`next-intl` resmi olarak Crowdin ile ortaklık yürütmektedir. Sponsorluklar açık kaynağı destekler ancak yol haritasını da şekillendirir: harici TMS platformlarına istemci olacak şekilde kurgulanan `next-intl`, CLI içine yerel ve ücretsiz bir yapay zeka çeviri komutu entegre etmeye odaklanmaz.

Intlayer bu araçları standart olarak sunar:

**Yerel Yapay Zeka Doldurma (`intlayer fill`):**

Eksik çevirileri OpenAI, Anthropic, Mistral veya Gemini API anahtarlarınızla otomatik tamamlar.

**Kendi Sunucunuzda Barındırılabilir Görsel CMS:**

Teknik olmayan ekiplerin Git ile entegre biçimde metin düzenlemesi için [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) kullanın.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

**Özgür Açık Kaynak Lisansı:**

Tüm araçlar Apache 2.0 lisansı altındadır.

## next-intl Hangi Durumlarda Halen Tercih Edilebilir?

<AccordionGroup>
<Accordion header="Kapsamlı ICU MessageFormat Gereksinimleri">

Uygulamanız iç içe geçmiş çoğul kurallarına ve gelişmiş sıralama biçimlendiricilerine dayanıyorsa, `next-intl` olgun bir ICU desteğine sahiptir.

</Accordion>
<Accordion header="Oturmuş Crowdin Süreçleri">

Hali hazırda çeviri operasyonunu Crowdin üzerinde yürüten ekipler için `next-intl` entegrasyonu oldukça kolaydır.

</Accordion>
<Accordion header="Sorunsuz Çalışan Mevcut Sistemler">

Mevcut projeniz ihtiyaçlarınızı karşılıyor ve paket boyutu sizin için bir sorun teşkil etmiyorsa, geçiş zorunlu değildir.

</Accordion>
</AccordionGroup>

## Mevcut next-intl Yapılandırmamı Nasıl Geliştirebilirim?

Intlayer, `next-intl` kütüphanesinin fonksiyon ve kanca (hook) imzalarını (`useTranslations`, `getTranslations` ve yönlendirme yardımcıları) birebir koruyan doğrudan uyumluluk paketleri sunar. Derleyici seviyesindeki optimizasyonlardan yararlanmak için bileşenlerinizi sıfırdan yazmanıza gerek yoktur.

Kurulum tek bir komutla tamamlanır:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Bu etkileşimli CLI aracı:

1. `@intlayer/next-intl` uyumluluk paketini yükler.
2. Paketleyici takma adlarını (alias) yapılandırarak mevcut import'larınızın (`next-intl`, `next-intl/server`) doğrudan Intlayer'a yönlendirilmesini sağlar; böylece eski kütüphaneyi `package.json` dosyasından kaldırabilirsiniz.
3. Editörde Dil Sunucusu (LSP) teşhislerini anında açar, sayfalar arası çeviri sızıntılarını ortadan kaldırır (tam tree-shaking) ve büyük bir yeniden yapılandırma gerektirmeden yerel yapay zeka çeviri iş akışlarını etkinleştirir.

Ayrıntılı adımlar için hazırladığımız kılavuzları inceleyin:

- **Doğrudan Uyumluluk:** [`next-intl` uyumluluk katmanı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md) ile mevcut `useTranslations` kodlarınızı değiştirmeden koruyun.
- **Rehberli Geçiş:** Eski JSON dosyalarınızı [next-intl geçiş kılavuzumuz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md) ile yapılandırılmış sözlüklere dönüştürün.
- **Hibrit Model:** Arayüzde `next-intl` kullanmaya devam ederken, yerel yapay zeka çevirisinden yararlanmak için [Intlayer'ı next-intl ile birleştirin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_next-intl.md).

Sitenizin boyutunu ve sızıntılarını ücretsiz [i18n SEO Tarayıcısı](https://intlayer.org/i18n-seo-scanner) ile inceleyin:

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Ek Kaynaklar

- [Next.js i18n Benchmark: Ayrıntılı Performans Analizi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md)
- [i18next 2026'da Güncelliğini Yitirdi mi?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/is_i18next_outdated.md)
- [Derleyici Odaklı Uluslararasılaştırmanın Önemi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)
