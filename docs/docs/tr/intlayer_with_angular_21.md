---
createdAt: 2025-04-18
updatedAt: 2026-12-23
priority: 9
title: "Angular 22 i18n - Uygulamanızı çevirmek için eksiksiz kılavuz"
description: "Vite kullanan Angular 22'de Intlayer kurulumu: bileşenlerin yanında tipli içerik, dil başına ayrı derleme olmadan locale değişimi ve SEO."
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Angular
  - JavaScript
slugs:
  - doc
  - environment
  - angular
applicationTemplate: https://github.com/aymericzip/intlayer-angular-22-template
applicationShowcase: https://angular-22.intlayer.org/
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` ve `compiler.output` yerine içerik kurallarını kullanın"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Yerelleştirilmiş route'lar ve linkler eklendi: `localeMap`, `localizeHref` ve `localize`. Özel esbuild builder'ı, angular-intlayer builder'larıyla değiştirildi"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Angular builder sürümü Angular ana sürümüne sabitlendi"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API kullanımı doğrudan özellik erişimine güncellendi"
  - version: 8.0.0
    date: 2026-01-26
    changes: "Kararlı sürüm yayınlandı. init komutu eklendi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "İlk sürüm geçmişi"
author: aymericzip
---

# Angular 22 (Vite) web sitenizi Intlayer kullanarak çevirin

## İçindekiler

<TOC/>

## Neden alternatifler yerine Intlayer?

Intlayer'ın `ngx-translate` ve `angular-l10n`'ten farkı:

<AccordionGroup>
<Accordion header="Tam Açısal kapsama">

Intlayer, **bileşen düzeyinde içerik kapsamı**, **tembel yüklü çeviriler** ve uluslararasılaştırmayı (i18n) ölçeklendirmek için gereken tüm özellikleri sunarak Angular ile mükemmel çalışacak şekilde optimize edilmiştir.

</Accordion>
<Accordion header="Bundle boyutu">

İçerik, dil başına tek bir büyük JSON dosyasında değil bileşen bazında tanımlanır ve `build.purge`, kodunuzun hiç okumadığı alanları production build'lerinden çıkarır.

</Accordion>
<Accordion header="Sürdürülebilirlik">

Uygulamanızın içeriğinin kapsamını belirlemek, büyük ölçekli uygulamalar için **bakımı kolaylaştırır**. İçerik kod tabanınızın tamamını gözden geçirmenin zihinsel yükü olmadan, tek bir özellik klasörünü çoğaltabilir veya silebilirsiniz. Ayrıca Intlayer, içeriğinizin doğruluğunu sağlamak için **tamamen tiplendirilmiş (fully typed)tır**.

</Accordion>
<Accordion header="Yapay Zeka Temsilcisi">

İçeriğin bir arada konumlandırılması **Büyük Dil Modellerinin (LLM'ler) ihtiyaç duyduğu bağlamı azaltır**. Intlayer ayrıca eksik çevirileri test etmek için **CLI** gibi bir araç paketiyle birlikte gelir**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)** ve **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**, geliştirici deneyimini (DX) yapay zeka için daha da sorunsuz hale getirmek için ajanlar.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)

</Accordion>
<Accordion header="Otomasyon">

`intlayer fill`, eksik içeriği CI/CD'niz dahil seçtiğiniz LLM ile çevirir: yalnızca yapay zeka sağlayıcınıza ödeme yaparsınız. Derleyici bileşenlerinizin metnini çıkarır, Intlayer Studio ise arka planda çevirir:

- [web platformu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
<Accordion header="Performans">

Büyük JSON dosyalarını bileşenlere bağlamak performans ve tepkime sorunlarına yol açabilir. Intlayer, içerik yüklemenizi derleme sırasında optimize eder.

</Accordion>
<Accordion header="Non-dev ile ölçeklendirme">

Bir i18n çözümünden çok daha fazlası olan Intlayer, **kendi kendine barındırılan bir [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)** ve **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)** çok dilli içeriğinizi **gerçek zamanlı** olarak yönetmenize yardımcı olarak çevirmenler, metin yazarları ve diğer ekip üyeleriyle işbirliğini kusursuz hale getirir. İçerik yerel olarak ve/veya uzaktan depolanabilir.

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Intlayer'ı Bir Angular Uygulamasına Kurmak İçin Adım Adım Kılavuz

<Tabs defaultTab="code">
  <Tab label="Kod" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-angular-22-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Uygulamanızı Intlayer kullanarak nasıl uluslararasılaştırabilirsiniz"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://angular-22.intlayer.org/"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-angular-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub'da [Uygulama Şablonunu](https://github.com/aymericzip/intlayer-angular-22-template) görüntüleyin.

<Steps>
<Step number={1} title="`intlayer init` ile hızlı kurulum">

Projenizin kök dizininde `init` komutunu çalıştırın:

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

Komut framework'ünüzü ve paket yöneticinizi algılar, ardından:

- stack'inize uygun Intlayer paketlerini yükler
- `intlayer.config.ts` yapılandırma dosyasını oluşturur
- Intlayer tiplerini `tsconfig.json` dosyasına, `.intlayer` klasörünü `.gitignore` dosyasına ekler
- `angular.json` içindeki `build`, `serve` ve `test` hedeflerini Intlayer builder'larına yönlendirir
- projeniz ESLint, oxlint veya Prettier kullanıyorsa Intlayer lint ve Prettier plugin'lerini kaydeder

`--interactive` ile ayrıca locale'in URL'lerinizde nasıl görüneceğini ve içeriğinizi nasıl tanımladığınızı sorar, ardından isteğe bağlı araçlar eklemenizi sağlar: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2. ila 4. adımlar tamamlanmıştır: oluşturulan dosyaları kontrol edin, locale'lerinizi `intlayer.config.ts` dosyasına ekleyin ve 5. adımla devam edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Paketleri paket yöneticinizle yükleyin:

```bash packageManager="npm"
npm install intlayer angular-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer
```

```bash packageManager="bun"
bun add intlayer angular-intlayer
```

- **intlayer**

  Yapılandırma yönetimi, çeviri, [içerik bildirimi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md), dönüştürme ve [CLI komutları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) için uluslararasılaştırma araçları sağlayan çekirdek paket.

- **angular-intlayer**
  Intlayer'ı Angular uygulamasıyla bütünleştiren paket. Angular uluslararasılaştırması için bağlam sağlayıcılar ve kancalar ile içeriğinizi derleyen Angular CLI builder'larını sunar.

</Step>
<Step number={3} title="Projenizin Yapılandırması">

### Mimari

`src/app/app.config.ts` içinde kaydedilen `provideIntlayer()`, her bileşenin içeriğini `useIntlayer` sinyali üzerinden okumasını sağlar. `angular.json` içindeki `angular-intlayer` builder'ları Angular CLI'yi Intlayer eklentisiyle çalıştırır; eklenti içerik tanımlarınızı derler ve izler. Bunları `src/app/` içinde bileşenlerinizin yanına koyun.

```bash
.
├── src
│   ├── app
│   │   ├── app.component.html        # Root template reading the content signal
│   │   ├── app.component.ts          # Root component using useIntlayer
│   │   ├── app.config.ts             # Application config with provideIntlayer()
│   │   ├── app.content.ts            # App content declaration
│   │   └── locale-switcher.component.ts
│   └── main.ts
├── angular.json                      # angular-intlayer builders for build, serve and test
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Yapılandırma

