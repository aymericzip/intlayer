---
createdAt: 2026-06-30
updatedAt: 2026-12-27
priority: 8
title: "استضافة Intlayer ذاتيًا عبر Docker"
description: "شغّل Intlayer على بنيتك التحتية: تطبيق سطح مكتب، أو حاوية Docker متكاملة، أو مجموعة Docker Compose، دون حساب سحابي."
keywords:
  - استضافة ذاتية
  - Docker
  - Docker Compose
  - تطبيق سطح المكتب
  - Intlayer
  - Studio
  - تثبيت
  - بنية تحتية
slugs:
  - doc
  - self-hosting
author: aymericzip
---

# استضافة Intlayer ذاتيًا (Self-Hosting)

يمكن تشغيل Intlayer على بنيتك التحتية الخاصة دون الحاجة إلى حساب Intlayer Cloud. تتوفر ثلاثة إعدادات، يتم إدارتها جميعًا من خلال نفس برنامج التثبيت (`install.sh`، أو `install.ps1` على نظام Windows، أو `npx intlayer init infra`):

| الإعداد                       | ما هو                                                                                 | اختره لـ                                 |
| ---------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------- |
| **تطبيق سطح المكتب**         | لوحة تحكم أصلية لأنظمة macOS و Linux و Windows                                         | عميل محلي، لا يتطلب استضافة               |
| **Docker شامل (All-in-one)** | لوحة التحكم وواجهة برمجة التطبيقات (API) و MongoDB و Redis و MinIO في **حاوية واحدة** | للتجارب والتركيبات الصغيرة على جهاز واحد |
| **Docker Compose**           | **حاوية واحدة لكل خدمة**، مع إمكانية استبدال أي مخزن بيانات بخدمة مُدارة               | للإنتاج والتوسع وقواعد البيانات المُدارة   |

## جدول المحتويات

<TOC/>

## الصور والحزم المنشورة

