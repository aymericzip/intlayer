---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: استضافة Intlayer Studio ذاتيًا"
description: "ثبّت تطبيق Intlayer لسطح المكتب أو استضف Intlayer Studio ذاتيًا عبر Docker، كحاوية متكاملة أو مجموعة Docker Compose."
keywords:
  - CLI
  - البنية التحتية
  - الاستضافة الذاتية
  - تطبيق سطح المكتب
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "إضافة أمر init infra"
author: aymericzip
---

# أمر Intlayer CLI Init Infra

## الوصف

يقوم `init infra` بإعداد Intlayer على جهازك: تطبيق سطح المكتب أو Studio مستضاف ذاتيًا. ينزّل أداة التثبيت المستضافة (`https://intlayer.org/install.sh` على macOS / Linux، و`https://intlayer.org/install.ps1` على Windows) ويشغّلها في الطرفية لديك، فتصلك أسئلتها ومخرجات تقدمها دون تغيير.

يسألك الأمر عن كيفية تشغيل Intlayer، أو يتيح لك تخطي الخطوة:

- **تطبيق سطح المكتب**: ينزّل لوحة التحكم الأصلية لنظام التشغيل والمعالج لديك، ثم يفتحها أو يثبتها. تتصل بالواجهة الخلفية لـ Intlayer Cloud.
- **Docker الكل في واحد**: لوحة التحكم + API + MongoDB + Redis + MinIO في حاوية واحدة بوحدة تخزين واحدة. يكتب الأسرار المُنشأة في `./intlayer.env` ويسحب `intlayer/cms-all`.
- **Docker Compose**: حاوية واحدة لكل خدمة، للاستضافة الذاتية القابلة للتوسع. يكتب `docker-compose.yml` و`.env` في `./intlayer/` ويسحب الصور.

يشغّل CLI أداة التثبيت المستضافة بدلاً من إعادة تنفيذ خطواتها، لذا يقوم `npx intlayer init infra` و`curl -fsSL https://intlayer.org/install.sh | sh` بالإعداد نفسه.

## الاستخدام

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

يتم تقديم نفس الخطوة من قائمة التحقق الخاصة بـ `npx intlayer init --interactive`، تحت **البنية التحتية (تطبيق سطح المكتب / الاستضافة الذاتية)**.

## الخيارات

- `-m, --mode <mode>` - اختياري، لكنه مطلوب دون طرفية. يتخطى القائمة: `desktop` أو `docker` (الكل في واحد) أو `compose`. أي قيمة أخرى تؤدي إلى الخروج بخطأ يسرد هذه الأوضاع.

## أمثلة

### اختر الوضع بشكل تفاعلي

```bash
npx intlayer init infra
```

### تثبيت تطبيق سطح المكتب

```bash
npx intlayer init infra --mode desktop
```

### الاستضافة الذاتية باستخدام حاوية الكل في واحد

```bash
npx intlayer init infra --mode docker
```

### الاستضافة الذاتية باستخدام Docker Compose

```bash
npx intlayer init infra --mode compose
```

## مثال على المخرجات

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

عند تحديد نطاق (مثل `example.org`)، تقترح أداة التثبيت `https://studio.example.org` للوحة التحكم و`https://back.example.org` لواجهة API، وتكتبهما في ملف البيئة. ولأن صورة لوحة التحكم المنشورة لا تعمل إلا على `localhost`، تطلب منك بعد ذلك البناء من المستودع.

- [نطاق مخصص](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md#custom-domain)

## إعدادات أداة التثبيت

يمرر CLI متغيرات البيئة هذه إلى أداة التثبيت. اضبطها قبل تشغيل الأمر:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| المتغير                   | الافتراضي                  | ينطبق على | الوصف                                                                   |
| ------------------------- | ------------------------- | --------- | ----------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(يُسأل عنه)_              | الكل      | `desktop` أو `docker` أو `compose`، عند التشغيل المباشر (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop   | مكان حفظ أداة تثبيت التطبيق                                             |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker    | صورة الكل في واحد المراد سحبها                                          |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker    | مكان كتابة ملف البيئة                                                   |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker    | اسم الحاوية                                                             |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker    | وحدة تخزين مسماة مثبتة في `/data`                                       |
| `INTLAYER_APP_PORT`       | `3000`                    | docker    | منفذ المضيف للوحة التحكم                                                |
| `INTLAYER_API_PORT`       | `3100`                    | docker    | منفذ المضيف لـ API                                                      |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker    | منفذ المضيف لوحدة تحكم MinIO                                            |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose   | مكان كتابة `docker-compose.yml` و`.env`                                 |
| `INTLAYER_SELFHOST_REF`   | `main`                    | كلاهما     | مرجع Git الذي يتم جلب ملف compose وقالب env منه                         |

> تغير متغيرات المنافذ جانب **المضيف** فقط من التعيين. تتضمن الصور المنشورة `http://localhost:3000` و`http://localhost:3100` مجمعين في حزمة لوحة التحكم، لذا احتفظ بالإعدادات الافتراضية ما لم تبنِ صورك الخاصة.

- [دليل الاستضافة الذاتية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md#limitations)

## المتطلبات

- **تطبيق سطح المكتب** يحتاج إلى [Node.js](https://nodejs.org): يدمج التطبيق خادم لوحة التحكم ويبدأه باستخدام الملف الثنائي `node` الخاص بالجهاز.
- **أوضاع Docker** تحتاج إلى [Docker](https://docs.docker.com/get-docker/) (Docker Desktop مع الواجهة الخلفية WSL 2 على Windows). يحتاج وضع Compose أيضًا إلى المكون الإضافي `docker compose`.

## ملاحظات

- إعادة التشغيل آمنة وهي أيضًا طريقة الترقية: لا تستبدل أداة التثبيت ملف بيئة موجودًا أبدًا، وتسحب أحدث الصور وتحتفظ بأسرارك.
- تُنزَّل أداة التثبيت إلى دليل مؤقت وتُحذف عند خروجها، مهما كانت النتيجة.
- ينتهي الأمر برمز خروج أداة التثبيت. إذا فشل التنزيل، يطبع CLI أمر `curl … | sh` (أو `irm … | iex`) لتشغيل أداة التثبيت مباشرة.
- تحتاج أوضاع Docker إلى خدمة بريد لإرسال رسائل تسجيل الدخول. تطلبها أداة التثبيت. إذا تخطيت السؤال، أو شغّلتها دون طرفية (فتُتخطى كل الأسئلة)، فاضبط Resend أو SMTP في ملف البيئة المنشأ: راجع [خدمة البريد العالمية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md#global-mailer).

## ذات صلة

- [دليل الاستضافة الذاتية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)
- [تهيئة Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