Uygulamanızın dillerini yapılandırmak için bir yapılandırma dosyası oluşturun:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Diğer dilleriniz
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Bu yapılandırma dosyası aracılığıyla yerelleştirilmiş URL'ler, ara yazılım yönlendirmesi, çerez adları, içerik bildirimlerinizin konumu ve uzantısı oluşturabilir, konsoldaki Intlayer günlüklerini devre dışı bırakabilir ve daha fazlasını yapabilirsiniz. Kullanılabilir parametrelerin tam listesi için [yapılandırma belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) başvurun.

- [yapılandırma belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Step>
<Step number={4} title="Intlayer'ı Angular Yapılandırmanıza Entegre Edin">

<Tabs>

<Tab label="Intlayer builder'ları" value="intlayer-builders">

`angular.json` içinde `build`, `serve` ve `test` hedeflerini Intlayer builder'larına yönlendirin:

```json5 fileName="angular.json"
{
  "projects": {
    "your-app-name": {
      "architect": {
        "build": {
          "builder": "angular-intlayer:application", // replace "@angular/build:application"
          // ...
        },
        "serve": {
          "builder": "angular-intlayer:dev-server", // replace "@angular/build:dev-server"
          // ...
        },
        "test": {
          "builder": "angular-intlayer:unit-test", // replace "@angular/build:unit-test"
        },
      },
    },
  },
}
```

Bu builder'lar Angular'ın kendi builder'larını Intlayer eklentisiyle çalıştırır: içerik bildirimleriniz uygulamayla birlikte derlenir, `ng serve` çalışırken yeniden derlenir ve `ng test` için kullanılabilir olur. `angular.json` dosyasının diğer seçenekleri ve `ng` bayrakları aynı kalır.

Başka esbuild eklentileri eklemek için bunları `build` hedefinin `plugins` seçeneğinde dosya veya paket olarak listeleyin. Her biri varsayılan olarak bir eklenti, bir eklenti dizisi ya da bunları döndüren bir fonksiyon dışa aktarır:

```json5 fileName="angular.json"
"build": {
  "builder": "angular-intlayer:application",
  "options": {
    "plugins": ["./esbuild.plugins.ts"],
    // ...
  },
},
```

> Projeniz hâlâ `@angular-devkit/build-angular` ile mi derleniyor? `@angular/build` paketini Angular ile aynı ana sürümde geliştirme bağımlılığı olarak yükleyin.

</Tab>

<Tab label="Özel esbuild builder" value="custom-esbuild">

Zaten özel bir esbuild builder'ı mı kullanıyorsunuz (`@angular-builders/custom-esbuild`, Nx)? Onu koruyun ve Intlayer eklentisini onun esbuild eklentilerine ekleyin:

```typescript fileName="esbuild.plugins.ts"
import { intlayerEsbuildPlugin } from "angular-intlayer/esbuild";

export default [intlayerEsbuildPlugin()];
```

Ardından bu dosyayı `angular.json` içindeki `build` hedefinde listeleyin:

```json5 fileName="angular.json"
{
  "projects": {
    "your-app-name": {
      "architect": {
        "build": {
          "builder": "@angular-builders/custom-esbuild:application", // replace "@angular/build:application"
          "options": {
            "plugins": ["./esbuild.plugins.ts"],
            // ...
          },
        },
        "serve": {
          "builder": "@angular-builders/custom-esbuild:dev-server", // replace "@angular/build:dev-server"
          // ...
        },
        "test": {
          "builder": "angular-intlayer:unit-test", // replace "@angular/build:unit-test"
        },
      },
    },
  },
}
```

`angular-intlayer:unit-test` builder'ı `build` hedefinin eklentilerini okur ve `ng test --watch=false` testler bittiğinde sonlanır.

`define` ve `prebundle.exclude` seçeneklerine gerek yoktur: eklenti `process.env` değerini tanımlar ve Intlayer paketlerini Vite'ın pre-bundling adımının dışında tutar.

Nx, eklenti dosyalarını TypeScript derlemeden yükler: dosyayı `esbuild.plugins.mjs` olarak adlandırın ve `angular.json` içinde bu dosyaya başvurun.

</Tab>

</Tabs>

</Step>
<Step number={5} title="İçeriğinizi Bildirin">

Çevirileri depolamak için içerik bildirimlerinizi oluşturun ve yönetin:

```tsx fileName="src/app/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    congratulations: t({
      en: "Congratulations! Your app is running. 🎉",
      fr: "Félicitations! Votre application est en cours d'exécution. 🎉",
      es: "¡Felicidades! Tu aplicación está en ejecución. 🎉",
    }),
    exploreDocs: t({
      en: "Explore the Docs",
      fr: "Explorer les Docs",
      es: "Explorar los Docs",
    }),
    learnWithTutorials: t({
      en: "Learn with Tutorials",
      fr: "Apprendre avec les Tutoriels",
      es: "Aprender con los Tutoriales",
    }),
    cliDocs: "CLI Docs",
    angularLanguageService: t({
      en: "Angular Language Service",
      fr: "Service de Langage Angular",
      es: "Servicio de Lenguaje Angular",
    }),
    angularDevTools: "Angular DevTools",
    github: "Github",
    twitter: "Twitter",
    youtube: "Youtube",
  },
} satisfies Dictionary;

export default appContent;
```

> İçerik bildirimleriniz uygulamanızın herhangi bir yerinde tanımlanabilir: projedeki tüm `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` dosyaları okunur. Nerede aranacaklarını sınırlamak için [içerik kurallarını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) kullanın.

> Daha fazla ayrıntı için [içerik bildirimi belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bakın.

- [içerik bildirimi belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

</Step>
<Step number={6} title="Kodunuzda Intlayer'dan Yararlanın">

Tüm Angular uygulamanız boyunca Intlayer'ın uluslararasılaştırma özelliklerinden yararlanmak için, Intlayer'ı uygulamanızın yapılandırmasında sağlamanız gerekir.

```typescript fileName="src/app/app.config.ts"
import { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideIntlayer } from "angular-intlayer";
import { routes } from "./app.routes";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideIntlayer(), // Intlayer sağlayıcısını buraya ekleyin
  ],
};
```

Ardından, herhangi bir bileşende `useIntlayer` işlevini kullanabilirsiniz.

```typescript fileName="src/app/app.component.ts"
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {
  content = useIntlayer("app");
}
```

Ve şablonunuzda:

```html fileName="src/app/app.component.html"
<div class="content">
  <h1>{{ content().title }}</h1>
  <p>{{ content().congratulations }}</p>
</div>
```

Intlayer içeriği bir `Signal` olarak döndürülür, böylece değerlere sinyali çağırarak erişebilirsiniz: `content().title`.

</Step>
<Step number={7} title="İçeriğinizin dilini değiştirin" isOptional={true}>

Dili değiştirmek için `useLocale` içinden `setLocale` çağırın: içerik locale ile birlikte güncellenir.

Diller arasında geçiş yapmak için bir bileşen oluşturun:

```typescript fileName="src/app/locale-switcher.component.ts"
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { useLocale } from "angular-intlayer";

@Component({
  selector: "app-locale-switcher",
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="locale-switcher">
      <select
        [value]="locale()"
        (change)="setLocale($any($event.target).value)"
      >
        @for (loc of availableLocales; track loc) {
          <option [value]="loc">{{ loc }}</option>
        }
      </select>
    </div>
  `,
})
export class LocaleSwitcherComponent {
  localeCtx = useLocale();

  locale = this.localeCtx.locale;
  availableLocales = this.localeCtx.availableLocales;
  setLocale = this.localeCtx.setLocale;
}
```

Sonra bu bileşeni `app.component.ts` dosyanızda kullanın:

```typescript fileName="src/app/app.component.ts"
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { useIntlayer } from "angular-intlayer";
import { LocaleSwitcherComponent } from "./locale-switcher.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, LocaleSwitcherComponent],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {
  content = useIntlayer("app");
}
```

</Step>
<Step number={8} title="Route'larınızı ve linklerinizi yerelleştirin" isOptional={true}>

Varsayılan routing modunda (`prefix-no-default`) her dile kendi URL'lerini (`/about`, `/fr/about`) vermek için route'larınızı `localeMap` ile her dil için tanımlayın. Guard, route'un dilini ayarlar:

```typescript fileName="src/app/app.routes.ts"
import type { Routes } from "@angular/router";
import { useLocale } from "angular-intlayer";
import { localeMap } from "intlayer";
import { AboutComponent } from "./about.component";
import { HomeComponent } from "./home.component";

