---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "خادم MCP من Intlayer لمساعدي الذكاء الاصطناعي"
description: "اربط خادم MCP من Intlayer بـ Cursor أو VS Code أو Claude Desktop ليقرأ مساعد الذكاء الاصطناعي التوثيق ويساعد في إعداد Intlayer."
keywords:
  - خادم MCP
  - إدارة الخادم
  - تحسين
  - Intlayer
  - التوثيق
  - الإعداد
  - الميزات
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "لا تُعرض أدوات Studio إلا بعد الاتصال بـ Intlayer Studio. إضافة أدوات مسؤول المنصة"
  - version: 9.13.0
    date: 2026-12-22
    changes: "إضافة أدوات تسجيل الدخول بالجلسة ومفاتيح الوصول ودفع الإعدادات"
  - version: 9.7.3
    date: 2026-11-10
    changes: "إضافة أدوات التحليلات والمصادقة بمفتاح الوصول على الخادم البعيد"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "إضافة إعداد ChatGPT. إضافة إعداد Claude Desktop. إضافة نقل Streamable HTTP والخادم البعيد"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بدء السجل"
author: aymericzip
---

# خادم Intlayer MCP

يوفر **خادم Intlayer MCP (بروتوكول سياق النموذج)** مساعدة مدعومة بالذكاء الاصطناعي لبيئات التطوير المتكاملة (IDE) مصممة خصيصًا لنظام Intlayer.

## الإعداد عبر واجهة سطر أوامر Intlayer (موصى به)

توفر Intlayer أمر CLI لتكوين خادم MCP تلقائيًا في مشروعك.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

سيقوم هذا الأمر بما يلي:

1. سؤالك عن النظام الأساسي الذي تستخدمه (Cursor، VS Code، Claude Code، إلخ).
2. سؤالك عن طريقة النقل التي تريد استخدامها (خادم محلي (stdio) أو خادم بعيد (Streamable HTTP)).
3. تحديث ملف الإعدادات لديك (مثل `.cursor/mcp.json` أو `.vscode/mcp.json` أو `.mcp.json` لـ Claude Code).

## أين يمكنني استخدامه؟

- في بيئات التطوير الحديثة مثل **Cursor**، **VS Code**، وأي بيئة تطوير متكاملة تدعم بروتوكول MCP.
- على مساعد الذكاء الاصطناعي المفضل لديك مثل **Claude Desktop**، **Gemini**، **ChatGPT**، وغيرها.

## لماذا تستخدم خادم Intlayer MCP؟

بتمكين خادم Intlayer MCP في بيئة التطوير المتكاملة الخاصة بك، يمكنك الوصول إلى:

- **توثيق مدرك للسياق**
  يقوم خادم MCP بتحميل وعرض توثيق Intlayer. لتسريع إعدادك، وترحيلاتك، وما إلى ذلك.
  هذا يضمن أن اقتراحات الكود، وخيارات الأوامر، والتفسيرات تكون دائمًا محدثة وذات صلة.

- **تكامل ذكي لأوامر CLI**
  الوصول إلى أوامر Intlayer CLI وتشغيلها مباشرة من واجهة بيئة التطوير المتكاملة الخاصة بك. باستخدام خادم MCP، يمكنك السماح لمساعد الذكاء الاصطناعي الخاص بك بتشغيل أوامر مثل `intlayer dictionaries build` لتحديث القواميس الخاصة بك، أو `intlayer dictionaries fill` لملء الترجمات المفقودة.

  > عرض القائمة الكاملة للأوامر والخيارات في [توثيق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md).

- **الوصول إلى Studio والتحليلات**
  بعد تسجيل الدخول، يمكن لمساعدك إعداد مشروعك في Intlayer Studio وإدارة قواميسه وتحليل جمهوره: الزيارات حسب اللغة والصفحة، وظهور المحتوى، والتحويلات، واختبارات A/B.

## الخادم المحلي (stdio) مقابل الخادم البعيد (Streamable HTTP)

يمكن استخدام خادم MCP بطريقتين:

- الخادم المحلي (stdio)
- الخادم البعيد (Streamable HTTP)

### الخادم المحلي (stdio) (موصى به)

توفر Intlayer حزمة NPM يمكن تثبيتها محليًا على جهازك. يمكن تثبيتها في بيئة التطوير المتكاملة المفضلة لديك، مثل VS Code، Cursor، وكذلك تطبيق المساعد المحلي الخاص بك، مثل ChatGPT، Claude Desktop، إلخ.

هذا الخادم هو الطريقة الموصى بها لاستخدام خادم MCP. حيث يدمج جميع ميزات خادم MCP، بما في ذلك أدوات CLI.

