---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "خادم لغة Intlayer (LSP) لبيئة التطوير لديك"
description: تعرّف على كيفية إتاحة خادم اللغة الخاص بـ Intlayer للانتقال إلى التعريف، والبحث عن المراجع، والمعاينة عند التحويم، والإكمال التلقائي للمفاتيح، والتشخيصات داخل محرّرك ووكيل الذكاء الاصطناعي لديك.
keywords:
  - LSP
  - خادم اللغة
  - Go to Definition
  - الإكمال التلقائي
  - التشخيصات
  - IDE
  - Intlayer
  - VS Code
  - Neovim
  - TypeScript
slugs:
  - doc
  - lsp
history:
  - version: 9.9.4
    date: 2026-11-30
    changes: "إصلاح إعداد Zed وإضافة معاينة القيم ودعم Vue وSvelte وAstro"
  - version: 9.1.3
    date: 2026-08-10
    changes: "إضافة البحث عن المراجع والتحويم والإكمال التلقائي والتشخيصات"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# خادم LSP الخاص بـ Intlayer

يربط **خادم اللغة الخاص بـ Intlayer** استدعاءً مثل `useIntlayer("home")` بملف `.content.ts` الذي يصرّح عنه، في الاتجاهين معًا. وهو ينفّذ [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/)، لذا يمكن لمحرّرك ووكيل الذكاء الاصطناعي لديك استخدامه.

## المزايا