const pageRoutes: Routes = [
  { path: "", component: HomeComponent },
  { path: "about", component: AboutComponent },
];

export const routes: Routes = localeMap(({ locale, urlPrefix }) => ({
  path: urlPrefix.slice(1),
  canActivate: [
    () => {
      useLocale().setLocale(locale);
      return true;
    },
  ],
  children: pageRoutes,
}));
```

Dil değiştirici ardından mevcut sayfanın yerelleştirilmiş URL'sine gider:

```typescript fileName="src/app/locale-switcher.component.ts"
import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { useLocale } from "angular-intlayer";
import { getLocalizedUrl, type LocalesValues } from "intlayer";

@Component({
  selector: "app-locale-switcher",
  standalone: true,
  template: `
    <select (change)="switchLocale($any($event.target).value)">
      @for (localeItem of availableLocales; track localeItem) {
        <option [value]="localeItem" [selected]="localeItem === locale()">
          {{ localeItem }}
        </option>
      }
    </select>
  `,
})
export class LocaleSwitcherComponent {
  private router = inject(Router);
  private localeContext = useLocale();

  locale = this.localeContext.locale;
  availableLocales = this.localeContext.availableLocales;

  switchLocale(locale: LocalesValues) {
    this.router.navigateByUrl(getLocalizedUrl(this.router.url, locale));
  }
}
```

`<a routerLink="/about">` Fransız okuyucuları İngilizce sayfaya götürür. Linklerinizi bu pipe ile mevcut dile göre yerelleştirin:

```typescript fileName="src/app/localize-href.pipe.ts"
import { Pipe, type PipeTransform } from "@angular/core";
import { useLocale } from "angular-intlayer";
import { localizeHref } from "intlayer";

