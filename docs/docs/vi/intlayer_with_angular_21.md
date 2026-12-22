---
createdAt: 2025-04-18
updatedAt: 2026-12-20
priority: 9
title: "Angular 22 i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong Angular 22 với Vite: nội dung có kiểu cạnh component, chuyển locale không cần build riêng cho từng ngôn ngữ, và SEO."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Angular
  - JavaScript
slugs:
  - doc
  - environment
  - angular
applicationTemplate: https://github.com/aymericzip/intlayer-angular-22-template
applicationShowcase: https://intlayer-angular-22-template.vercel.app/
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Dùng content rules thay vì `contentDir` và `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Thêm route và link đã bản địa hóa: `localeMap`, `localizeHref` và `localize`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Thay builder esbuild tùy chỉnh bằng các builder của angular-intlayer"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Ghim phiên bản Angular builder theo phiên bản chính của Angular"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Cập nhật sử dụng API Solid useIntlayer để truy cập trực tiếp vào thuộc tính"
  - version: 8.0.0
    date: 2026-01-26
    changes: "Phát hành phiên bản ổn định"
  - version: 8.0.0
    date: 2025-12-30
    changes: "Thêm lệnh init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Lịch sử ban đầu"
author: aymericzip
---

# Dịch trang web Angular 22 (Vite) của bạn bằng Intlayer

## Mục lục

<TOC/>

## Tại sao Intlayer thay thế các lựa chọn thay thế?

So với các giải pháp chính như `ngx-translate` hay `angular-l10n`, Intlayer là giải pháp đi kèm với các tính năng tối ưu hóa tích hợp như:

<AccordionGroup>
<Accordion header="Bảo hiểm góc đầy đủ">

Intlayer được tối ưu hóa để hoạt động hoàn hảo với Angular bằng cách cung cấp **phạm vi nội dung cấp thành phần**, **bản dịch được tải từng phần** và tất cả các tính năng cần thiết để mở rộng quy mô quốc tế hóa (i18n).

</Accordion>
<Accordion header="Kích thước bundle">

Thay vì tải các tệp JSON lớn vào trang của bạn, hãy chỉ tải nội dung cần thiết. Intlayer giúp **giảm tới 50% kích thước bundle và kích thước trang**.

</Accordion>
<Accordion header="Khả năng bảo trì">

Xác định phạm vi nội dung ứng dụng của bạn **tạo điều kiện bảo trì** cho các ứng dụng quy mô lớn. Bạn có thể sao chép hoặc xóa một thư mục tính năng mà không phải lo lắng về việc xem lại toàn bộ cơ sở mã nội dung của mình. Ngoài ra, Intlayer **được nhập đầy đủ** để đảm bảo tính chính xác cho nội dung của bạn.

</Accordion>
<Accordion header="Đại lý AI">

Nội dung cùng định vị **giảm ngữ cảnh cần thiết** của Mô hình ngôn ngữ lớn (LLM). Intlayer cũng đi kèm một bộ công cụ, chẳng hạn như **CLI** để kiểm tra các bản dịch bị thiếu,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**, để giúp trải nghiệm của nhà phát triển (DX) trở nên mượt mà hơn nữa đối với các tác nhân AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tự động hóa">

Sử dụng tính năng tự động hóa để dịch trong quy trình CI/CD của bạn bằng cách sử dụng LLM mà bạn chọn với chi phí do nhà cung cấp AI của bạn chi trả. Intlayer cũng cung cấp **trình biên dịch** để tự động trích xuất nội dung cũng như [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) để giúp **dịch ở chế độ nền**.

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Việc kết nối các tệp JSON lớn với các thành phần có thể dẫn đến các vấn đề về hiệu suất và khả năng phản hồi. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm build.

</Accordion>
<Accordion header="Mở rộng quy mô không có nhà phát triển">

Không chỉ là giải pháp i18n, Intlayer còn cung cấp **[trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)** và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** để giúp bạn quản lý nội dung đa ngôn ngữ của mình trong **thời gian thực**, giúp việc cộng tác với người dịch, người viết quảng cáo và các thành viên khác trong nhóm trở nên liền mạch. Nội dung có thể được lưu trữ cục bộ và/hoặc từ xa.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Hướng dẫn từng bước để thiết lập Intlayer trong một Ứng dụng Angular

<Tabs defaultTab="code">
  <Tab label="Mã" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-angular-22-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://intlayer-angular-22-template.vercel.app/"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-angular-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Xem [Mẫu Ứng Dụng](https://github.com/aymericzip/intlayer-angular-22-template) trên GitHub.

<Steps>
<Step number={1} title="Thiết lập nhanh với `intlayer init`">

Chạy lệnh `init` tại thư mục gốc của dự án:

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

Lệnh này phát hiện framework và trình quản lý gói của bạn, sau đó:

- cài đặt các gói Intlayer phù hợp với stack của bạn
- tạo tệp cấu hình `intlayer.config.ts`
- thêm các kiểu của Intlayer vào `tsconfig.json` và `.intlayer` vào `.gitignore`
- trỏ các target `build`, `serve` và `test` trong `angular.json` sang các builder của Intlayer
- đăng ký các plugin lint và Prettier của Intlayer nếu dự án của bạn dùng ESLint, oxlint hoặc Prettier

Với `--interactive`, lệnh còn hỏi locale xuất hiện thế nào trong URL và bạn khai báo nội dung ra sao, sau đó cho phép bạn thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo và thêm các locale của bạn vào `intlayer.config.ts`, sau đó tiếp tục với bước 5.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói bằng trình quản lý gói của bạn:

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

  Gói cốt lõi cung cấp các công cụ quốc tế hóa cho việc quản lý cấu hình, bản dịch, [khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md), chuyển mã (transpilation), và [các lệnh CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- **angular-intlayer**
  Gói giúp tích hợp Intlayer vào ứng dụng Angular. Nó cung cấp các context providers và hooks cho quốc tế hóa trong Angular, cùng các builder Angular CLI biên dịch nội dung của bạn.

</Step>
<Step number={3} title="Cấu hình dự án của bạn">

### Kiến trúc

Trong kiến trúc này, `angular-intlayer` cung cấp `provideIntlayer()`, được đăng ký trong `src/app/app.config.ts` để mọi component đều có thể đọc nội dung của nó thông qua signal `useIntlayer`. Các target `build`, `serve` và `test` trong `angular.json` dùng các builder của `angular-intlayer`, vốn chạy Angular CLI cùng plugin Intlayer để build và theo dõi các khai báo nội dung của bạn. Các khai báo nội dung được đặt cùng với các component trong `src/app/`.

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

### Cấu hình

Tạo một tập tin cấu hình để thiết lập ngôn ngữ cho ứng dụng của bạn:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Các ngôn ngữ khác của bạn
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Thông qua tệp cấu hình này, bạn có thể thiết lập các URL được địa phương hóa, chuyển hướng middleware, tên cookie, vị trí và phần mở rộng cho các khai báo nội dung của bạn, vô hiệu hóa nhật ký Intlayer trong bảng điều khiển và hơn thế nữa. Để xem danh sách đầy đủ các thông số khả dụng, tham khảo [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={4} title="Tích hợp Intlayer vào Cấu hình Angular của bạn">

<Tabs>

<Tab label="Builder của Intlayer" value="intlayer-builders">

Trong `angular.json`, trỏ các target `build`, `serve` và `test` sang các builder của Intlayer:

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

Các builder này chạy builder của Angular cùng plugin Intlayer: các khai báo nội dung của bạn được build cùng ứng dụng, được build lại khi `ng serve` đang chạy, và có sẵn cho `ng test`. Các tùy chọn khác của `angular.json` và các flag của `ng` vẫn giữ nguyên.

Để thêm các plugin esbuild khác, hãy liệt kê chúng trong tùy chọn `plugins` của target `build`, dưới dạng tệp hoặc package. Mỗi mục default export một plugin, một mảng plugin, hoặc một hàm trả về chúng:

```json5 fileName="angular.json"
"build": {
  "builder": "angular-intlayer:application",
  "options": {
    "plugins": ["./esbuild.plugins.ts"],
    // ...
  },
},
```

> Dự án của bạn vẫn build bằng `@angular-devkit/build-angular`? Hãy cài `@angular/build` làm dev dependency, cùng phiên bản major với Angular.

</Tab>

<Tab label="Builder esbuild tùy chỉnh" value="custom-esbuild">

Bạn đã dùng một builder esbuild tùy chỉnh (`@angular-builders/custom-esbuild`, Nx)? Giữ nguyên builder đó và thêm plugin Intlayer vào danh sách plugin esbuild của nó:

```typescript fileName="esbuild.plugins.ts"
import { intlayerEsbuildPlugin } from "angular-intlayer/esbuild";