| الميزة                   | الاختصار             | الوصف                                                                               |
| ------------------------ | ------------------- | ----------------------------------------------------------------------------------- |
| **الانتقال إلى التعريف**  | `F12` / `Cmd+نقر`   | الانتقال من مفتاح قاموس أو موضع استخدام حقل إلى تصريحه في ملف المحتوى                |
| **البحث عن كل المراجع**  | `Shift+F12`         | من ملف محتوى، سرد كل مواضع الاستدعاء التي تستخدم ذلك المفتاح أو الحقل                |
| **التحويم**              | مرّر المؤشر فوقه     | معاينة حقول القاموس، أو القيمة المترجمة لحقل ما، دون مغادرة الملف                   |
| **الإكمال التلقائي**      | `"` `'` `` ` `` `.` | اقتراح مفاتيح القواميس المصرّح بها داخل الدالة، وحقول المحتوى بعد `.` أو عند التفكيك |
| **التشخيصات**            | تلقائي              | التحذير عندما لا يكون المفتاح مصرّحًا به في أي ملف محتوى                               |
| **معاينة القيم**         | تلقائي              | عرض قيمة كل حقل باللغة الافتراضية في نهاية السطر                                     |
| **المحتوى غير المستخدم** | تلقائي              | تعتيم القواميس والحقول التي لا يقرؤها أي مكوّن                                        |

- **القواميس المدمجة**: المفتاح الموزّع على عدة ملفات محتوى يُعيد نتيجة واحدة لكل ملف.
- **متوافق مع المستودعات الأحادية**: يحدّد الخادم ملف `intlayer.config.*` _الأقرب_ إلى كل ملف، بحيث يحصل كل مشروع ضمن مساحة العمل نفسها على قواميسه الخاصة.
- **في الاتجاهين**: في ملف المحتوى، يعرض Go-to-Definition المكوّنات التي تستخدم المفتاح أو الحقل.
- **Vue وSvelte وAstro**: تُحلَّل المكوّنات أحادية الملف عبر كتل script الخاصة بها.

### الاستدعاءات المدعومة

يُقرأ المفتاح إمّا من وسيط نصّي موضعي أو من كائن خيارات (`{ namespace }`، `{ id }`).

| المكتبة                     | الاستدعاءات                                               |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

الحزم المدعومة: كل حزم `*-intlayer` (`next-intlayer`، `react-intlayer`، `vue-intlayer`، `svelte-intlayer`، `solid-intlayer`، `preact-intlayer`، `angular-intlayer`، `lit-intlayer`، `express-intlayer`، `hono-intlayer`، `fastify-intlayer`، `intlayer`) وحزم المحوّلات التوافقية التي تُبقي على صياغة i18n الحالية لديك.

> يقرأ الخادم القواميس من ناتج البناء: شغّل `npx intlayer build` أو أبقِ خادم التطوير قيد التشغيل.

## التثبيت

يُوزَّع الخادم بوصفه الملف التنفيذي `intlayer-lsp` ضمن `@intlayer/lsp`:

```bash packageManager="npm"
npm install --save-dev @intlayer/lsp
```

```bash packageManager="yarn"
yarn add --dev @intlayer/lsp
```

```bash packageManager="pnpm"
pnpm add --save-dev @intlayer/lsp
```

```bash packageManager="bun"
bun add --dev @intlayer/lsp
```

ثبّته عالميًا (`npm install -g @intlayer/lsp`) إذا كان محرّرك يحتاج إلى `intlayer-lsp` ضمن `PATH`، كما تفعل إضافة Claude Code والإعدادات أدناه التي تستدعي الملف التنفيذي مباشرة.

## الإعداد

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

ثبّت [إضافة Intlayer لـ VS Code](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension). خادم اللغة مُضمَّن منذ الإصدار v8.12.0 ويبدأ تلقائيًا، **لا حاجة إلى أي إعداد**.

مزايا أخرى للإضافة:

- [توثيق إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) و[Windsurf](https://windsurf.com/) نسختان مشتقتان من VS Code: ثبّت [إضافة Intlayer لـ VS Code](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) مرة واحدة ليُفعَّل الخادم تلقائيًا، **لا حاجة إلى أي إعداد**.

  </Tab>
  <Tab label="Claude Code" value="claude-code">

**إضافة Claude Code**، المستضافة في مستودع Intlayer، تحلّل مفاتيح قواميسك بوصفها رموزًا بدلًا من اللجوء إلى `grep`.

ضَع الملف التنفيذي ضمن `PATH`، ثم سجّل الـ marketplace وثبّت الإضافة:

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

يقوم `install` بتفعيل الإضافة أيضًا. **أعد تشغيل Claude Code**: إذ تُحمَّل خوادم اللغة عند بدء التشغيل، فلا تأثير للإضافة قبل ذلك.

عندئذٍ يشغّل Claude Code الخادم على ملفات `.ts` و`.tsx` و`.js` و`.jsx` و`.vue` و`.astro` و`.svelte`، ويستخدم `goToDefinition` و`findReferences` و`hover` أثناء تنقّلك في الشيفرة.

إذا ظل الانتقال إلى التعريف بلا استجابة، فقد يكون إصدار Claude Code لديك يقيّد أداة LSP خلف راية:

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

لا يشغّل Zed إلا خوادم اللغة التي يسجّلها Zed نفسه أو إحدى الإضافات، لذلك يحتاج `@intlayer/lsp` إلى إضافة **Intlayer**. إدخال `lsp.intlayer-lsp.binary` وحده في الإعدادات (مثل `npx --yes @intlayer/lsp`) لا يشغّل أي شيء.

ثبّت **Intlayer** من صفحة الإضافات في Zed. إلى أن تُنشر هناك، ثبّت [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) باستخدام `zed: install dev extension`. يقوم تثبيت dev بتصريف (compile) الإضافة، لذا يتطلب Rust مثبتًا عبر [rustup](https://rustup.rs) مع الهدف `wasm32-wasip2` (`rustup target add wasm32-wasip2`).

تثبّت الإضافة `@intlayer/lsp` من npm، وتحافظ على تحديثه، وتشغّله باستخدام ملف Node.js التنفيذي الخاص بـ Zed إلى جانب خوادم اللغة الأخرى في Zed: لا حاجة إلى أي إعداد. لرؤية قيم الحقول داخل الشيفرة، فعّل تلميحات inlay:

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

ينطبق `show_type_hints` و`show_parameter_hints` على جميع خوادم اللغة. ضبطهما على `false` يُخفي تلميحات الأنواع والمعاملات في TypeScript ويُبقي قيم Intlayer.

تسجّل الإضافة أيضًا [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) الخاص بـ Intlayer، ليتمكن agent في Zed من قراءة توثيق Intlayer وتشغيل CLI. فعّله من إعدادات Agent Panel.

لتشغيل build آخر من الخادم، مثل checkout محلي، اضبط `lsp.intlayer-lsp.binary`. عندها تشغّل الإضافة هذا الأمر بدلًا من حزمة npm؛ والقيمة الافتراضية لـ `arguments` هي `["--stdio"]`:

```json fileName="~/.config/zed/settings.json"
{
  "lsp": {
    "intlayer-lsp": {
      "binary": {
        "path": "/usr/local/bin/node",
        "arguments": [
          "/path/to/intlayer/packages/@intlayer/lsp/dist/esm/index.mjs",
          "--stdio"
        ]
      }
    }
  }
}
```

  </Tab>
  <Tab label="Neovim" value="neovim">

باستخدام [nvim-lspconfig](https://github.com/neovim/nvim-lspconfig)، سجّل إعداد خادم مخصّصًا:

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- شغّل الخادم عبر npx لتفادي الحاجة إلى تثبيت عالمي
      cmd = { 'npx', '--yes', '@intlayer/lsp' },
      filetypes = {
        'typescript',
        'typescriptreact',
        'javascript',
        'javascriptreact',
        'vue',
        'svelte',
      },
      root_dir = lspconfig.util.root_pattern(
        'intlayer.config.ts',
        'intlayer.config.js',
        'package.json'
      ),
    },
  }
end

lspconfig.intlayer_lsp.setup({})
```