@Pipe({ name: "localizeHref", standalone: true, pure: false })
export class LocalizeHrefPipe implements PipeTransform {
  private locale = useLocale().locale;

  transform(href: string): string {
    return localizeHref(href, this.locale());
  }
}
```

`RouterLink` ve `LocalizeHrefPipe`'ı bileşeninizin `imports` listesine ekleyin, ardından:

```html
<a [routerLink]="'/about' | localizeHref">About</a>
```

Harici linkler, göreli yollar (`#faq`, `../`) ve dosyalar (`/logo.png`) olduğu gibi kalır.

<Tabs group="localized-link">
  <Tab label="Bileşen" value="component">

Kodda hedefi aynı şekilde yerelleştirin. Aşağıdaki fonksiyonla `navigate("/about")` `/fr/about` adresine gider:

```typescript fileName="src/app/localized-navigate.ts"
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { useLocale } from "angular-intlayer";
import { localizeHref } from "intlayer";

export const injectLocalizedNavigate = () => {
  const router = inject(Router);
  const { locale } = useLocale();

  return (url: string) => router.navigateByUrl(localizeHref(url, locale()));
};
```

  </Tab>
  <Tab label="localize()" value="localize">

`Router`'ı `localize` ile sarın: `router.navigateByUrl("/about")` ve `router.navigate(["/about"])` `/fr/about` adresine gider.