export default [intlayerEsbuildPlugin()];
```

Sau đó, khai báo tệp này trong target `build` của `angular.json`:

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

Builder `angular-intlayer:unit-test` đọc các plugin của target `build`, và `ng test --watch=false` sẽ thoát khi các test chạy xong.

Không cần các tùy chọn `define` hay `prebundle.exclude`: plugin định nghĩa `process.env` và giữ các package Intlayer nằm ngoài bước pre-bundling của Vite.

Nx tải các tệp plugin mà không biên dịch TypeScript: đặt tên tệp là `esbuild.plugins.mjs` và tham chiếu đến tệp đó trong `angular.json`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="Khai báo nội dung của bạn">

Tạo và quản lý các khai báo nội dung của bạn để lưu trữ bản dịch:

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
      es: "Aprender con los Tutorios",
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

> Khai báo nội dung có thể được định nghĩa ở bất kỳ đâu trong ứng dụng: tất cả file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` của dự án đều được đọc. Để giới hạn nơi tìm kiếm, hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

> Để biết thêm chi tiết, hãy tham khảo [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

</Step>
<Step number={6} title="Sử dụng Intlayer trong Mã của bạn">

Để khai thác các tính năng quốc tế hóa của Intlayer trên toàn bộ ứng dụng Angular của bạn, bạn cần cung cấp (provide) Intlayer trong cấu hình ứng dụng.

```typescript fileName="src/app/app.config.ts"
import { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideIntlayer } from "angular-intlayer";
import { routes } from "./app.routes";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideIntlayer(), // Thêm provider cho Intlayer tại đây
  ],
};
```

Sau đó, bạn có thể sử dụng hàm `useIntlayer` bên trong bất kỳ component nào.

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

Và trong template của bạn:

```html fileName="src/app/app.component.html"
<div class="content">
  <h1>{{ content().title }}</h1>
  <p>{{ content().congratulations }}</p>
</div>
```

Nội dung của Intlayer được trả về dưới dạng `Signal`, vì vậy bạn truy cập các giá trị bằng cách gọi tín hiệu (signal): `content().title`.

</Step>
<Step number={7} title="Thay đổi ngôn ngữ cho nội dung của bạn" isOptional={true}>

Để thay đổi ngôn ngữ của nội dung, bạn có thể sử dụng hàm `setLocale` được cung cấp bởi hàm `useLocale`. Nó cho phép bạn cài đặt ngôn ngữ cho ứng dụng và nội dung sẽ tự động cập nhật theo.

Tạo một component để chuyển đổi giữa các ngôn ngữ:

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

Sau đó, sử dụng component này trong tệp `app.component.ts` của bạn:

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
<Step number={8} title="Bản địa hóa route và link" isOptional={true}>

Để mỗi ngôn ngữ có URL riêng (`/about`, `/fr/about`) với chế độ routing mặc định (`prefix-no-default`), hãy khai báo route cho từng ngôn ngữ bằng `localeMap`. Guard đặt ngôn ngữ của route:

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

Sau đó bộ chuyển ngôn ngữ sẽ đi tới URL đã bản địa hóa của trang hiện tại:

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

`<a routerLink="/about">` đưa người đọc tiếng Pháp tới trang tiếng Anh. Hãy bản địa hóa link theo ngôn ngữ hiện tại bằng pipe này:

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

Thêm `LocalizeHrefPipe` vào `imports` của component, rồi:

```html
<a [routerLink]="'/about' | localizeHref">About</a>
```

Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Trong code, bản địa hóa đích đến theo cùng cách. Với hàm bên dưới, `navigate("/about")` sẽ đi tới `/fr/about`:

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

Bọc `Router` bằng `localize`: `router.navigateByUrl("/about")` và `router.navigate(["/about"])` sẽ đi tới `/fr/about`.

```typescript fileName="src/app/localized-router.ts"
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { localize } from "angular-intlayer/navigation";

export const injectLocalizedRouter = () => localize(inject(Router));
```

- Truyền `locale` để chuyển sang ngôn ngữ khác: `localize(inject(Router), { locale: "es" })`.

  </Tab>

</Tabs>

</Step>

</Steps>

### Cấu hình TypeScript

Intlayer tận dụng Module Augmentation để nhận được những lợi ích từ TypeScript và làm cho cơ sở mã của bạn mạnh mẽ hơn.

![Tự động hoàn thành](https://github.com/aymericzip/intlayer/blob/main/docs/assets/autocompletion.png?raw=true)

![Lỗi bản dịch](https://github.com/aymericzip/intlayer/blob/main/docs/assets/translation_error.webp?raw=true)

Hãy chắc chắn rằng cấu hình TypeScript của bạn bao gồm các loại (types) được tạo tự động.

```json5 fileName="tsconfig.json"
{
  // ... Các cấu hình TypeScript hiện tại của bạn
  "include": [
    // ... Các cấu hình TypeScript hiện tại của bạn
    ".intlayer/**/*.ts", // Bao gồm các loại tự động được tạo
  ],
}
```

### Cấu hình Git

Chúng tôi khuyên bạn nên bỏ qua các tệp do Intlayer tạo ra. Điều này giúp bạn tránh commit chúng vào kho lưu trữ Git.

Để thực hiện, bạn có thể thêm hướng dẫn sau vào tệp `.gitignore`:

```bash
# Bỏ qua các tệp do Intlayer tạo ra
.intlayer
```

### Tiện ích mở rộng VS Code

Để cải thiện trải nghiệm phát triển của bạn với Intlayer, bạn có thể cài đặt **Tiện ích mở rộng VS Code chính thức của Intlayer**.

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Tiện ích này cung cấp:

- **Tự động hoàn thành (Autocompletion)** cho các khóa dịch (translation keys).
- **Phát hiện lỗi theo thời gian thực** đối với các bản dịch bị thiếu.
- **Xem trước nội dung ngay trong dòng** cho các nội dung đã dịch.
- **Thao tác nhanh** dễ dàng tạo và cập nhật các bản dịch.

Để biết thêm chi tiết về cách sử dụng tiện ích, hãy tham khảo [tài liệu tiện ích mở rộng VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md).

- [tài liệu tiện ích mở rộng VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

### Đi xa hơn

Để đi xa hơn nữa, bạn có thể triển khai [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) hoặc externalize (đưa ra ngoài) nội dung của bạn bằng [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng Angular?">

- **`@angular/localize` tích hợp**: biên dịch riêng theo từng ngôn ngữ.
- **`ngx-translate`** và **`Transloco`**: các catalog runtime.
- **`Intlayer`**: Standalone components, Signal inputs, và pipeline build mới dựa trên Vite.

Xem [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)

</Question>
<Question title="i18n làm tăng kích thước bundle Angular của tôi bao nhiêu?">

Ít hơn đáng kể so với các giải pháp dựa trên namespace, vì trang không bao giờ tải catalog mà nó không hiển thị. Compiler tại thời điểm build thay thế các lệnh gọi `useIntlayer` bằng chính xác các mục từ điển mà component sử dụng, và [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) chia phần còn lại theo từng locale, giảm kích thước bundle tới 50%. Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md).

- [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="Tôi có thể di chuyển từ `ngx-translate`, `Transloco` hoặc `@angular/localize` mà không cần viết lại template không?">

Phần lớn là có. Hãy làm theo [hướng dẫn di chuyển từ ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/ngx-translate.md) hoặc [hướng dẫn di chuyển từ Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/transloco.md) để chuyển nội dung. Bạn cũng có thể di chuyển dần dần: [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) giữ các catalog JSON hiện có làm nguồn chân lý và tạo từ điển Intlayer từ chúng, nhờ đó hai lớp luôn đồng bộ trong khi bạn chuyển từng template một.

- [hướng dẫn di chuyển từ ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/ngx-translate.md)
- [hướng dẫn di chuyển từ Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/transloco.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) giữ cho các tệp `/messages/{locale}/{namespace}.json` của bạn là nguồn sự thật duy nhất và tạo các từ điển Intlayer từ chúng theo cả hai hướng. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) làm điều tương tự cho các catalog gettext, và [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cho phép bạn chia nội dung theo ngôn ngữ thay vì nhóm các locale trong một tệp.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Để tự động hóa hoàn toàn, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) thực hiện việc tương tự trong quá trình build và tạo từ điển trên mỗi thay đổi.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ khóa `useIntlayer` đến tệp nội dung khai báo nó, trích xuất nội dung từ component, và chạy build, fill, test, push và pull từ command palette hoặc tab Intlayer.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: trải nghiệm tương tự trong bất kỳ trình soạn thảo nào hỗ trợ LSP, với go to definition, xem trước giá trị bản dịch khi hover, tự động hoàn thành khóa, và cảnh báo khi khóa chưa được khai báo. Hỗ trợ cả các lệnh gọi `i18next`, `react-i18next`, `next-intl` và `use-intl`.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các kỹ năng chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: quy tắc `no-raw-text` phát hiện các chuỗi chưa được bản địa hóa.

</Question>
<Question title="Intlayer có hỗ trợ Angular signals và standalone components không?">

Có. Nội dung được cung cấp thông qua signals, vì vậy template sẽ render lại khi locale thay đổi mà không cần tải lại trang, và provider được đăng ký như bất kỳ standalone provider nào khác.

</Question>
<Question title="Tôi có cần một bản build cho mỗi ngôn ngữ không?">

Không. Đó là mô hình của `@angular/localize`. Với Intlayer, một bản build duy nhất phục vụ mọi locale đã khai báo, ngôn ngữ đang hoạt động được xác định lúc runtime từ URL, cookie hoặc header `Accept-Language`, và chỉ nội dung của locale được render mới được tải xuống.

</Question>
<Question title="Làm cách nào để chuyển đổi ngôn ngữ lúc runtime?">

Bước 7 đề cập đến điều này. `useLocale` cung cấp locale đang hoạt động, các locale đã khai báo và một setter lưu lại lựa chọn, còn `getLocalizedUrl` viết lại đường dẫn hiện tại để người dùng vẫn ở cùng route sau khi chuyển đổi.

</Question>
<Question title="Làm cách nào tôi có thể dịch ứng dụng Angular tự động bằng AI?">

Chạy `npx intlayer fill`, lệnh này điền các bản dịch còn thiếu bằng LLM bạn chọn, sử dụng provider và API key của riêng bạn. `--git-diff` giới hạn lần chạy ở nội dung đã thay đổi trên branch. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md) và [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md).

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)

</Question>
<Question title="Intlayer có hỗ trợ dạng số nhiều, giới tính và rich text không?">

Có: [dạng số nhiều](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md), [nội dung theo giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md), điều kiện, [chèn giá trị](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md) và [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md) cho số, ngày tháng và tiền tệ.

- [dạng số nhiều](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)
- [nội dung theo giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)
- [chèn giá trị](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md)

</Question>
<Question title="Làm cách nào để phát hiện các bản dịch còn thiếu trước khi phát hành?">

Chạy `npx intlayer test` trong CI. Lệnh này làm build thất bại khi một locale đã khai báo bị thiếu nội dung. [Tiện ích VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md) báo cáo cùng các lỗi đó ngay khi bạn gõ. Xem [kiểm thử nội dung của bạn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/testing.md).

- [Tiện ích VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [kiểm thử nội dung của bạn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/testing.md)

</Question>
<Question title="Làm thế nào người dịch có thể chỉnh sửa nội dung mà không cần chạm vào mã nguồn?">

Thông qua [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), chạy trên hạ tầng của riêng bạn và cho phép bất kỳ ai chỉnh sửa văn bản trực tiếp trên ứng dụng đang chạy, hoặc [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), giúp tách nội dung ra bên ngoài để có thể thay đổi mà không cần triển khai.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả mục đích thương mại. Studio được host là một dịch vụ trả phí tùy chọn và cũng có thể [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