بعد إعادة تشغيل Neovim، يؤدي `gd` فوق مفتاح قاموس إلى الانتقال إلى التعريف، ويؤدي `gr` إلى البحث عن المراجع.

  </Tab>
  <Tab label="coc.nvim" value="coc">

```json fileName="~/.config/nvim/coc-settings.json"
{
  "languageserver": {
    "intlayer": {
      "command": "npx",
      "args": ["@intlayer/lsp"],
      "filetypes": [
        "typescript",
        "typescriptreact",
        "javascript",
        "javascriptreact",
        "vue",
        "svelte"
      ],
      "rootPatterns": [
        "intlayer.config.ts",
        "intlayer.config.js",
        "package.json"
      ]
    }
  }
}
```

  </Tab>
  <Tab label="Helix" value="helix">

```toml fileName="~/.config/helix/languages.toml"
[language-server.intlayer-lsp]
command = "npx"
args = ["@intlayer/lsp"]

[[language]]
name = "typescript"
language-servers = ["intlayer-lsp", "typescript-language-server"]

[[language]]
name = "tsx"
language-servers = ["intlayer-lsp", "typescript-language-server"]
```

  </Tab>
  <Tab label="محرّرات أخرى" value="other">

يمكن لأي محرّر يدعم LSP تشغيل `@intlayer/lsp`. وجّهه إلى:

- **الملف التنفيذي**: `npx @intlayer/lsp`، أو الملف التنفيذي `intlayer-lsp`
- **النقل**: stdio (قياسي)
- **القدرات**: `definitionProvider`، `referencesProvider`، `hoverProvider`، `completionProvider` (محارف التفعيل `"` `'` `` ` `` `.`)، تشخيصات مدفوعة، `textDocumentSync: Incremental`
- **أنماط الجذر**: `intlayer.config.ts`، `intlayer.config.js`، `package.json`

راجع توثيق LSP الخاص بمحرّرك لمعرفة صيغة الإعداد الدقيقة.

  </Tab>
</Tabs>

## ملاحظة حول وكلاء الذكاء الاصطناعي في الطرفية

**Claude Code** يعمل كعميل LSP حقيقي، انظر التبويب أعلاه.

**OpenAI Codex** ومعظم أدوات الطرفية الأخرى ليست عملاء LSP: فهي تقرأ الملفات وتكتبها مباشرة. تشغيل الخادم وحده لا يفيدها؛ إنما تأتي الفائدة من كونه نشطًا في محرّر مرافق يستطيع الوكيل الاستعلام عن فهرسه (Cursor Composer، Windsurf Cascade، Copilot Chat).

## آلية العمل

يحمّل الخادم ملف `intlayer.config.*` الأقرب إلى كل ملف للعثور على القواميس المُصرَّفة. وتُخزَّن الإعدادات والقواميس وقائمة الملفات المصدرية مؤقتًا بمُدد صلاحية قصيرة، ويُبطَل التخزين عند تغيّر ملف مُراقَب (محتوى أو إعدادات أو قاموس مبني).

عند كل طلب، يحلّل الخادم المستند (عبر [oxc](https://oxc.rs/)) ويفحص موضع المؤشر:

1. **فوق نص المفتاح** (`useIntlayer("home")`) ← يُعيد كل ملف محتوى يصرّح بذلك المفتاح، مع التموضع عند سطر `key:` الخاص به.
2. **فوق موضع استخدام حقل** (`content.title`، أو خاصية مُفكَّكة، أو `t('path.to.field')`، أو `<Trans>`، …) ← يتتبّع المتغيّر رجوعًا إلى قاموسه ويُعيد الحقل المطابق داخل ملفات المحتوى.
3. **انطلاقًا من ملف محتوى** ← ينفّذ البحث العكسي، فيمسح مصادر المشروع بحثًا عن مواضع استدعاء ذلك المفتاح أو الحقل.

## استكشاف الأخطاء وإصلاحها

| العَرَض                                   | السبب المرجّح                 | الحل                                                       |
| --------------------------------------- | ---------------------------- | ---------------------------------------------------------- |
| لا يحدث أي شيء إطلاقًا                     | الخادم غير مُشغَّل              | تحقّق من تثبيت `@intlayer/lsp` ومن أن محرّرك يشغّله           |
| يعمل في المحرّر ولا يعمل في Claude Code   | تثبيت الإضافة أثناء الجلسة    | أعد تشغيل Claude Code، فخوادم اللغة تُحمَّل عند بدء التشغيل   |
| لا يُعثر على تعريفات لمفتاح ما            | لم تُبنَ القواميس              | شغّل `npx intlayer build`، أو ابدأ خادم التطوير             |
| الإبلاغ عن كل المفاتيح بأنها غير مصرّح بها | تعذّر تحليل الإعدادات          | تأكّد من وجود `intlayer.config.ts` (أو `.js`) في جذر مشروعك |
| استخدام مشروع خاطئ داخل مستودع أحادي    | غياب إعداد لكل حزمة          | أضف `intlayer.config.*` إلى كل حزمة تصرّح بمحتواها الخاص    |
| تعطّل الخادم عند البدء                   | إصدار Node.js قديم جدًا       | يتطلّب Node.js ‏^20.19 أو ≥ 22.12                            |
| لا تظهر معاينة القيم في Zed              | تلميحات inlay معطّلة افتراضيًا | اضبط `inlay_hints.enabled` على `true`                      |

في VS Code، يسجّل الخادم مخرجاته في **عرض ← الإخراج ← «Intlayer LSP»**، وهو مفيد لتأكيد أي إعداد جرى تحليله وكم قاموسًا عُثر عليه.

## الأسئلة الشائعة

<FAQ>

<Question title="هل يحل خادم لغة Intlayer محل خادم لغة TypeScript؟">

لا. يعملان جنبًا إلى جنب على الملفات نفسها. يستمر TypeScript في التعامل مع الأنواع والأخطاء والاستيرادات، بينما يضيف `intlayer-lsp` ما يعتمد على قواميسك: الانتقال من مفتاح إلى ملف `.content` الخاص به، والعثور على المكونات التي تقرأ حقلًا ما، ومعاينة الترجمات، والتنبيه إلى المفاتيح غير المصرَّح بها.

</Question>

<Question title="هل يمكنني استخدام Intlayer LSP مع استدعاءات `react-i18next` أو `next-intl`؟">

نعم، فهو يتعرف على استدعاءات مثل `useTranslation` و`useTranslations` و`getTranslations`. ويحلها مقابل قواميس Intlayer، لذا يحتاج مشروعك إلى إعدادات Intlayer ومحتوى مبني، عادةً عبر [محوّل توافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-i18next.md). ولا يفهرس وحده إعداد i18next أو next-intl المستقل.

</Question>

<Question title="ما الفرق بين Intlayer LSP وخادم MCP؟">

يخدم الـ LSP التنقل في الكود: التعريفات والمراجع ومعلومات التمرير والإكمال والتشخيصات عند المؤشر. أما [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) فيمنح مساعد الذكاء الاصطناعي أدوات يستدعيها، مثل قراءة توثيق Intlayer أو تشغيل build وfill. يمكنك تثبيتهما معًا لأنهما يلبيان حاجات مختلفة.

</Question>

</FAQ>