```typescript fileName="src/app/localized-router.ts"
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { localize } from "angular-intlayer/navigation";

export const injectLocalizedRouter = () => localize(inject(Router));
```

- Başka bir dile gitmek için `locale` verin: `localize(inject(Router), { locale: "es" })`.

  </Tab>

</Tabs>

</Step>

</Steps>

### TypeScript'i Yapılandırın

Intlayer, TypeScript'in faydalarından yararlanmak ve kod tabanınızı daha güçlü kılmak için modül büyütme (Module Augmentation) kullanır.

<Columns>
  <Column>

![Otomatik tamamlama](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Çeviri hatası](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

TypeScript yapılandırmanızın otomatik oluşturulmuş türleri içerdiğinden emin olun.

```json5 fileName="tsconfig.json"
{
  // ... Mevcut TypeScript yapılandırmalarınız
  "include": [
    // ... Mevcut TypeScript yapılandırmalarınız
    ".intlayer/**/*.ts", // Otomatik oluşturulan türleri dahil et
  ],
}
```

### Git Yapılandırması

Intlayer tarafından oluşturulan dosyaların göz ardı edilmesi önerilir.

Bunu yapmak için, `.gitignore` dosyanıza aşağıdaki talimatları ekleyebilirsiniz:

```bash
# Intlayer tarafından oluşturulan dosyaları yoksay
.intlayer
```

### VS Code Uzantısı

Resmi **Intlayer VS Code Extension** eklentisini yükleyin:

- [VS Code Marketplace'ten yükleyin](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Bu uzantı şunları sağlar:

- Çeviri anahtarları için **otomatik tamamlama**.
- Eksik çeviriler için **gerçek zamanlı hata algılama**.
- Çevrilmiş içeriğin **satır içi önizlemeleri**.
- Çevirileri kolayca oluşturmak ve güncellemek için **hızlı eylemler**.

![Home.tsx içindeki useIntlayer üzerinde F12, home.content.ts içerik dosyasını açar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Uzantının nasıl kullanılacağına dair daha fazla ayrıntı için [Intlayer VS Code Uzantı belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md) başvurun.

- [Intlayer VS Code Uzantı belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

### Daha İleri Gidin

Daha ileri gitmek için [görsel düzenleyiciyi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) uygulayabilir vey[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) kullanarak içeriğinizi dışsallaştırabilirsiniz.

![Görsel editör: uygulamada seçilmiş bir metin ve yan panelde İngilizce, Fransızca ve İspanyolca değerleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [görsel düzenleyiciyi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Angular uygulamasını uluslararasılaştırmak için hangi farklı çözümler mevcuttur?">

- **`@angular/localize`**, yerleşik i18n: mesajlar XLIFF'e çıkarılır ve her locale ayrı bir build olarak derlenir; yani dil başına bir deployment artifact'i olur ve çalışma zamanında locale değiştirilemez.
- **`ngx-translate`** ve **`Transloco`**: bir servis üzerinden yüklenen çalışma zamanı JSON katalogları; locale değiştirilebilir ama build time typing yoktur.
- **`Intlayer`**: en gelişmiş çözüm. İçerik codebase'in herhangi bir yerinde ([her bileşenin yanında veya merkezi olarak](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md)) tanımlanır ve build time'da derlenir; tam typed'dır, çalışma zamanında locale değiştirme, AI çevirisi, görsel editör ve Intlayer Studio sunar. Standalone bileşenler, Signal girdileri ve Vite tabanlı yeni derleme mimarisiyle uyumludur.

`@angular/localize`'dan ayrılmanın yaygın nedeni locale başına bir build modelidir. Intlayer tek bir build tutar ve dili çalışma zamanında değiştirir. Bkz. [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md).

- [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md)

</Question>
<Question title="i18n Angular paket boyutuma ne kadar ekler?">

Angular builder'ları, Vite ve Next.js eklentilerinin yaptığı gibi `useIntlayer` çağrılarını bileşen ve locale başına bir sözlük yükleyecek şekilde yeniden yazmaz; bu yüzden tanımlı tüm locale'ler içeriğinizle birlikte gönderilir. Kodunuzun hiç okumadığı alanları çıkarmak için `build.purge: true` ayarlayın. [Dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md), [bundle optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) ve [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md) sayfalarına bakın.

- [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)
- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [kıyaslama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)

</Question>
<Question title="`ngx-translate`, `Transloco` veya `@angular/localize`'dan şablonlarımı yeniden yazmadan geçiş yapabilir miyim?">

Büyük ölçüde evet. İçeriği taşımak için [ngx-translate geçiş kılavuzunu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/ngx-translate.md) veya [Transloco geçiş kılavuzunu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/transloco.md) izleyin. Kademeli olarak da geçiş yapabilirsiniz: [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md) mevcut JSON kataloglarınızı doğruluk kaynağı olarak tutar ve Intlayer sözlüklerini bunlardan üretir; böylece şablonları tek tek taşırken iki katman senkronize kalır.

- [ngx-translate geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/ngx-translate.md)
- [Transloco geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/transloco.md)
- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)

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

Tam otomatik bir akış için [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md), aynı işlemi build time'da JSX, TSX, Vue ve Svelte kaynakları üzerinde yapar ve sözlükleri her değişiklikte üretir; böylece elle bakılacak anahtar kalmaz. Statik analizle çalıştığı için yalnızca çalışma zamanında var olan string'lere erişemez ve kullanıcıya gösterilen metni uygulama mantığından ayırmak için birkaç annotation gerektirir.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Question>
<Question title="Hangi editör ve AI aracı araçları mevcuttur?">

Beş araç, hepsi isteğe bağlı:

- **[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir `useIntlayer` anahtarından onu tanımlayan içerik dosyasına atlayın, bir bileşenden içerik çıkarın ve build, fill, test, push ve pull komutlarını komut paletinden veya Intlayer sekmesinden çalıştırın.
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP destekleyen her editörde aynı yetenekler: tanıma gitme, tüm referansları bulma, çevrilmiş değerin hover önizlemesi, anahtar ve alan otomatik tamamlama ve hiçbir yerde tanımlanmamış anahtar için uyarı. Ayrıca `i18next`, `react-i18next`, `next-intl` ve `use-intl` çağrılarını da çözümler; bu, geçiş sırasında işe yarar.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'yi Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar; asistan tahmin yürütmek yerine güncel dokümanlardan yanıt verir ve `intlayer fill` gibi komutları kendisi çalıştırabilir.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklı skill'ler ve her framework için bir tane; ajana yönlendirme kurulumunuzu ve içerik düğümü tiplerini öğretir.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` sabit yazılmış string'leri işaretler; statik sözlük anahtarları ve kullanılmayan içerik için başka kurallar da vardır.

</Question>
<Question title="Intlayer Angular signals ve standalone bileşenleri destekliyor mu?">

Evet. İçerik signal'ler aracılığıyla sunulur, bu nedenle locale değiştiğinde şablon sayfa yeniden yüklenmeden yeniden render edilir ve provider diğer standalone provider'lar gibi kaydedilir.

</Question>
<Question title="Her dil için ayrı bir build gerekir mi?">

Hayır. Bu `@angular/localize` modelidir. Intlayer ile tek bir build tanımlı tüm locale'lere hizmet eder ve etkin dil çalışma zamanında URL, cookie veya `Accept-Language` başlığından belirlenir.

</Question>
<Question title="Dili çalışma zamanında nasıl değiştiririm?">

7. ve 8. adımlar bunu anlatır. adımda ele alınıyor. `useLocale` aktif locale'i, tanımlı locale'leri ve seçimi kalıcı hale getiren bir setter'ı sunar; `getLocalizedUrl` ise mevcut yolu yeniden yazar, böylece kullanıcı dil değiştirdikten sonra aynı rotada kalır.

</Question>
<Question title="Bir Angular uygulamasını AI ile otomatik olarak nasıl çevirebilirim?">

Eksik çevirileri seçtiğiniz LLM ile, kendi sağlayıcınızı ve API anahtarınızı kullanarak dolduran `npx intlayer fill` komutunu çalıştırın. `--git-diff` çalıştırmayı daldaki değişen içerikle sınırlar. Bkz. [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) ve [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md).

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)

</Question>
<Question title="Intlayer çoğulları, cinsiyeti ve zengin metni (rich text) destekliyor mu?">

Evet: [çoğul biçimler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md), [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md), koşullar, [eklemeler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md) ve sayılar, tarihler ve para birimleri için [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md).

- [çoğul biçimler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md)
- [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md)
- [eklemeler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md)

</Question>
<Question title="Eksik çevirileri yayınlamadan önce nasıl yakalarım?">

CI'da `npx intlayer test` komutunu çalıştırın. Tanımlı bir locale'de içerik eksik olduğunda build'i başarısız kılar. [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md) aynı hataları siz yazarken bildirir. Bkz. [içeriğinizi test etme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/testing.md).

- [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [içeriğinizi test etme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/testing.md)

</Question>
<Question title="Çevirmenler koda dokunmadan içeriği nasıl düzenleyebilir?">

Kendi altyapınızda çalışan ve herkesin çalışan uygulama üzerinde metni yerinde düzenlemesine olanak tanıyan [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) ya da içeriği dışsallaştırarak dağıtım yapmadan değiştirilebilmesini sağlayan [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) aracılığıyla.

- [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Question>
<Question title="Intlayer ücretsiz ve açık kaynaklı mı?">

Evet, ticari kullanım dahil Apache 2.0 lisansı altında. Barındırılan Studio, isteğe bağlı ücretli bir hizmettir ve [kendi sunucunuzda barındırılabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

- [kendi sunucunuzda barındırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>

</FAQ>