| العنصر المنشور       | Docker Hub                                                                | مرآة GHCR                                  | المحتويات                                                                        |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| All-in-one container | [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | `ghcr.io/aymericzip/intlayer/cms-all`      | app + backend + MongoDB 8 + Redis + MinIO + Chromium                             |
| Dashboard (frontend) | [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | `ghcr.io/aymericzip/intlayer/cms-frontend` | TanStack Start dashboard on Bun                                                  |
| API (backend)        | [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | `ghcr.io/aymericzip/intlayer/cms-backend`  | Fastify REST API on Bun + Chromium                                               |
| Desktop app          | [GitHub releases](https://github.com/aymericzip/intlayer/releases/latest) | n/a                                        | `.dmg` (macOS), `.deb` / `.rpm` / `.AppImage` (Linux), `.exe` / `.msi` (Windows) |

يتم بناء جميع الصور الثلاث من نفس الملف [`docker/selfhost/Dockerfile`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) ويتم نشرها مع كل إصدار. تقوم حزمة Compose أيضًا بسحب الصور الرسمية `mongo:8` و `redis:8-alpine` و `quay.io/minio/minio`.

## الإعداد

يسأل برنامج التثبيت عن الإعداد المطلوب، ويتحقق من المتطلبات الأساسية (مع عرض تثبيت Docker)، ويكتب ملف البيئة مع المفاتيح السرية المنشأة مسبقًا، ويسحب الصور.

```bash packageManager="npm"
npx intlayer init infra
```

```bash packageManager="yarn"
yarn dlx intlayer init infra
```

```bash packageManager="pnpm"
pnpm dlx intlayer init infra
```

```bash packageManager="bun"
bunx intlayer init infra
```

لا يبدأ أي شيء تلقائيًا: تتطلب أوضاع Docker إعداد برنامج بريد أولاً، لذا ينتهي البرنامج بطباعة الأمر المطلوب تشغيله. إعادة التشغيل آمنة: لا يتم استبدال ملف البيئة الحالي أبدًا، مما يجعله أيضًا مسارًا للترقية.

<Tabs group="mode">
<Tab label="تطبيق سطح المكتب" value="desktop">

Intlayer Studio كتطبيق أصلي تم إنشاؤه باستخدام Tauri. يسجل الدخول إلى Intlayer Cloud (`https://studio.intlayer.org`)، لذلك لا توجد حاجة للاستضافة. إنه الخيار المناسب عندما تفضل عميلاً محلياً بدلاً من علامة تبويب في المتصفح.

### التثبيت

يقوم برنامج التثبيت بتنزيل الحزمة المناسبة لنظام التشغيل والمعالج لديك ثم يفتحها (macOS)، أو يثبتها (`dpkg` / `rpm` على Linux) أو يشغل معالج الإعداد (Windows). يمكنك أيضًا تنزيلها يدويًا من [صفحة الإصدارات](https://github.com/aymericzip/intlayer/releases/latest).

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode desktop
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "desktop"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode desktop
```

</Tab>
</Tabs>

### المتطلبات

- **Node.js**: يدمج التطبيق خادم لوحة التحكم ويشغله باستخدام ملف `node` الثنائي على جهازك. قم بتثبيته من [nodejs.org](https://nodejs.org) إذا لم يفتح التطبيق.

> يتصل إصدار سطح المكتب المنشور بالواجهة الخلفية لـ Intlayer Cloud. يتطلب توجيهه إلى واجهة خلفية مستضافة ذاتيًا إعادة بناء التطبيق مع تعيين `VITE_BACKEND_URL` للإشارة إلى واجهة برمجة التطبيقات الخاصة بك، راجع [القيود](#القيود).

</Tab>
<Tab label="Docker شامل (All-in-one)" value="docker">

يعمل كل شيء داخل حاوية `intlayer/cms-all` واحدة، تحت إشراف [s6-overlay](https://github.com/just-containers/s6-overlay)، مع استمرار حفظ جميع مخازن البيانات على وحدة تخزين واحدة.

```
                ┌─────────────────────────────┐
 browser ──────▶ │  app  (TanStack Start)  :3000│ ──┐
 (localhost)    └─────────────────────────────┘   │ VITE_BACKEND_URL (baked at build)
                ┌─────────────────────────────┐   │
                │  backend (Fastify/Bun)  :3100│ ◀─┘
                └──────────────┬──────────────┘
          ┌──────────┬─────────┼──────────────┐
          ▼          ▼         ▼               ▼
      mongo:27017  redis:6379  minio:9000   Chromium
      /data/mongo  /data/redis /data/minio  (in-image)
      (1-node RS)              minio:9001
```

| الخدمة      | منفذ (منافذ) المضيف  | الغرض                                                                                   |
| ----------- | -------------------- | --------------------------------------------------------------------------------------- |
| **app**     | `3000`               | لوحة التحكم (واجهة مستخدم Studio)                                                       |
| **backend** | `3100`               | واجهة برمجة تطبيقات REST (نقطة نهاية `/health`) وتقدّم أيضًا الملفات المرفوعة على `/s3/…` |
| **mongo**   | داخلي                | MongoDB 8، مجموعة نسخ متماثلة بعقدة واحدة `rs0`                                         |
| **redis**   | داخلي                | قوائم انتظار المهام (BullMQ) والتخزين المؤقت                                            |
| **minio**   | `9001` (وحدة التحكم) | تخزين كائنات متوافق مع S3 للصور الرمزية ولقطات الشاشة والأصول                            |
| **mailpit** | `8025`               | أداة التقاط البريد للتجربة، لا تعمل إلا مع `MAIL_CATCHER=true`                            |

يتم إدارة ترتيب التمهيد من خلال تبعيات s6 (`mongod` ← تهيئة مجموعة النسخ، `minio` ← إنشاء الحاوية، ثم `backend`، ثم `app`)، وتتم إعادة تشغيل الخدمات عند الخروج، بحيث يتعافى التمهيد الأول ذاتيًا.

لا يصل المتصفح إلى MinIO مباشرةً أبدًا: يتم تحميل الصور الرمزية ولقطات الشاشة والأصول من API (`BACKEND_URL/s3/…`).

### المتطلبات الأساسية

- **Docker** ≥ 24: يعرض برنامج التثبيت تثبيته (عبر [get.docker.com](https://get.docker.com) على Linux، أو Homebrew على macOS). على نظام Windows، قم بتثبيت [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (واجهة WSL 2 الخلفية) أولاً.
- المنافذ `3000` و `3100` و `9001` متاحة على المضيف.
- خادم بريد (mailer): مفتاح API لـ [Resend](https://resend.com) أو مرحّل SMTP. للتجربة، يمكن استبداله بـ[أداة التقاط البريد المدمجة](#خادم-البريد-العام).

### 1. التثبيت

يكتب `./intlayer.env` مع مفاتيح `BETTER_AUTH_SECRET` و `S3_SECRET_ACCESS_KEY` المنشأة مسبقًا، ويطرح بضعة أسئلة لملء الباقي، ويسحب `intlayer/cms-all:latest`.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode docker
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "docker"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode docker
```

</Tab>
</Tabs>

### 2. الإجابة على أسئلة الإعداد

يطلب برنامج التثبيت ما يلي (اضغط Enter لقبول الاقتراح، ويمكن تغيير أي إجابة في الملف لاحقًا):

- **النطاق** الذي يُقدَّم عليه Intlayer. اتركه فارغًا للبقاء على `localhost`. مع نطاق مثل `example.org`، يقترح `https://studio.example.org` للوحة التحكم و `https://back.example.org` للواجهة الخلفية، ويكتب `DOMAIN` و `STUDIO_URL` و `BACKEND_URL`. انظر [النطاق المخصص](#النطاق-المخصص) للخطوات التالية.
- **خادم البريد**: Resend (مفتاح API) أو مرحّل SMTP (المضيف، المنفذ، بيانات الاعتماد)، بالإضافة إلى عنوان المرسل. يمكن تخطي هذه الخطوة وإجراؤها يدويًا لاحقًا.
- **مفتاح OpenAI API** اختياري لميزات الذكاء الاصطناعي.

بدون طرفية (على سبيل المثال عند تشغيل السكربت من CI)، يتم تخطي الأسئلة ولا يتم إنشاء سوى المفاتيح السرية. افتح `intlayer.env` واملأ إعدادات Resend **أو** SMTP يدويًا (انظر التفاصيل في [خادم البريد العام](#خادم-البريد-العام)).

### 3. التشغيل

هذا هو أمر التشغيل الذي يطبعه برنامج التثبيت (مع نطاق مخصص، يسبقه أمر `docker build` الذي ينتج `intlayer/cms-all:custom`، انظر [النطاق المخصص](#النطاق-المخصص)):

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 9001:9001 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Windows" value="windows">

```powershell
docker run -d --name intlayer `
  --restart unless-stopped `
  -p 3000:3000 -p 3100:3100 -p 9001:9001 `
  -v intlayer-data:/data `
  --env-file ./intlayer.env `
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

تقوم أداة CLI بتشغيل برنامج التثبيت الذي يطبع الأمر `docker run …` الموضح في علامات التبويب الأخرى. الصقه في جهازك الطرفي بعد تكوين خادم البريد.

</Tab>
</Tabs>

افتح **http://localhost:3000** (أو عنوان URL الخاص بلوحة التحكم) واتبع [إعداد التشغيل الأول](#إعداد-التشغيل-الأول). يقوم التمهيد الأول بتهيئة مجموعة النسخ والحاوية، لذا امنحه دقيقة واحدة.

مع `MAIL_CATCHER=true`، أضف أيضًا `-p 8025:8025` للوصول إلى [أداة التقاط البريد](#خادم-البريد-العام).

### النسخ الاحتياطي والترقية

يتم الاحتفاظ بجميع الحالات داخل وحدة التخزين `intlayer-data` (`/data/mongo`، `/data/redis`، `/data/minio`، `/data/mailpit`).

```sh
# Backup (stop the container first so MongoDB's files are consistent)
docker stop intlayer
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar czf /backup/intlayer-data.tar.gz /data
docker start intlayer

# Restore
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar xzf /backup/intlayer-data.tar.gz -C /
```

للترقية، أعد تشغيل برنامج التثبيت (يقوم بسحب أحدث صورة والاحتفاظ بملف `intlayer.env`)، ثم قم بتشغيل `docker rm -f intlayer` وأعد تشغيل أمر البدء.

لاستخدام قاعدة بيانات MongoDB مُدارة بدلاً من المضمنة، عيّن `MONGODB_URI` في `intlayer.env`.

</Tab>
<Tab label="Docker Compose" value="compose">

حاوية واحدة لكل خدمة على شبكة Compose خاصة. تستخدم لوحة التحكم وواجهة برمجة التطبيقات الصور المنشورة `intlayer/cms-frontend` و `intlayer/cms-backend`؛ وتستخدم مخازن البيانات صور `mongo` و `redis` و `minio` الرسمية.

```
                ┌───────────────────┐
 browser ──────▶ │  app        :3000 │ ── SSR ──▶ http://localhost:3100
 (localhost)    └───────────────────┘
                ┌───────────────────┐
 browser ──────▶ │  backend    :3100 │
 (localhost)    └─────────┬─────────┘
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
     mongo:27017     redis:6379      minio:9000
     (1-node RS)                     minio:9001
```

| الخدمة       | الصورة                  | الدور                                                                                  |
| ------------ | ----------------------- | -------------------------------------------------------------------------------------- |
| `app`        | `intlayer/cms-frontend` | لوحة التحكم على المنفذ `:3000`؛ تنتظر حتى تكون الواجهة الخلفية جاهزة                   |
| `backend`    | `intlayer/cms-backend`  | واجهة برمجة التطبيقات على المنفذ `:3100` مع Chromium؛ تنتظر Mongo و Redis وحاوية MinIO |
| `mongo`      | `mongo:8`               | مجموعة نسخ بعقدة واحدة `rs0`، تتم تهيئتها بواسطة فحص الحالة الخاص بها                  |
| `redis`      | `redis:8-alpine`        | قوائم الانتظار والتخزين المؤقت، واستمرارية الإلحاق فقط (append-only)                     |
| `minio`      | `quay.io/minio/minio`   | تخزين S3 داخلي (الواجهة الخلفية تقدّم الملفات)، ووحدة التحكم على `:9001`                |
| `minio-init` | `quay.io/minio/mc`      | تشغيل لمرة واحدة: ينشئ الحاوية الخاصة                                                  |

يتم حفظ البيانات في وحدات التخزين `intlayer_mongo-data` و `intlayer_redis-data` و `intlayer_minio-data`.

يثبّت ملف compose اتصالات الخدمات (`MONGODB_URI` و `REDIS_URL` و `S3_ENDPOINT`)، ولها الأسبقية على `.env`. يحتوي `.env` على المفاتيح السرية وعناوين URL العامة والتكاملات الاختيارية.

### المتطلبات الأساسية

- **Docker** ≥ 24 مع ملحق Compose: يعرض برنامج التثبيت تثبيته على Linux و macOS. على نظام Windows، قم بتثبيت [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (واجهة WSL 2 الخلفية) أولاً.
- المنافذ `3000` و `3100` و `9001` متاحة على المضيف.
- خادم بريد: مفتاح API لـ [Resend](https://resend.com) أو مرحّل SMTP.

### 1. التثبيت

يكتب `docker-compose.yml` وملف `.env` مع المفاتيح السرية المنشأة في `./intlayer/`، ويطرح أسئلة الإعداد نفسها التي يطرحها الوضع الشامل (النطاق، خادم البريد، مفتاح OpenAI)، ويسحب الصور.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Or by hand:

```sh
mkdir intlayer && cd intlayer
curl -fsSLO https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml
curl -fsSL  https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -o .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY (openssl rand -hex 32)
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "compose"; irm https://intlayer.org/install.ps1 | iex
```

Or by hand:

```powershell
mkdir intlayer; cd intlayer
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml -OutFile docker-compose.yml
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -OutFile .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode compose
```

</Tab>
</Tabs>

### 2. تكوين خادم البريد

إذا تخطيت سؤال خادم البريد، فاملأ بيانات Resend **أو** SMTP في `intlayer/.env`، تمامًا كما في الحاوية الشاملة (انظر [خادم البريد العام](#خادم-البريد-العام)). أداة التقاط البريد المدمجة متاحة فقط في الصورة الشاملة.

### 3. التشغيل

```sh
cd intlayer && docker compose up -d
```

مع نطاق مخصص، يقوم برنامج التثبيت أيضًا بتنزيل `docker-compose.build.yml` ويصبح أمر التشغيل `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build` (انظر [النطاق المخصص](#النطاق-المخصص)).

افتح **http://localhost:3000** (أو عنوان URL الخاص بلوحة التحكم) واتبع [إعداد التشغيل الأول](#إعداد-التشغيل-الأول).

### مخازن البيانات المُدارة

احذف الخدمة التي تستبدلها من ملف compose (بالإضافة إلى إدخال `depends_on` الخاص بها في `backend`)، وتجاوز المتغير المقابل. لاستبدال MinIO، احذف أيضًا `minio-init`، فهو الإدخال الذي يعتمد عليه `backend`:

```yaml fileName="docker-compose.yml"
services:
  backend:
    environment:
      MONGODB_URI: mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/intlayer
      REDIS_URL: rediss://default:password@redis.example.com:6380
      S3_ENDPOINT: https://s3.eu-west-1.amazonaws.com
```

تعمل المتغيرات `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_BUCKET_NAME` بشكل مباشر مع أي مزود متوافق مع S3.

### التوسع

الخدمتان `app` و `backend` عديمتا الحالة (stateless).

خلف موازن التحميل، وبافتراض إزالة تعيينات منافذ المضيف الثابتة وتوجيه الوكيل حسب اسم الخدمة، سيعمل الأمر `docker compose up -d --scale backend=3`. يتم تنسيق المهام في الخلفية عبر Redis (BullMQ)، بحيث تشارك نسخ الواجهة الخلفية المتعددة قوائم الانتظار بأمان.

### البناء من المصدر

يقوم ملف تجاوز بتبديل خدمتي Intlayer من `image:` إلى `build:`. من استنساخ المستودع:

```sh
cd docker/selfhost
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

بدون استنساخ، وجّه سياق البناء إلى المستودع نفسه بتعيين `INTLAYER_BUILD_CONTEXT=https://github.com/aymericzip/intlayer.git#main` في `.env`.

تتبع وسائط البناء `VITE_*` الخاصة بلوحة التحكم القيم `DOMAIN` و `STUDIO_URL` و `BACKEND_URL` من الملف نفسه، وهكذا يتم تطبيق [النطاق المخصص](#النطاق-المخصص).

### النسخ الاحتياطي والترقية

```sh
# النسخ الاحتياطي لوحدة تخزين واحدة (كرر الأمر لـ intlayer_redis-data و intlayer_minio-data)
docker compose stop
docker run --rm -v intlayer_mongo-data:/data -v "$(pwd)":/backup busybox tar czf /backup/mongo-data.tar.gz /data
docker start intlayer

# الترقية، يتم الاحتفاظ بوحدات التخزين
docker compose pull && docker compose up -d
```

</Tab>
</Tabs>

### إعدادات برنامج التثبيت

بدون `--mode` (أو `INTLAYER_MODE`)، يعرض برنامج التثبيت قائمة: `desktop` أو `docker` (شامل) أو `compose`.

كما يقرأ بعض متغيرات البيئة؛ قم بتمريرها إلى الصدفة بدلاً من `curl` لأن الأمر يتم توجيهه بالأنابيب:

```sh
curl -fsSL https://intlayer.org/install.sh | INTLAYER_COMPOSE_DIR=./cms sh -s -- --mode compose
```

```powershell
$env:INTLAYER_MODE = "compose"; $env:INTLAYER_COMPOSE_DIR = ".\cms"; irm https://intlayer.org/install.ps1 | iex
```

| المتغير                   | القيمة الافتراضية          | ينطبق على | الوصف                                                     |
| ------------------------- | ------------------------- | --------- | --------------------------------------------------------- |
| `INTLAYER_MODE`           | _(asked)_                 | all       | `desktop`, `docker` or `compose`, same as `--mode`        |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop   | مكان حفظ مثبت التطبيق                                     |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker    | All-in-one image to pull                                  |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker    | مكان كتابة ملف البيئة                                     |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker    | اسم الحاوية                                               |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker    | وحدة تخزين مسماة (named volume) مثبتة عند `/data`         |
| `INTLAYER_APP_PORT`       | `3000`                    | docker    | منفذ المضيف للوحة التحكم                                  |
| `INTLAYER_API_PORT`       | `3100`                    | docker    | منفذ المضيف لواجهة برمجة التطبيقات (API)                  |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker    | منفذ المضيف (Host port) لوحدة تحكم MinIO                  |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose   | Where `docker-compose.yml` and `.env` are written         |
| `INTLAYER_SELFHOST_REF`   | `main`                    | both      | مرجع Git الذي يتم جلب ملف compose وقالب البيئة منه        |
| `INTLAYER_BUILD_CONTEXT`  | `…/intlayer.git#main`     | both      | سياق البناء المستخدم عندما يتطلب النطاق المخصص إعادة بناء |
| `INTLAYER_CUSTOM_IMAGE`   | `intlayer/cms-all:custom` | docker    | Tag of the all-in-one image built for a custom domain     |

> تغير متغيرات المنفذ جانب **المضيف** فقط من التعيين. تحتوي الصور المنشورة على `http://localhost:3000` و `http://localhost:3100` المترجمة في حزمة لوحة التحكم، لذا احتفظ بالإعدادات الافتراضية ما لم تقم ببناء صورتك الخاصة، راجع [القيود](#القيود).

## إعداد التشغيل الأول

سيؤدي فتح لوحة التحكم على مثيل جديد (قاعدة بيانات فارغة) إلى إعادة التوجيه تلقائيًا إلى صفحة **`/init`**:

1. أنشئ الحساب الأول. نظرًا لأن مجموعة المستخدمين فارغة، تتم ترقية هذا الحساب تلقائيًا إلى **مسؤول متميز**.
2. يتم إرسال رسالة بريد إلكتروني للتحقق عبر Resend أو مرحّل SMTP الخاص بك. التحقق من البريد الإلكتروني **إلزامي**، ولهذا السبب يجب تكوين خادم البريد قبل البدء. تعرض شاشة التحقق العنوان الذي أُرسل إليه البريد. بدون خادم بريد، يتوقف التسجيل مع الخطأ "Email delivery not configured".
3. انقر فوق الرابط الموجود في البريد الإلكتروني وقم بتسجيل الدخول.

بمجرد وجود مسؤول، يعيد المسار `/init` التوجيه إلى صفحة تسجيل الدخول العادية.

## متغيرات البيئة

يقرأ كلا وضعي Docker نفس الملف (`intlayer.env` للحاوية أو `.env` لـ Compose) الذي تم إنشاؤه من [`docker/selfhost/.env.template`](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template).

### مطلوب

| المتغير                | مثال          | الوصف                                                                                                                                          |
| ---------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | _(generated)_ | سر بحجم 32 بايت لتوقيع الجلسات                                                                                                                 |
| `S3_SECRET_ACCESS_KEY` | _(generated)_ | كلمة السر لخدمة MinIO المضمنة                                                                                                                  |
| `RESEND_API_KEY`       | _(your key)_  | البريد الإلكتروني للمعاملات عبر Resend. مطلوب للإعداد الأولي ما لم يتم تكوين مرحل SMTP بدلاً منه (انظر [البريد الإلكتروني العام](#خادم-البريد-العام)) |

> تقبل صورة all-in-one أيضًا قيمة فارغة لـ `S3_SECRET_ACCESS_KEY`: فهي تُنشئ واحدة عند أول تشغيل وتحفظها في `/data/.s3-secret-access-key`. أما Docker Compose فلا يزال يتطلبها.

### محدد بواسطة النشر

يتم تعيين هذه المتغيرات بواسطة الصورة (الشاملة) أو بواسطة ملف compose، ولا تحتاج إلى تجاوز إلا في حالة بنية غير قياسية.

تُستثنى من ذلك `DOMAIN` و `STUDIO_URL` و `BACKEND_URL`: عند تعيينها في ملف env، تكون لها الأولوية في كلا الوضعين (انظر [النطاق المخصص](#النطاق-المخصص)).

| المتغير            | الكل في واحد (All-in-one)                           | Docker Compose            | الوصف                                                                       |
| ------------------ | --------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------- |
| `PORT`             | `3100`                                              | `3100`                    | منفذ استماع الواجهة الخلفية                                                 |
| `STUDIO_URL`       | `http://localhost:3000`                             | `http://localhost:3000`   | Public URL of the dashboard                                                 |
| `BACKEND_URL`      | `http://localhost:3100`                             | `http://localhost:3100`   | Public URL of the backend API                                               |
| `DOMAIN`           | `localhost`                                         | `localhost`               | نطاق ملفات تعريف الارتباط (Cookie domain)                                    |
| `SELF_HOSTED`      | `true`                                              | `true`                    | Disables the cloud-only API endpoints (billing, subscriptions, marketplace) |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0` | `mongodb://mongo:27017/…` | سلسلة اتصال MongoDB، تعمل أي مجموعة `mongodb://` أو `mongodb+srv://`        |
| `REDIS_URL`        | `redis://127.0.0.1:6379`                            | `redis://redis:6379`      | Redis                                                                       |
| `S3_ENDPOINT`      | `http://127.0.0.1:9000`                             | `http://minio:9000`       | MinIO (server-to-server)                                                    |
| `S3_BUCKET_NAME`   | `intlayer`                                          | `intlayer`                | Bucket name                                                                 |
| `S3_ACCESS_KEY_ID` | `intlayer`                                          | `intlayer`                | مفتاح الوصول لـ MinIO                                                       |

تشارك خدمة `app` في Compose شبكة خدمة `backend` (`network_mode: service:backend`): يصل العرض من جانب الخادم إلى واجهة برمجة التطبيقات على `localhost:3100`، تمامًا مثل المتصفح.

لذلك تنشر خدمة `backend` منفذ لوحة التحكم، ويجب إعادة إنشاء `app` في كل مرة يُعاد فيها إنشاء `backend` (`docker compose up -d --force-recreate app`).

### النطاق المخصص

تقرأ الواجهة الخلفية عناوين URL العامة الخاصة بها وقت التشغيل، لكن لوحة التحكم تحتويها **مضمّنة أثناء البناء**: الصورتان المنشورتان `intlayer/cms-frontend` و `intlayer/cms-all` تعملان فقط على `http://localhost:3000`.

لذلك يتطلب تقديم Intlayer على نطاقك الخاص أمرين، يُعدّهما برنامج التثبيت كليهما عندما تجيب على سؤال النطاق:

1. **ثلاثة متغيرات في ملف env**، تقرؤها الواجهة الخلفية (ملفات تعريف الارتباط، روابط البريد الإلكتروني، استدعاءات OAuth، عناوين URL للأصول) ويستخدمها `docker-compose.build.yml` كوسائط بناء:

   ```sh fileName="intlayer.env"
   DOMAIN=example.org                          # cookie domain, parent of the hosts below
   STUDIO_URL=https://studio.example.org
   BACKEND_URL=https://back.example.org
   ```

2. **صورة للوحة التحكم مبنية بهذه العناوين.** يبنيها Docker مباشرة من المستودع، دون الحاجة إلى استنساخ:

   ```sh
   # Docker Compose: يقرأ التجاوز وسائط البناء من ملف .env
   docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build

   # All-in-one
   docker build -f docker/selfhost/Dockerfile \
     --build-arg VITE_DOMAIN=example.org \
     --build-arg VITE_STUDIO_URL=https://studio.example.org \
     --build-arg VITE_IDE_URL=https://studio.example.org \
     --build-arg VITE_BACKEND_URL=https://back.example.org \
     -t intlayer/cms-all:custom \
     https://github.com/aymericzip/intlayer.git#main
   ```

ثم ضع وكيلًا عكسيًا (reverse proxy) مع TLS أمام الحاوية: `studio.example.org` → المنفذ `3000`، `back.example.org` → `3100`. يجب أن يشترك المضيفان في اللاحقة `DOMAIN`، لأن ملف تعريف ارتباط الجلسة مقيّد بها.

تقرأ [مفاتيح الوصول المقيّدة بعناوين IP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/access_keys.md#تقييد-عناوين-ip) عنوان العميل من الترويسة `X-Forwarded-For` التي يضبطها هذا الوكيل. إذا كان أمامه وكيل عام أو موازن أحمال آخر غير Cloudflare، فإن عنوان هذا الأخير هو الذي يُتحقق منه.

### اختياري (تتراجع الميزات بسلاسة عند غيابها)

| المتغير                                          | الميزة                                         |
| ------------------------------------------------ | ---------------------------------------------- |
| `OPENAI_API_KEY`                                 | الترجمة بمساعدة الذكاء الاصطناعي وتدقيق المحتوى |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`       | تسجيل الدخول عبر GitHub OAuth                  |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`       | تسجيل الدخول عبر Google OAuth                  |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET`       | تسجيل الدخول عبر GitLab OAuth                  |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | تسجيل الدخول عبر Microsoft OAuth               |

### خادم البريد العام

تمر كل رسائل البريد الإلكتروني التفاعلية، بما فيها إعادة تعيين كلمة المرور وروابط Magic Link، عبر إعداد عام واحد:

<Tabs group="mailer">
<Tab label="Resend" value="resend">

```sh fileName="intlayer.env"
RESEND_API_KEY=<your-resend-key>
MAIL_FROM=Intlayer <no-reply@example.com>
```

يجب أن يستخدم `MAIL_FROM` نطاقًا تم التحقق منه في حساب Resend الخاص بك، وإلا سيرفض Resend الرسالة.

</Tab>
<Tab label="SMTP" value="smtp">

```sh fileName="intlayer.env"
MAIL_SMTP_HOST=smtp.example.com
MAIL_SMTP_PORT=587
MAIL_SMTP_USER=<user>
MAIL_SMTP_PASSWORD=<password>
MAIL_FROM=Intlayer <no-reply@example.com>
```

بمجرد تعيين `MAIL_SMTP_HOST`، يُستخدم SMTP ويتم تجاهل `RESEND_API_KEY`. اضبط `MAIL_SMTP_SECURE=true` للمنفذ `465`.

</Tab>
<Tab label="التقاط البريد (الحاوية الشاملة)" value="mail-catcher">

تتضمن الصورة الشاملة [Mailpit](https://github.com/axllent/mailpit)، وهو معطّل افتراضيًا. الغرض منه تجربة Intlayer أو إكمال إعداد التشغيل الأول دون مزوّد بريد: يتم التقاط الرسائل ولا يتم تسليمها أبدًا.

```sh fileName="intlayer.env"
MAIL_CATCHER=true
# Optional: protect the web UI with basic auth
MP_UI_AUTH=admin:change-me
```

أضف `-p 8025:8025` إلى أمر `docker run`، ثم افتح **http://localhost:8025** لقراءة كل رسالة (التحقق، روابط Magic Link، إعادة تعيين كلمة المرور، الدعوات) والنقر على روابطها.

- طالما هو مفعّل، فإنه يتجاوز `RESEND_API_KEY` و`MAIL_SMTP_*`. تُحفظ الرسائل في `/data/mailpit`.
- يمكن لأي شخص يصل إلى المنفذ `8025` قراءة روابط إعادة تعيين كلمة المرور: لا تكشفه على خادم عام، أو اضبط `MP_UI_AUTH`.
- تُقرأ [خيارات Mailpit](https://mailpit.axllent.org/docs/configuration/runtime-options/) الأخرى (`MP_*`) من ملف env نفسه.

</Tab>
</Tabs>

يلزم استخدام `MAIL_PROVIDER` فقط لفرض وسيلة نقل معينة إذا تم تكوين كليهما (على سبيل المثال `MAIL_PROVIDER=resend` للاحتفاظ بـ Resend عند وجود مضيف SMTP).

| المتغير              | مثال                           | الوصف                                                               |
| -------------------- | ------------------------------ | ------------------------------------------------------------------- |
| `MAIL_FROM`          | `Intlayer <no-reply@acme.com>` | ترويسة المرسل لكلا وسيلتي النقل. تقبل عنوانًا مجردًا أو `Name <email>` |
| `MAIL_SMTP_HOST`     | `smtp.acme.com`                | SMTP host. Setting it selects the SMTP transport                    |
| `MAIL_SMTP_PORT`     | `587`                          | SMTP port (defaults to `587`)                                       |
| `MAIL_SMTP_SECURE`   | `false`                        | Implicit TLS. Set `true` for port `465`                             |
| `MAIL_SMTP_USER`     | _(your user)_                  | اسم مستخدم SMTP (اختياري؛ احذفه للمرحلات غير الموثقة)                |
| `MAIL_SMTP_PASSWORD` | _(your password)_              | SMTP password                                                       |
| `MAIL_PROVIDER`      | `resend`                       | تجاوز اختياري: `smtp` أو `resend`. اتركه غير محدد للتحديد التلقائي  |

> ترتيب الأسبقية: يتجاوز خادم البريد الخاص بالمؤسسة (المكون من لوحة تحكم **المؤسسة**) خادم البريد العام، ويتجاوز خادم البريد العام مفتاح Resend الافتراضي.

## ربط مشروع Intlayer الخاص بك

بمجرد تشغيل الحزمة، قم بتكوين مشروعك للإشارة إلى الواجهة الخلفية ولوحة التحكم المستضافة ذاتيًا بدلاً من `intlayer.org`.

<StudioView page="projects#access-keys" highlight="create" />

### تكوين المشروع

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    /**
     * URL of the self-hosted Studio.
     * Default: https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL, // e.g. http://localhost:3000

    /**
     * URL of the self-hosted backend API.
     * Default: https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL, // e.g. http://localhost:3100
  },
};

export default config;
```

قم بتعيين متغيرات البيئة في ملف `.env` الخاص بمشروعك:

```sh
INTLAYER_CMS_URL=http://localhost:3000
INTLAYER_BACKEND_URL=http://localhost:3100
INTLAYER_CLIENT_ID=<your-client-id>
INTLAYER_CLIENT_SECRET=<your-client-secret>
```

أنشئ بيانات اعتماد الوصول في لوحة التحكم المستضافة ذاتيًا في **المشاريع ← مفاتيح الوصول** (`http://localhost:3000/projects`).

### حزمة SDK `@intlayer/api`

عند استخدام حزمة SDK `@intlayer/api` برمجيًا، مرر `backendURL` بشكل صريح:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cms = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    backendURL: process.env.INTLAYER_BACKEND_URL, // http://localhost:3100
  },
});

const { data: dictionaries } = await dictionaryEndpoint(cms).getDictionaries();
```

## القيود

- **النطاق المخصص يتطلب إعادة البناء.** يتم تضمين جميع عناوين URL الخاصة بـ `VITE_*` الموجهة للمتصفح في لوحة التحكم أثناء وقت البناء، وتأتي الصور المنشورة (وتطبيق سطح المكتب) مع قيم `localhost` / Intlayer Cloud. افتراضيًا، يجب الوصول إلى لوحة التحكم على `http://localhost:3000`، والواجهة الخلفية على `:3100`؛ وإعادة تعيين منافذ المضيف لها التأثير نفسه. يُعدّ برنامج التثبيت كل شيء لإعادة البناء من المستودع عندما تزوده بنطاق (انظر [النطاق المخصص](#النطاق-المخصص))، لكن البناء نفسه يستغرق عدة دقائق. توجيه تطبيق سطح المكتب إلى واجهة خلفية مستضافة ذاتيًا غير مدعوم.
- **يتطلب إرسال البريد الإلكتروني خادم بريد فعال.** يفرض إعداد التشغيل الأول التحقق من البريد الإلكتروني، لذلك يجب تكوين `RESEND_API_KEY` أو [مرحّل SMTP](#خادم-البريد-العام) (`MAIL_SMTP_*`). بعد تسجيل دخول المسؤول الأول، يمكن لكل مؤسسة أيضًا تكوين خادم بريد SMTP أو Resend الخاص بها من لوحة التحكم. للتجربة، يمكن للصورة الشاملة التقاط الرسائل بدلًا من ذلك عبر [أداة التقاط البريد المدمجة](#خادم-البريد-العام).
- **يحتاج تطبيق سطح المكتب إلى Node.js على الجهاز لبدء خادمه المدمج.**
- **لا يوجد مساعد للتوثيق.** يعتمد مساعد التوثيق بالذكاء الاصطناعي في intlayer.org (`/api/ai/ask`، `/api/search/doc`) على نحو 130 ميغابايت من التضمينات (embeddings) المحسوبة مسبقًا للتوثيق والتي لا تتضمنها صور الاستضافة الذاتية؛ لذا لا يتم تسجيل هذين المسارين في وضع الاستضافة الذاتية. لا تتأثر ميزات الذكاء الاصطناعي الخاصة بلوحة التحكم (الترجمة، التدقيق، الإكمال التلقائي، الدردشة) ولا تحتاج إلا إلى `OPENAI_API_KEY`.

## الأسئلة الشائعة

<FAQ>

<Question title="هل أستخدم صورة Docker الشاملة (all-in-one) أم Docker Compose لاستضافة Intlayer ذاتيًا؟">

استخدم الصورة الشاملة `intlayer/cms-all` للتجربة أو لتثبيت صغير على خادم واحد: تعمل لوحة التحكم وواجهة API وMongoDB وRedis وMinIO في حاوية واحدة مع volume واحد. واستخدم Docker Compose للإنتاج. فهو يشغّل حاوية لكل خدمة، ويتيح لك توسيع الـ backend، واستبدال أي مخزن بيانات بخدمة مُدارة.

</Question>

<Question title="هل يمكنني استخدام MongoDB Atlas وAWS S3 مع مثيل Intlayer مستضاف ذاتيًا؟">

نعم. يعمل أي cluster بصيغة `mongodb://` أو `mongodb+srv://` عبر `MONGODB_URI`، وأي تخزين متوافق مع S3 عبر `S3_ENDPOINT` وبيانات اعتماد `S3_*`. مع Docker Compose، احذف الخدمة التي تستبدلها وإدخال `depends_on` الخاص بها، ثم تجاوز المتغير على `backend`. ويمكن أن يكون Redis خارجيًا أيضًا، عبر `REDIS_URL`.

</Question>

<Question title="لماذا تفشل لوحة تحكم Intlayer المستضافة ذاتيًا على نطاق مخصص؟">

صور لوحة التحكم المنشورة مُضمَّن فيها وقت البناء `http://localhost:3000` و`http://localhost:3100`. يحتاج النطاق المخصص إلى تغييرين: اضبط `DOMAIN` و`STUDIO_URL` و`BACKEND_URL` في ملف env، وأعد بناء صورة لوحة التحكم بوسائط البناء `VITE_*` المطابقة. يجهّز المثبّت الاثنين عندما تجيب على سؤال النطاق. ثم أضف reverse proxy مع TLS.

</Question>

<Question title="لماذا يظهر لي خطأ Email delivery not configured عند التسجيل؟">

التحقق من البريد الإلكتروني إلزامي، ومثيلك لا يملك خدمة بريد تعمل. اضبط `RESEND_API_KEY`، أو `MAIL_SMTP_HOST` مع المنفذ وبيانات الاعتماد، في ملف env، إضافة إلى عنوان `MAIL_FROM`. لتجربة الصورة الشاملة، اضبط `MAIL_CATCHER=true`، وانشر المنفذ `8025`، وافتح رابط التحقق من صندوق Mailpit المدمج.

</Question>

</FAQ>

## روابط مفيدة

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)
- [Studio SDK: `@intlayer/api`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md#programmatic-access-with-the-intlayerapi-sdk)
- [إصدارات تطبيق سطح المكتب](https://github.com/aymericzip/intlayer/releases/latest)
- Docker Hub: [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)، [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend)، [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)، مرآة GHCR: `ghcr.io/aymericzip/intlayer/`
- [`docker/selfhost/`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost): ملف Dockerfile، و `docker-compose.yml`، و `.env.template`
