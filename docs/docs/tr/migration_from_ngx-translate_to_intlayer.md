---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "ngx-translate'den Intlayer'a geçiş"
description: "Bir Angular uygulamasını adım adım ngx-translate'den Intlayer'a taşıyın. translate pipe'ı, translate direktifi ve TranslateService @intlayer/ngx-translate compat adapter'ı ile çalışmaya devam eder."
keywords:
  - ngx-translate
  - "@ngx-translate/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - Angular
slugs:
  - doc
  - migration
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Mesaj dosyalarını `syncJSON` / `syncPO` eklentisi yerine bir içerik kuralıyla okuma"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Özel esbuild builder'ı, angular-intlayer builder'larıyla değiştirildi"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# ngx-translate'den Intlayer'a geçiş

## Neden ngx-translate'den Intlayer'a geçmeli?

<AccordionGroup>
<Accordion header="HTTP loader yok">

ngx-translate locale dosyalarını çalışma zamanında `TranslateHttpLoader` ile indirir ve bu ilk render'ı geciktirir. Intlayer sözlükleri build sırasında derler, böylece çeviriler hemen kullanılabilir.

</Accordion>
<Accordion header="Sürdürülebilirlik">

`useIntlayer` ile anahtarlar sözlüklerinize göre **tiplidir**: geçersiz bir anahtar build sırasında hata verir. Compat pipe ve servisi düz string anahtar alır. İçerik, onu kullanan bileşenlerin yanında durabilir.

</Accordion>
<Accordion header="Yapay zeka ajanı">

Bileşenlerin yanındaki içerik, LLM'ler için **gereken bağlamı azaltır**. Intlayer eksik çevirileri test etmek için bir **CLI**, bir **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**, bir **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)** ve **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)** sunar.

</Accordion>
<Accordion header="Otomasyon">

Eksik mesajları CI/CD pipeline'ınızda seçtiğiniz LLM ile ya da arka pland[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) ile çevirin.

</Accordion>
<Accordion header="Geliştirici olmayanlarla ölçeklenme">

Intlayer, çevirmenlerin ve metin yazarlarının içeriği gerçek zamanlı düzenleyebilmesi için self-hosted bir **[görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)** ve **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)** sunar.

</Accordion>
</AccordionGroup>

> Bu kütüphanelerin nereden geldiğini anlamak için [JavaScript i18n tarihini](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md) okuyun.

## Geçiş stratejileri

1. **Compat adapter (mevcut uygulamalar için önerilir)**: `@intlayer/ngx-translate` kurun. `@ngx-translate/core` ile aynı API'yi (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`) sunar ve mesajları Intlayer sözlüklerinden sağlar. Template'leriniz değişmeden kalır.
2. **Tam geçiş**: ngx-translate çağrılarını kademeli olarak `angular-intlayer` içindeki `useIntlayer` ve bileşenlerinizin yanındaki `.content.ts` dosyalarıyla değiştirin.

## İçindekiler

<TOC/>

## Hızlı geçiş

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

Komut `@ngx-translate/core` kütüphanesini algılar ve bileşenlerinizi değiştirmeden Intlayer'ı arkasına bağlar:

- Intlayer'ı ve `@intlayer/ngx-translate` adaptörünü kurar
- `@ngx-translate/core` kütüphanesini `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
- mevcut mesaj dosyalarınızı gösteren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile `intlayer.config.ts` oluşturur
- `angular.json` içindeki `build`, `serve` ve `test` hedeflerini ngx-translate plugin'iyle birlikte Intlayer builder'larına yönlendirir
- route'larınıza, provider'larınıza ve layout'larınıza dokunmaz

`--interactive` ile isteğe bağlı araçlar da ekleyebilirsiniz: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2. adımdan 4. adıma kadar her şey tamamlanmıştır: oluşturulan dosyaları kontrol edin ve 5. adımla devam edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Intlayer paketlerini ve uyumluluk adaptörünü yükleyin:

```bash packageManager="npm"
npm install intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="bun"
bun add intlayer angular-intlayer @intlayer/ngx-translate
```

> `@ngx-translate/core` kurulu kalsın: TypeScript tiplerini sağlar. `@ngx-translate/http-loader` kaldırılabilir.

</Step>
<Step number={3} title="Intlayer'ı yapılandırın">

Bir içerik kuralını mevcut çeviri dosyalarınıza yönlendirin. Namespace başına bir dosya (`src/i18n/en/home.json`) olduğunda her dosya bir sözlük olur:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches ngx-translate placeholder syntax: {{name}}
      format: "i18next",
      // ./src/i18n/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `'home.title' | translate`, `home` sözlüğünün `title` alanına çözümlenir. Locale başına tek dosya (`src/assets/i18n/en.json`) ve iç içe anahtarlar kullanıyorsanız bunun yerine ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` ve `splitKeys: true` kullanın: her üst düzey anahtar bir sözlük olur.

</Step>
<Step number={4} title="ngx-translate eklentisini kurun">

Plugin, Intlayer build'ini çalıştırır ve `@ngx-translate/core`'u `@intlayer/ngx-translate`'e çözümler; kaynak dosyalarınızda değişiklik gerekmez.

<Tabs>

<Tab label="Intlayer builder'ları" value="intlayer-builders">

`angular.json` içinde `build`, `serve` ve `test` hedeflerini Intlayer builder'larına yönlendirin ve ngx-translate plugin'ini `plugins` seçeneğiyle yükleyin:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

</Tab>