### الخادم البعيد (Streamable HTTP)

تستضيفه Intlayer على https://mcp.intlayer.org باستخدام النقل Streamable HTTP. وهو عام ومجاني ولا يتطلب مصادقة.

لا يتضمن أدوات CLI ولا الإكمال التلقائي بالذكاء الاصطناعي وغيرها. بدون بيانات اعتماد تعمل أدوات التوثيق فقط. أرسل مفتاح وصول لاستخدام أدوات Studio والتحليلات أيضًا، راجع [أدوات التحليلات](#أدوات-التحليلات).

> بسبب تكاليف استضافة الخادم، لا يمكن ضمان توفر الخادم البعيد. نحن نحد من عدد الاتصالات المتزامنة. نوصي باستخدام طريقة النقل للخادم المحلي (stdio) للحصول على تجربة أكثر موثوقية.

## Setup via Intlayer VS Code extension

1. افتح لوحة الأوامر (Ctrl+Shift+P أو Cmd+Shift+P).
2. اكتب `Intlayer: Setup MCP`
3. اختر المنصة التي تستخدمها (مثل `VS Code` و `Cursor` و `Windsurf` و `OpenCode` و `Claude Code` و `GitHub Copilot Workspace` وما إلى ذلك).
4. اختر MCP المراد تثبيته (stdio، Streamable HTTP)
5. اضغط على Enter.

## الإعداد اليدوي

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### الإعداد في Cursor

اتبع [الوثائق الرسمية](https://docs.cursor.com/context/mcp) لتكوين خادم MCP في Cursor.

في جذر مشروعك، أضف ملف التكوين التالي `.cursor/mcp.json`:

#### الخادم المحلي (stdio) (موصى به)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### الخادم البعيد (Streamable HTTP)

وجّه عميل MCP إلى الخدمة المستضافة:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

مع `@latest` يجلب `npx` أحدث إصدار منشور عند كل تشغيل بدلًا من إعادة استخدام النسخة المخزنة مؤقتًا.

  </Tab>
  <Tab label="VS Code" value="vscode">

### الإعداد في VS Code

اتبع [الوثائق الرسمية](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) لتكوين خادم MCP في VS Code.

لاستخدام خادم Intlayer MCP مع VS Code، تحتاج إلى تكوينه في إعدادات مساحة العمل أو إعدادات المستخدم الخاصة بك.

#### الخادم المحلي (stdio) (موصى به)

قم بإنشاء ملف `.vscode/mcp.json` في جذر مشروعك:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### الخادم البعيد (Streamable HTTP)

وجّه عميل MCP إلى الخدمة المستضافة:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### الإعداد في ChatGPT

#### الخادم البعيد (Streamable HTTP)

اتبع [الوثائق الرسمية](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) لتكوين خادم MCP في ChatGPT.

1. انتقل إلى [لوحة التحكم](https://platform.openai.com/prompts)
2. انقر على `+ إنشاء`
3. انقر على `الأدوات (إنشاء أو +)`
4. حدد `خادم MCP`
5. انقر على `إضافة جديد`
6. املأ الحقول التالية:
   - الرابط: `https://mcp.intlayer.org`
   - التسمية: `خادم Intlayer MCP`
   - الاسم: `intlayer-mcp-server`
   - المصادقة: `بدون`

7. انقر على "حفظ"

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### الإعداد في Claude Desktop

اتبع [الوثائق الرسمية](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) لتكوين خادم MCP في Claude Desktop.

مسار ملف التكوين:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### الخادم المحلي (stdio) (موصى به)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### الخادم البعيد (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### الإعداد في Claude Code (CLI)

اتبع [الوثائق الرسمية](https://modelcontextprotocol.io/quickstart/user) لتكوين خادم MCP في Claude Code.

#### خادم محلي (stdio) (موصى به)

لربط خادم Intlayer MCP بـ Claude Code باستخدام stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### خادم بعيد (Streamable HTTP)

لربط خادم Intlayer MCP بـ Claude Code باستخدام Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## استخدام خادم MCP عبر سطر الأوامر

يمكنك أيضًا تشغيل خادم Intlayer MCP مباشرة من سطر الأوامر للاختبار أو التصحيح أو التكامل مع أدوات أخرى.

```bash
# التثبيت بشكل عام
npm install -g @intlayer/mcp

# أو الاستخدام مباشرة مع npx (موصى به)
npx @intlayer/mcp
```

## إعداد Intlayer Studio من مساعدك

على الخادم المحلي، يمكن لمساعدك تسجيل الدخول نيابةً عنك وربط تطبيقك بـ Intlayer Studio. اطلب مثلًا:

> سجّل دخولي إلى Intlayer Studio، وأنشئ مشروعًا لهذا التطبيق، واربطه، ثم ادفع إعداداته ومحتواه.

| الأداة                                            | استخدامها                                                  |
| ------------------------------------------------ | ---------------------------------------------------------- |
| `intlayer-login`                                 | تسجيل الدخول عبر المتصفح. تدوم الجلسة ساعتين وتُشارك مع CLI |
| `intlayer-session-get`                           | عرض المستخدم المسجَّل والمؤسسة والمشروع والبيئة المحددة      |
| `intlayer-organization-select`                   | العمل في مؤسسة أخرى                                        |
| `intlayer-cms-project-create`, `-select`         | إنشاء المشروع أو اختياره                                   |
| `intlayer-cms-environment-create`, `-select`     | إنشاء بيئة أو اختيارها                                     |
| `intlayer-access-key-create`, `-list`, `-delete` | إدارة مفاتيح الوصول للمشروع                                |
| `intlayer-config-push`                           | نشر الإعدادات المحلية: اللغات، المحرر، feature flags        |
| `intlayer-push`                                  | نشر المحتوى المحلي                                         |
| `intlayer-logout`                                | إزالة الجلسة من جهازك                                      |

تكتب `intlayer-access-key-create` القيمتين `INTLAYER_CLIENT_ID` و `INTLAYER_CLIENT_SECRET` في ملف البيئة لتطبيقك، وتضيف هذا الملف إلى `.gitignore`، وتفعّل بيانات الاعتماد في `intlayer.config`. لا يظهر السر في المحادثة. افتراضيًا يستطيع المفتاح قراءة وكتابة المحتوى والإعدادات و feature flags، لكن لا يمكنه حذفها.

المؤسسة والمشروع والبيئة المحددة بهذه الطريقة تنطبق على الجلسة فقط: لوحة التحكم لديك لا تتغير. تشارك CLI الجلسة، لذا يستخدم `intlayer push` آخر بيئة محددة. مرّر `--env production` للعودة إلى الإنتاج.

> للجلسة نفس صلاحيات حسابك، باستثناء حذف المشاريع والمؤسسات.

### ما الأدوات المعروضة

للحفاظ على سياق مساعدك صغيرًا، لا يعرض الخادم إلا الأدوات التي يمكنه استخدامها:

- **غير متصل بـ Studio**: التوثيق وأدوات CLI المحلية، و `intlayer-login` على الخادم المحلي.
- **متصل** بجلسة أو بمفتاح وصول: تُضاف أدوات المحتوى والمشاريع ومفاتيح الوصول والتحليلات وقاعدة البيانات و feature flags، و `intlayer-push` و `intlayer-pull`.

تُحدَّث القائمة بعد تسجيل الدخول أو الخروج. إذا لم يعرض العميل لديك الأدوات الجديدة، فأعد توصيل خادم MCP.

على الخادم البعيد، `intlayer-login` غير متاح. أرسل رمز الجلسة في ترويسة `Authorization: Bearer <session-token>`، أو استخدم مفتاح وصول. عندها تعيد `intlayer-access-key-create` السر داخل المحادثة.

## أدوات مسؤول المنصة

هذه الأدوات مخصصة لمسؤولي المنصة، مثلًا على نسخة مستضافة ذاتيًا. لا تُعرض إلا على الخادم المحلي، بعد أن يسجل أحد المسؤولين الدخول عبر `intlayer-login`. يعمل أيضًا مفتاح وصول لأحد المسؤولين إذا مُنح صلاحية `user:admin`.

| الأداة                                 | استخدامها                                                       |
| ------------------------------------- | --------------------------------------------------------------- |
| `intlayer-admin-users-list`           | عرض الحسابات، بدءًا بأحدث التسجيلات                               |
| `intlayer-admin-user-deletion-impact` | عرض الجلسات ومساحات العمل والمشاريع التي تُحذف مع الحساب         |
| `intlayer-admin-user-sessions-revoke` | تسجيل خروج حساب من كل المتصفحات و CLI                           |
| `intlayer-admin-user-delete`          | حذف حساب وجلساته ومساحات العمل التي لا يستخدمها أحد غيره، نهائيًا |

يتطلب إغلاق الجلسات وحذف حساب إدخال البريد الإلكتروني للحساب وسبب. يسجلهما الخادم مع المسؤول الذي طلب ذلك. لا يمكن بهذه الطريقة حذف حسابك أو المسؤولين الآخرين أو الحسابات ذات الاشتراك النشط.

## أدوات التحليلات

يجيب الخادم عن أسئلة مثل "ما اللغات التي نمت هذا الشهر؟" و"ما الصفحات التي يصل إليها الزوار الفرنسيون؟" و"لماذا انخفضت التحويلات الأسبوع الماضي؟" باستخدام التحليلات التي يجمعها مشروعك في Intlayer Studio.

| الأداة                                    | استخدامها                                                                                 |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | سرد الأبعاد والمقاييس المتاحة ومدة الاحتفاظ بالبيانات واللغات وتجارب A/B                    |
| `intlayer-analytics-run-report`          | مشاهدات الصفحات والزوار وصفحات الوصول وظهور المحتوى والتحويلات حسب التاريخ واللغة والصفحة… |
| `intlayer-analytics-run-realtime-report` | النشاط خلال آخر 60 دقيقة                                                                   |
| `intlayer-analytics-list-annotations`    | أحداث مؤرخة تفسر التغيير: تعديلات المحتوى، commits المستودع، اللغات الجديدة، التجارب       |
| `intlayer-analytics-page-flow`           | مسارات التنقل انطلاقًا من صفحة                                                              |

تحتوي التقارير على بيانات مجمّعة ومجهولة الهوية فقط. جميع التواريخ بتوقيت UTC.

### مسارات التحويل

يتتبّع مسار التحويل الزيارات عبر خطوات مرتّبة، ويتم بلوغ كل خطوة بصفحة أو بهدف `track()`.

| الأداة                     | استخدامها                                                          |
| ------------------------- | ------------------------------------------------------------------ |
| `intlayer-funnel-list`    | عرض مسارات التحويل المحفوظة وخطواتها                               |
| `intlayer-funnel-targets` | عرض الصفحات وأهداف `track()` التي يمكن استخدامها في خطوة           |
| `intlayer-funnel-report`  | معدل التحويل والوقت الوسيط ونقاط الخروج لكل خطوة، حسب اللغة والبلد |
| `intlayer-funnel-create`  | حفظ مسار تحويل يظهر في صفحة **Analytics** في لوحة التحكم           |
| `intlayer-funnel-update`  | إعادة تسمية مسار تحويل أو استبدال خطواته                           |
| `intlayer-funnel-delete`  | حذف مسار تحويل محفوظ                                               |

يتطلب إنشاء مسار تحويل أو تعديله أو حذفه صلاحية **ANALYTICS : WRITE**.

### المصادقة

على الخادم المحلي، سجّل الدخول باستخدام `intlayer-login`. للوصول الدائم، أنشئ مفتاح وصول في لوحة تحكم مشروعك (**Project settings > Access keys**) وفعّل صلاحية **ANALYTICS : READ**. أبقِ فقط الصلاحيات التي يحتاجها مساعدك.

<Tabs>
  <Tab label="الخادم المحلي (stdio)" value="local-server">

عيّن بيانات الاعتماد كمتغيرات بيئة للخادم:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="الخادم البعيد (Streamable HTTP)" value="remote-server">

أرسل بيانات الاعتماد في الترويسات:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> تجنّب لصق client secret في الدردشة: سيُحفظ في سجل المحادثة.

## الأسئلة الشائعة

<FAQ>

<Question title="هل أحتاج إلى حساب Intlayer لاستخدام خادم MCP؟">

ليس للأساسيات. دون تسجيل الدخول، يمكنك البحث في التوثيق، ويشغّل الخادم المحلي أيضًا أدوات CLI مثل build واختبار المحتوى. تحتاج أدوات Studio والتحليلات إلى `intlayer-login` أو مفتاح وصول. وتحتاج الترجمة بـ `intlayer-fill` إلى وصول إلى الذكاء الاصطناعي، إما مفتاح API الخاص بمزودك أو حساب Intlayer.

</Question>

<Question title="هل يستطيع مساعد الذكاء الاصطناعي ترجمة تطبيقي عبر خادم Intlayer MCP؟">

نعم، على الخادم المحلي. تترجم أداة `intlayer-fill` المحتوى المفقود، ويمكنك تقييدها بمفتاح القاموس أو الملف أو لغة الإخراج أو تغييرات git. وهي تكتب في ملفات المحتوى لديك، فراجع الـ diff بعدها. اطلب من المساعد تشغيل `intlayer-content-test` لمعرفة ما لا يزال مفقودًا. راجع [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md).

</Question>

<Question title="ما الفرق بين خادم Intlayer MCP وAgent Skills؟">

خادم MCP عملية قيد التشغيل تعرض أدوات يمكن لمساعدك استدعاؤها: البحث في التوثيق وأوامر CLI وإجراءات Studio. أما [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md) فهي ملفات تعليمات تُنسخ إلى مشروعك وتشرح كيفية كتابة كود Intlayer لإطار عملك. وهما يعملان معًا بشكل جيد.

</Question>

</FAQ>