<Tab label="Özel esbuild builder" value="custom-esbuild">

Zaten özel bir esbuild builder'ı mı kullanıyorsunuz (`@angular-builders/custom-esbuild`, Nx)? Onu koruyun ve plugin'i onun esbuild plugin'lerine ekleyin:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

Ardından bu dosyayı `angular.json` içindeki `build` hedefinde listeleyin:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "@angular-builders/custom-esbuild:application",
        "options": {
+         "plugins": ["./esbuild.plugins.ts"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "@angular-builders/custom-esbuild:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

`angular-intlayer:unit-test` builder'ı `build` hedefinin eklentilerini okur ve `ng test --watch=false` testler bittiğinde sonlanır.

</Tab>

<Tab label="Vite (Analog)" value="vite">

`vite.config.ts` içinde Vite eklentisini `analog()` yanına ekleyin:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

`vite-intlayer` paketindeki `intlayer()` eklentisiyle aynı seçenekleri kabul eder.

</Tab>

</Tabs>

</Step>
<Step number={5} title="HTTP loader'ı kaldırın">

`provideTranslateService()` kalsın, ancak `loader` seçeneğini kaldırın: mesajlar Intlayer sözlüklerinden gelir.

```diff fileName="src/app/app.config.ts"
  import type { ApplicationConfig } from "@angular/core";
  import { provideTranslateService } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

  export const appConfig: ApplicationConfig = {
    providers: [
      provideTranslateService({
        lang: "en",
        fallbackLang: "en",
-       loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
      }),
    ],
  };
```

> `TranslateHttpLoader` ve `@ngx-translate/http-loader` kaldırılabilir.

</Step>
</Steps>

Template'leriniz ve servisleriniz değişmeden çalışmaya devam eder:

```html fileName="src/app/app.html"
<h1>{{ 'home.title' | translate }}</h1>
<p [translate]="'home.greeting'" [translateParams]="{ name: 'Ada' }"></p>
<h2 translate>home.serviceSection</h2>
```

```typescript fileName="src/app/app.ts"
import { Component, inject } from "@angular/core";
import {
  TranslateDirective,
  TranslatePipe,
  TranslateService,
} from "@ngx-translate/core";

@Component({
  selector: "app-root",
  imports: [TranslateDirective, TranslatePipe],
  templateUrl: "./app.html",
})
export class App {
  private readonly translate = inject(TranslateService);

  readonly message = this.translate.instant("home.title");

  switchTo = (lang: string) => this.translate.use(lang);
}
```

## Tam geçiş

<Steps>
<Step number={6} title="Import'ları açıkça yeniden adlandırma (isteğe bağlı)" isOptional={true}>

esbuild plugin'i alias'ları zaten yönetir. Bağımlılığı açık hale getirmek için:

| Önce                                                            | Sonra                                                               |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="İçeriği .content.ts dosyalarına taşıyın" isOptional={true}>

Yeni bileşenler, mevcut ngx-translate çağrılarının yanında yerel Intlayer içeriğini kullanabilir. `app.config.ts` içinde `provideTranslateService()` yanına `angular-intlayer` içindeki `provideIntlayer()` öğesini kaydedin, ardından:

```typescript fileName="src/app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```typescript fileName="src/app/home.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  template: `<h1>{{ content().title }}</h1>`,
})
export class HomeComponent {
  content = useIntlayer("home");
}
```

</Step>
<Step number={8} title="Yapay zeka destekli çeviriyi etkinleştirin" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Doldurulan çeviriler JSON dosyalarınıza geri yazılır. Yapay zeka yapılandırması için [CLI dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) bakın.

</Step>
</Steps>

## Geçişten sonra silebilecekleriniz

| Dosya / kalıp                                                  | Neden artık gerekli değil                            |
| -------------------------------------------------------------- | ---------------------------------------------------- |
| `TranslateHttpLoader` / özel loader'lar                        | Sözlükler Intlayer tarafından derlenir ve yüklenir.  |
| `@ngx-translate/http-loader`                                   | Çeviri dosyaları artık çalışma zamanında indirilmez. |
| `provideHttpClient()` (yalnızca çeviriler için kullanılıyorsa) | Aynı neden.                                          |

## TypeScript'i yapılandırın

Üretilen tipleri `tsconfig.json` dosyanıza ekleyin:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git yapılandırması

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Sıkça Sorulan Sorular

<FAQ>

<Question title="ngx-translate'ten geçtikten sonra Angular uygulamam neden hâlâ eski çevirileri gösteriyor?">

`provideTranslateService()` içinde kalmış bir `loader` arayın. Bıraktığınız loader çalışmaya devam eder ve çevirileri Intlayer dictionary'lerinden önceliklidir. `loader` seçeneğini ve `TranslateHttpLoader`'ı kaldırın, böylece content rule'unuzun okuduğu dosyalar tek kaynak olur.

</Question>

<Question title="ngx-translate'ten geçmek için Angular builder'ımı değiştirmem gerekir mi?">

Standart `@angular/build` builder'larıyla evet: `angular-intlayer` builder'larına geçin ve `plugins` içinde `@intlayer/ngx-translate/esbuild` verin. Özel bir esbuild builder kalabilir, yalnızca plugin'i eklersiniz. Analog ve diğer Vite kurulumları bunun yerine `ngxTranslate()` kullanır.

</Question>

</FAQ>

## Go Further

- [ngx-translate compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/ngx-translate.md)
- [İçerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)
- [Angular ile Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_angular_21.md)
- [Intlayer görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
