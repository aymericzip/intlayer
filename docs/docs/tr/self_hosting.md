---
createdAt: 2026-06-30
updatedAt: 2026-12-27
priority: 8
title: "Intlayer'ı Docker ile kendiniz barındırın"
description: "Intlayer'ı kendi altyapınızda çalıştırın: masaüstü uygulaması, hepsi bir arada Docker konteyneri veya Docker Compose, bulut hesabı gerekmez."
keywords:
  - Self-Hosting
  - Kendi Kendine Barındırma
  - Docker
  - Docker Compose
  - Masaüstü Uygulaması
  - Intlayer
  - Studio
  - Kurulum
  - Altyapı
slugs:
  - doc
  - self-hosting
author: aymericzip
---

# Intlayer Kendi Kendine Barındırma (Self-Hosting)

Intlayer, bir Intlayer Cloud hesabına ihtiyaç duymadan kendi altyapınızda çalışabilir. Aynı yükleyici (`install.sh`, Windows üzerinde `install.ps1` veya `npx intlayer init infra`) ile yapılandırılabilen üç kurulum sunulmaktadır:

| Setup                      | What it is                                                                               | Pick it for                                |
| -------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------ |
| **Masaüstü Uygulaması**    | macOS, Linux ve Windows için yerel kontrol paneli                                        | Yerel bir istemci, barındırma gerekmez     |
| **Hepsi-Bir-Arada Docker** | Kontrol paneli, API, MongoDB, Redis ve MinIO **tek bir kapsayıcıda**                     | Testler ve küçük tek sunuculu kurulumlar   |
| **Docker Compose**         | **Hizmet başına bir kapsayıcı**, her veri deposu yönetilen bir hizmetle değiştirilebilir | Üretim, ölçekleme, yönetilen veritabanları |

## Table of Contents

<TOC/>

## Yayınlanan İmajlar ve Paketler

| Artifact             | Docker Hub                                                                | GHCR mirror                                | Contents                                                                         |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| All-in-one container | [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | `ghcr.io/aymericzip/intlayer/cms-all`      | app + backend + MongoDB 8 + Redis + MinIO + Chromium                             |
| Dashboard (frontend) | [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | `ghcr.io/aymericzip/intlayer/cms-frontend` | TanStack Start dashboard on Bun                                                  |
| API (backend)        | [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | `ghcr.io/aymericzip/intlayer/cms-backend`  | Fastify REST API on Bun + Chromium                                               |
| Desktop app          | [GitHub releases](https://github.com/aymericzip/intlayer/releases/latest) | n/a                                        | `.dmg` (macOS), `.deb` / `.rpm` / `.AppImage` (Linux), `.exe` / `.msi` (Windows) |

Her üç imaj da aynı [`docker/selfhost/Dockerfile`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) dosyasından oluşturulur ve her sürümde yayınlanır. Compose yığını ayrıca resmi `mongo:8`, `redis:8-alpine` ve `quay.io/minio/minio` imajlarını çeker.

## Kurulum

Yükleyici istediğiniz kurulumu sorar, önkoşulları kontrol eder (Docker kurulumunu önerir), önceden oluşturulmuş gizli anahtarlarla ortam dosyasını yazar ve imajları çeker.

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

Kendi kendine hiçbir şey başlatmaz: Docker modları önce bir e-posta göndericisinin ayarlanmasını gerektirir, bu nedenle çalıştırılacak komutu yazdırarak tamamlanır. Tekrar çalıştırmak güvenlidir: mevcut bir ortam dosyasının üzerine asla yazılmaz, bu da onu bir güncelleme yolu haline getirir.

<Tabs group="mode">
<Tab label="Masaüstü Uygulaması" value="desktop">

Tauri ile oluşturulmuş yerel bir uygulama olarak Intlayer Studio. Intlayer Cloud (`https://studio.intlayer.org`) üzerinden oturum açar, bu nedenle barındırma gerekmez. Bir tarayıcı sekmesi yerine yerel bir istemci tercih ettiğinizde en iyi seçenektir.

### Yükleme

Yükleyici işletim sisteminiz ve işlemciniz için uygun paketi indirir ve açar (macOS), yükler (Linux'ta `dpkg` / `rpm`) veya kurulum sihirbazını başlatır (Windows). Ayrıca [Sürümler sayfasından](https://github.com/aymericzip/intlayer/releases/latest) manuel olarak da indirebilirsiniz.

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

### Gereksinimler

- **Node.js**: Uygulama kontrol paneli sunucusunu yerleşik olarak içerir ve makinenin `node` ikili dosyasıyla başlatır. Uygulama açılmazsa [nodejs.org](https://nodejs.org) adresinden yükleyin.

> Yayınlanan masaüstü derlemesi Intlayer Cloud arka ucuyla iletişim kurar. Kendi kendine barındırılan bir arka uca yönlendirmek, uygulamanın API'nize işaret eden `VITE_BACKEND_URL` ile yeniden derlenmesini gerektirir, bkz. [Sınırlamalar](#sınırlamalar).

</Tab>
<Tab label="Hepsi-Bir-Arada Docker" value="docker">

Her şey [s6-overlay](https://github.com/just-containers/s6-overlay) tarafından denetlenen tek bir `intlayer/cms-all` kapsayıcısı içinde çalışır ve tüm veri depoları tek bir birimde kalıcı olarak saklanır.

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

| Hizmet      | Ana Bilgisayar Port(lar)ı | Amaç                                                                           |
| ----------- | ------------------------- | ------------------------------------------------------------------------------ |
| **app**     | `3000`                    | Kontrol paneli (Studio kullanıcı arayüzü)                                      |
| **backend** | `3100`                    | REST API (`/health` uç noktası), yüklenen dosyaları da `/s3/…` üzerinden sunar |
| **mongo**   | dahili                    | MongoDB 8, tek düğümlü replika seti `rs0`                                      |
| **redis**   | dahili                    | İş kuyrukları (BullMQ) ve önbellekleme                                         |
| **minio**   | `9001` (konsol)           | Avatarlar, ekran görüntüleri ve asset'ler için S3 uyumlu nesne depolama        |
| **mailpit** | `8025`                    | Denemeler için mail catcher, yalnızca `MAIL_CATCHER=true` ile açık             |

Önyükleme sırası s6 bağımlılıkları tarafından yönetilir (`mongod` → replika seti başlatma, `minio` → demet oluşturma, ardından `backend`, ardından `app`) ve hizmetler sonlandığında yeniden başlatılır, böylece ilk önyükleme kendi kendini toparlar.

Tarayıcı MinIO'ya hiçbir zaman doğrudan erişmez: avatarlar, ekran görüntüleri ve asset'ler API üzerinden yüklenir (`BACKEND_URL/s3/…`).

### Önkoşullar

- **Docker** ≥ 24: Yükleyici kurulumu önerir (Linux'ta [get.docker.com](https://get.docker.com), macOS'ta Homebrew). Windows'ta önce [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (WSL 2 arka ucu) kurun.
- Ana bilgisayarda `3000`, `3100` ve `9001` portları boş olmalıdır.
- Bir e-posta göndericisi (mailer): [Resend](https://resend.com) API anahtarı veya bir SMTP geçişi. Deneme için [yerleşik mail catcher](#genel-e-posta-gondericisi-%28mailer%29) bunun yerine kullanılabilir.

### 1. Yükleme

Oluşturulan `BETTER_AUTH_SECRET` ve `S3_SECRET_ACCESS_KEY` ile birlikte `./intlayer.env` dosyasını yazar, geri kalanını doldurmak için birkaç soru sorar ve `intlayer/cms-all:latest` imajını çeker.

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

### 2. Kurulum Sorularını Yanıtlayın

Yükleyici şunları sorar (bir öneriyi kabul etmek için Enter'a basın; her yanıt daha sonra dosyada değiştirilebilir):

- Intlayer'ın sunulacağı **alan adı**. `localhost` üzerinde kalmak için boş bırakın. `example.org` gibi bir alan adıyla, kontrol paneli için `https://studio.example.org` ve API için `https://back.example.org` önerir ve `DOMAIN`, `STUDIO_URL` ile `BACKEND_URL` değerlerini yazar. Sonraki adımlar için [Özel alan adı](#ozel-alan-adı) bölümüne bakın.
- **E-posta göndericisi**: Resend (API anahtarı) veya bir SMTP rölesi (ana bilgisayar, port, kimlik bilgileri) ile gönderen adresi. Bu adım atlanıp daha sonra elle yapılabilir.
- Yapay zeka özellikleri için isteğe bağlı bir **OpenAI API anahtarı**.

Terminal olmadan (örneğin betik CI'dan çalıştırıldığında) sorular atlanır ve yalnızca gizli anahtarlar oluşturulur. `intlayer.env` dosyasını açın ve Resend **veya** SMTP bilgilerini elle doldurun (ayrıntılar için [Genel e-posta göndericisi](#genel-e-posta-gondericisi-%28mailer%29) bölümüne bakın).

### 3. Başlatma

Yükleyici tarafından yazdırılan çalıştırma komutudur (özel bir alan adıyla, bundan önce `intlayer/cms-all:custom` imajını üreten `docker build` çalıştırılır, bkz. [Özel alan adı](#ozel-alan-adı)):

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

CLI, yükleyiciyi çalıştırır ve diğer sekmelerde gösterilen `docker run …` komutunu yazdırır. E-posta göndericisini yapılandırdıktan sonra terminalinize yapıştırın.

</Tab>
</Tabs>

**http://localhost:3000** adresini (veya kontrol panelinizin URL'sini) açın ve [İlk Çalıştırma Kurulumu](#ilk-calıstırma-kurulumu) adımlarını izleyin. İlk önyüklemede replika seti ve demet başlatılır, bu nedenle bir dakika bekleyin.

`MAIL_CATCHER=true` ile [mail catcher](#genel-e-posta-gondericisi-%28mailer%29) arayüzüne erişmek için `-p 8025:8025` parametresini de ekleyin.

### Yedekleme ve Güncelleme

Tüm durum `intlayer-data` birimi (`/data/mongo`, `/data/redis`, `/data/minio`, `/data/mailpit`) içinde tutulur.

```sh
# Backup (stop the container first so MongoDB's files are consistent)
docker stop intlayer
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar czf /backup/intlayer-data.tar.gz /data
docker start intlayer

# Restore
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar xzf /backup/intlayer-data.tar.gz -C /
```

Güncellemek için yükleyiciyi tekrar çalıştırın (en son imajı çeker ve `intlayer.env` dosyasını korur), ardından `docker rm -f intlayer` komutunu çalıştırın ve başlatma komutunu yeniden çalıştırın.

Birlikte gelen yerine yönetilen bir MongoDB kullanmak için `intlayer.env` dosyasında `MONGODB_URI` değişkenini ayarlayın.

</Tab>
<Tab label="Docker Compose" value="compose">

Özel bir Compose ağında hizmet başına bir kapsayıcı. Kontrol paneli ve API, yayınlanan `intlayer/cms-frontend` ve `intlayer/cms-backend` imajlarını kullanır; veri depoları ise resmi `mongo`, `redis` ve `minio` imajlarını kullanır.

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

| Hizmet       | İmaj                    | Rol                                                                        |
| ------------ | ----------------------- | -------------------------------------------------------------------------- |
| `app`        | `intlayer/cms-frontend` | `:3000` portundaki kontrol paneli; arka ucun sağlıklı olmasını bekler      |
| `backend`    | `intlayer/cms-backend`  | Chromium ile `:3100` portundaki API; Mongo, Redis ve MinIO demetini bekler |
| `mongo`      | `mongo:8`               | Kendi durum kontrolü ile başlatılan tek düğümlü replika seti `rs0`         |
| `redis`      | `redis:8-alpine`        | Kuyruklar ve önbellekleme, yalnızca eklemeli (append-only) kalıcılık       |
| `minio`      | `quay.io/minio/minio`   | Dahili S3 depolama (dosyaları backend sunar); `:9001` portunda konsol      |
| `minio-init` | `quay.io/minio/mc`      | Tek seferlik: özel demeti oluşturur                                        |

Veriler `intlayer_mongo-data`, `intlayer_redis-data` ve `intlayer_minio-data` birimlerinde depolanır.

Servisler arası bağlantılar (`MONGODB_URI`, `REDIS_URL`, `S3_ENDPOINT`) compose dosyasında sabittir ve `.env` dosyasından önceliklidir. `.env` gizli anahtarları, herkese açık URL'leri ve isteğe bağlı entegrasyonları içerir.

### Önkoşullar

- **Docker** ≥ 24 (Compose eklentisiyle birlikte): Yükleyici Linux ve macOS'ta kurulumu önerir. Windows'ta önce [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (WSL 2 arka ucu) kurun.
- Ana bilgisayarda `3000`, `3100` ve `9001` portları boş olmalıdır.
- Bir e-posta göndericisi: [Resend](https://resend.com) API anahtarı veya bir SMTP geçişi.

### 1. Yükleme

Oluşturulan gizli anahtarlarla birlikte `docker-compose.yml` ve bir `.env` dosyasını `./intlayer/` dizinine yazar, hepsi-bir-arada moduyla aynı kurulum sorularını (alan adı, e-posta göndericisi, OpenAI anahtarı) sorar ve imajları çeker.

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

### 2. E-posta Göndericisini Yapılandırın

E-posta göndericisi sorusunu atladıysanız, tıpkı hepsi-bir-arada kapsayıcısında olduğu gibi `intlayer/.env` dosyasına Resend **veya** SMTP bilgilerini girin ([Genel e-posta göndericisi](#genel-e-posta-gondericisi-%28mailer%29) bölümüne bakın). Yerleşik mail catcher yalnızca hepsi-bir-arada imajında bulunur.

### 3. Başlatma

```sh
cd intlayer && docker compose up -d
```

Özel bir alan adıyla, yükleyici ayrıca `docker-compose.build.yml` dosyasını indirir ve başlatma komutu `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build` olur (bkz. [Özel alan adı](#ozel-alan-adı)).

**http://localhost:3000** adresini (veya kontrol panelinizin URL'sini) açın ve [İlk Çalıştırma Kurulumu](#ilk-calıstırma-kurulumu) adımlarını izleyin.

### Yönetilen Veri Depoları

Değiştirdiğiniz hizmeti compose dosyasından (ve `backend` altındaki `depends_on` girişinden) silin ve ilgili değişkeni geçersiz kılın. MinIO'yu değiştirmek için `backend` servisinin bağımlı olduğu giriş olan `minio-init` servisini de silin:

```yaml fileName="docker-compose.yml"
services:
  backend:
    environment:
      MONGODB_URI: mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/intlayer
      REDIS_URL: rediss://default:password@redis.example.com:6380
      S3_ENDPOINT: https://s3.eu-west-1.amazonaws.com
```

`S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_BUCKET_NAME` değişkenleri herhangi bir S3 uyumlu sağlayıcı ile sorunsuz çalışır.

### Ölçekleme

`app` ve `backend` durumsuzdur (stateless).

Bir yük dengeleyicinin arkasında, sabit ana bilgisayar port eşlemelerini kaldırdığınız ve proxy'nin hizmet adına göre yönlendirme yaptığı varsayımıyla `docker compose up -d --scale backend=3` komutu çalışır. Arka plan işleri Redis (BullMQ) aracılığıyla koordine edilir, bu nedenle birden çok arka uç kopyası kuyrukları güvenle paylaşır.

### Kaynaktan Derleme

Bir geçersiz kılma (override), iki Intlayer hizmetini `image:` yerine `build:` kullanımına geçirir. Depo klonundan:

```sh
cd docker/selfhost
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

Klon olmadan, `.env` içinde `INTLAYER_BUILD_CONTEXT=https://github.com/aymericzip/intlayer.git#main` ayarlayarak derleme bağlamını doğrudan depoya yönlendirin.

Kontrol panelinin `VITE_*` derleme argümanları aynı dosyadaki `DOMAIN`, `STUDIO_URL` ve `BACKEND_URL` değerlerini izler; [özel alan adı](#ozel-alan-adı) bu şekilde uygulanır.

### Yedekleme ve Güncelleme

```sh
# Backup one volume (repeat for intlayer_redis-data and intlayer_minio-data)
docker compose stop
docker run --rm -v intlayer_mongo-data:/data -v "$(pwd)":/backup busybox tar czf /backup/mongo-data.tar.gz /data
docker compose start

# Upgrade, volumes are kept
docker compose pull && docker compose up -d
```

</Tab>
</Tabs>

### Yükleyici Ayarları

`--mode` (veya `INTLAYER_MODE`) belirtilmezse, yükleyici bir menü sunar: `desktop`, `docker` (hepsi-bir-arada) veya `compose`.

Ayrıca birkaç ortam değişkenini de okur; bunlar kabuğa yönlendirildiği için `curl` yerine doğrudan kabuğa aktarılmalıdır:

```sh
curl -fsSL https://intlayer.org/install.sh | INTLAYER_COMPOSE_DIR=./cms sh -s -- --mode compose
```

```powershell
$env:INTLAYER_MODE = "compose"; $env:INTLAYER_COMPOSE_DIR = ".\cms"; irm https://intlayer.org/install.ps1 | iex
```

| Variable                  | Default                   | Applies to | Description                                                |
| ------------------------- | ------------------------- | ---------- | ---------------------------------------------------------- |
| `INTLAYER_MODE`           | _(asked)_                 | all        | `desktop`, `docker` or `compose`, same as `--mode`         |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop    | Where the app installer is saved                           |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker     | All-in-one image to pull                                   |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker     | Where to write the environment file                        |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker     | Container name                                             |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker     | Named volume mounted at `/data`                            |
| `INTLAYER_APP_PORT`       | `3000`                    | docker     | Host port for the dashboard                                |
| `INTLAYER_API_PORT`       | `3100`                    | docker     | Host port for the API                                      |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker     | Host port for the MinIO console                            |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose    | Where `docker-compose.yml` and `.env` are written          |
| `INTLAYER_SELFHOST_REF`   | `main`                    | both       | Git ref the compose file and env template are fetched from |
| `INTLAYER_BUILD_CONTEXT`  | `…/intlayer.git#main`     | both       | Build context used when a custom domain requires a rebuild |
| `INTLAYER_CUSTOM_IMAGE`   | `intlayer/cms-all:custom` | docker     | Tag of the all-in-one image built for a custom domain      |

> Port değişkenleri yalnızca eşlemenin **ana bilgisayar** tarafını değiştirir. Yayınlanan imajlarda kontrol paneli paketine `http://localhost:3000` ve `http://localhost:3100` derlenmiştir; bu nedenle kendi imajınızı derlemediğiniz sürece varsayılan değerleri koruyun, bkz. [Sınırlamalar](#sınırlamalar).

## İlk Çalıştırma Kurulumu

Yeni bir örnekte (boş veritabanı) kontrol panelini açtığınızda otomatik olarak **`/init`** sayfasına yönlendirilirsiniz:

1. İlk hesabı oluşturun. Kullanıcı koleksiyonu boş olduğundan, bu hesap otomatik olarak **Süper Yönetici** yapılır.
2. Resend veya SMTP geçişiniz üzerinden bir doğrulama e-postası gönderilir. E-posta doğrulaması **zorunludur**; bu nedenle başlatmadan önce bir e-posta göndericisi yapılandırılmalıdır. Doğrulama ekranı, e-postanın gönderildiği adresi gösterir. E-posta göndericisi yoksa kayıt "Email delivery not configured" hatasıyla durur.
3. E-postadaki bağlantıya tıklayın ve giriş yapın.

Yönetici oluşturulduktan sonra `/init` adresi normal oturum açma sayfasına yönlendirilir.

## Ortam Değişkenleri

Her iki Docker modu da [`docker/selfhost/.env.template`](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template) dosyasından oluşturulan aynı dosyayı (kapsayıcı için `intlayer.env`, Compose için `.env`) okur.

### Gerekli

| Variable               | Example       | Description                                                                                                                                                            |
| ---------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | _(generated)_ | 32-byte secret for session signing                                                                                                                                     |
| `S3_SECRET_ACCESS_KEY` | _(generated)_ | Secret for the bundled MinIO                                                                                                                                           |
| `RESEND_API_KEY`       | _(your key)_  | Transactional email via Resend. Required for first-run setup unless an SMTP relay is configured instead (see [Global mailer](#genel-e-posta-gondericisi-%28mailer%29)) |

> All-in-one imajı boş bir `S3_SECRET_ACCESS_KEY` değerini de kabul eder: ilk açılışta bir tane üretir ve `/data/.s3-secret-access-key` içinde saklar. Docker Compose ise hâlâ bu değeri zorunlu tutar.

### Dağıtım Tarafından Sabitlenmiş

Bunlar imaj (hepsi-bir-arada) veya compose dosyası tarafından ayarlanır ve yalnızca standart dışı bir topoloji için geçersiz kılınmaları gerekir.

`DOMAIN`, `STUDIO_URL` ve `BACKEND_URL` istisnadır: env dosyasında ayarlandıklarında her iki modda da önceliklidirler (bkz. [Özel alan adı](#ozel-alan-adı)).

| Variable           | All-in-one                                          | Docker Compose            | Description                                                                   |
| ------------------ | --------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------- |
| `PORT`             | `3100`                                              | `3100`                    | Backend listening port                                                        |
| `STUDIO_URL`       | `http://localhost:3000`                             | `http://localhost:3000`   | Public URL of the dashboard                                                   |
| `BACKEND_URL`      | `http://localhost:3100`                             | `http://localhost:3100`   | Public URL of the backend API                                                 |
| `DOMAIN`           | `localhost`                                         | `localhost`               | Cookie domain                                                                 |
| `SELF_HOSTED`      | `true`                                              | `true`                    | Disables the cloud-only API endpoints (billing, subscriptions, marketplace)   |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0` | `mongodb://mongo:27017/…` | MongoDB connection string, any `mongodb://` or `mongodb+srv://` cluster works |
| `REDIS_URL`        | `redis://127.0.0.1:6379`                            | `redis://redis:6379`      | Redis                                                                         |
| `S3_ENDPOINT`      | `http://127.0.0.1:9000`                             | `http://minio:9000`       | MinIO (server-to-server)                                                      |
| `S3_BUCKET_NAME`   | `intlayer`                                          | `intlayer`                | Bucket name                                                                   |
| `S3_ACCESS_KEY_ID` | `intlayer`                                          | `intlayer`                | MinIO access key                                                              |

Compose `app` hizmeti, `backend` hizmetinin ağını paylaşır (`network_mode: service:backend`): sunucu tarafı işleme, tarayıcı gibi API'ye `localhost:3100` üzerinden erişir.

Bu nedenle dashboard portunu `backend` yayınlar ve `backend` her yeniden oluşturulduğunda `app` de yeniden oluşturulmalıdır (`docker compose up -d --force-recreate app`).

### Özel alan adı

Arka uç, genel URL'lerini çalışma zamanında okur, ancak kontrol panelinde bunlar **derleme sırasında gömülüdür**: yayınlanan `intlayer/cms-frontend` ve `intlayer/cms-all` imajları yalnızca `http://localhost:3000` üzerinde çalışır.

Bu nedenle Intlayer'ı kendi alan adınızda sunmak iki şey gerektirir; alan adı sorusunu yanıtladığınızda yükleyici her ikisini de hazırlar:

1. **env dosyasında üç değişken**; arka uç tarafından okunur (çerezler, e-posta bağlantıları, OAuth geri çağrıları, varlık URL'leri) ve `docker-compose.build.yml` tarafından derleme argümanları olarak kullanılır:

   ```sh fileName="intlayer.env"
   DOMAIN=example.org                          # cookie domain, parent of the hosts below
   STUDIO_URL=https://studio.example.org
   BACKEND_URL=https://back.example.org
   ```

2. **Bu URL'lerle derlenmiş bir kontrol paneli imajı.** Docker bunu doğrudan depodan derler, klon gerekmez:

   ```sh
   # Docker Compose: the override reads the build args from .env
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

Ardından kapsayıcının önüne TLS'li bir ters proxy koyun: `studio.example.org` → port `3000`, `back.example.org` → `3100`. Oturum çerezi `DOMAIN` ile sınırlı olduğundan, iki ana bilgisayar bu soneki paylaşmalıdır.

[IP adresleriyle kısıtlanan erişim anahtarları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md#ip-adreslerini-kısıtlama), istemci adresini bu proxy'nin ayarladığı `X-Forwarded-For` header'ından okur. Önünde Cloudflare dışında başka bir genel proxy veya load balancer varsa, onun adresi kontrol edilir.

### İsteğe Bağlı (ayarlanmadığında özellikler sorunsuz bir şekilde devre dışı kalır)

| Variable                                         | Feature                                   |
| ------------------------------------------------ | ----------------------------------------- |
| `OPENAI_API_KEY`                                 | AI-assisted translation and content audit |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`       | GitHub OAuth login                        |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`       | Google OAuth login                        |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET`       | GitLab OAuth login                        |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | Microsoft OAuth login                     |

### Genel E-posta Göndericisi (Mailer)

Parola sıfırlamaları ve magic link'ler dahil tüm işlemsel e-postalar tek bir genel yapılandırmadan geçer:

<Tabs group="mailer">
<Tab label="Resend" value="resend">

```sh fileName="intlayer.env"
RESEND_API_KEY=<your-resend-key>
MAIL_FROM=Intlayer <no-reply@example.com>
```

`MAIL_FROM`, Resend hesabınızda doğrulanmış bir alan adı kullanmalıdır; aksi takdirde Resend e-postayı reddeder.

</Tab>
<Tab label="SMTP" value="smtp">

```sh fileName="intlayer.env"
MAIL_SMTP_HOST=smtp.example.com
MAIL_SMTP_PORT=587
MAIL_SMTP_USER=<user>
MAIL_SMTP_PASSWORD=<password>
MAIL_FROM=Intlayer <no-reply@example.com>
```

`MAIL_SMTP_HOST` ayarlandığı anda SMTP kullanılır ve `RESEND_API_KEY` yok sayılır. `465` portu için `MAIL_SMTP_SECURE=true` ayarlayın.

</Tab>
<Tab label="Mail catcher (hepsi-bir-arada)" value="mail-catcher">

Hepsi-bir-arada imajı, varsayılan olarak kapalı olan [Mailpit](https://github.com/axllent/mailpit) aracını içerir. Intlayer'ı denemek veya ilk çalıştırma kurulumunu bir e-posta sağlayıcısı olmadan tamamlamak içindir: e-postalar yakalanır, asla teslim edilmez.

```sh fileName="intlayer.env"
MAIL_CATCHER=true
# Optional: protect the web UI with basic auth
MP_UI_AUTH=admin:change-me
```

`docker run` komutuna `-p 8025:8025` ekleyin, ardından her e-postayı (doğrulama, magic link'ler, parola sıfırlamaları, davetler) okumak ve bağlantılarına tıklamak için **http://localhost:8025** adresini açın.

- Açık olduğu sürece `RESEND_API_KEY` ve `MAIL_SMTP_*` ayarlarını geçersiz kılar. Mesajlar `/data/mailpit` içinde saklanır.
- `8025` portuna erişebilen herkes parola sıfırlama bağlantılarını okuyabilir: bu portu herkese açık bir sunucuda açmayın veya `MP_UI_AUTH` ayarlayın.
- Diğer [Mailpit seçenekleri](https://mailpit.axllent.org/docs/configuration/runtime-options/) (`MP_*`) aynı env dosyasından okunur.

</Tab>
</Tabs>

`MAIL_PROVIDER` yalnızca her ikisi de yapılandırıldığında bir aktarımı zorlamak için gereklidir (örneğin bir SMTP sunucusu mevcutken Resend'i korumak için `MAIL_PROVIDER=resend`).

| Variable             | Example                        | Description                                                                  |
| -------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| `MAIL_FROM`          | `Intlayer <no-reply@acme.com>` | Sender header for either transport. Accepts a bare address or `Name <email>` |
| `MAIL_SMTP_HOST`     | `smtp.acme.com`                | SMTP host. Setting it selects the SMTP transport                             |
| `MAIL_SMTP_PORT`     | `587`                          | SMTP port (defaults to `587`)                                                |
| `MAIL_SMTP_SECURE`   | `false`                        | Implicit TLS. Set `true` for port `465`                                      |
| `MAIL_SMTP_USER`     | _(your user)_                  | SMTP username (optional; omit for unauthenticated relays)                    |
| `MAIL_SMTP_PASSWORD` | _(your password)_              | SMTP password                                                                |
| `MAIL_PROVIDER`      | `resend`                       | Optional override: `smtp` or `resend`. Leave unset to auto-select            |

> Öncelik: Bir kuruluşun kendi e-posta göndericisi (**Kuruluş** kontrol panelinden yapılandırılır) genel e-posta göndericisini geçersiz kılar; genel e-posta göndericisi ise varsayılan Resend anahtarını geçersiz kılar.

## Intlayer Projenizi Bağlama

Yığın çalıştırıldıktan sonra, projenizi `intlayer.org` yerine kendi barındırdığınız arka uca ve kontrol paneline işaret edecek şekilde yapılandırın.

<StudioView page="projects#access-keys" highlight="create" />

### Proje Yapılandırması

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

Set the environment variables in your project's `.env`:

```sh
INTLAYER_CMS_URL=http://localhost:3000
INTLAYER_BACKEND_URL=http://localhost:3100
INTLAYER_CLIENT_ID=<your-client-id>
INTLAYER_CLIENT_SECRET=<your-client-secret>
```

Erişim kimlik bilgilerini kendi barındırdığınız kontrol panelinden oluşturun: **Projeler → Erişim Anahtarları** (`http://localhost:3000/projects`).

### `@intlayer/api` SDK

`@intlayer/api` SDK'sını programlı olarak kullanırken `backendURL` parametresini açıkça iletin:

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

## Sınırlamalar

- **Özel alan adı yeniden derleme demektir.** Tarayıcıya yönelik tüm `VITE_*` URL'leri derleme sırasında kontrol paneline dahil edilir ve yayınlanan imajlar (ve masaüstü uygulaması) `localhost` / Intlayer Cloud değerleriyle yapılandırılmıştır. Varsayılan olarak kontrol paneline `http://localhost:3000` ve API'ye `:3100` üzerinden erişilmelidir; ana bilgisayar portlarını yeniden eşlemek de aynı etkiyi yaratır. Bir alan adı verdiğinizde yükleyici, depodan yeniden derleme için her şeyi hazırlar (bkz. [Özel alan adı](#ozel-alan-adı)), ancak derlemenin kendisi birkaç dakika sürer. Masaüstü uygulamasını kendi kendine barındırılan bir arka uca yönlendirmek desteklenmez.
- **E-posta gönderimi çalışan bir gönderici gerektirir.** İlk çalıştırma kurulumunda e-posta doğrulaması zorunlu olduğundan `RESEND_API_KEY` veya bir [SMTP geçişi](#genel-e-posta-gondericisi-%28mailer%29) (`MAIL_SMTP_*`) yapılandırılmalıdır. İlk yönetici oturum açtıktan sonra kuruluşlar kontrol panelinden kendi SMTP veya Resend göndericilerini de yapılandırabilir. Deneme için hepsi-bir-arada imajı, e-postaları bunun yerine [yerleşik mail catcher](#genel-e-posta-gondericisi-%28mailer%29) ile yakalayabilir.
- **Masaüstü uygulaması yerleşik sunucuyu başlatmak için makinede Node.js gerektirir.**
- **Dokümantasyon asistanı yok.** intlayer.org'un yapay zeka dokümantasyon asistanı (`/api/ai/ask`, `/api/search/doc`), kendi kendine barındırma imajlarında bulunmayan yaklaşık 130 MB önceden hesaplanmış dokümantasyon embedding'lerine dayanır; bu iki rota kendi kendine barındırılan modda kaydedilmez. Kontrol panelinin kendi yapay zeka özellikleri (çeviri, denetim, otomatik tamamlama, sohbet) etkilenmez ve yalnızca `OPENAI_API_KEY` gerektirir.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer'ı self-host etmek için all-in-one Docker imajını mı yoksa Docker Compose'u mu kullanmalıyım?">

Deneme veya tek sunuculu küçük bir kurulum için all-in-one imajı `intlayer/cms-all`'u kullanın: dashboard, API, MongoDB, Redis ve MinIO tek volume'lu tek bir container'da çalışır. Production için Docker Compose kullanın. Her servis için bir container çalıştırır, backend'i ölçeklemenize ve herhangi bir veri deposunu managed bir hizmetle değiştirmenize olanak tanır.

</Question>

<Question title="Self-host edilen Intlayer ile MongoDB Atlas ve AWS S3 kullanabilir miyim?">

Evet. `MONGODB_URI` ile herhangi bir `mongodb://` veya `mongodb+srv://` cluster'ı, `S3_ENDPOINT` ve `S3_*` kimlik bilgileriyle de herhangi bir S3 uyumlu depolama çalışır. Docker Compose'da değiştirdiğiniz servisi ve `depends_on` kaydını kaldırın, sonra `backend` üzerinde değişkeni override edin. `REDIS_URL` ile Redis de harici olabilir.

</Question>

<Question title="Self-host edilen Intlayer dashboard'um özel domain'de neden çalışmıyor?">

Yayımlanan dashboard imajlarında `http://localhost:3000` ve `http://localhost:3100` derlenmiş olarak bulunur. Özel domain iki değişiklik gerektirir: env dosyasında `DOMAIN`, `STUDIO_URL` ve `BACKEND_URL`'i ayarlayın ve dashboard imajını eşleşen `VITE_*` build argümanlarıyla yeniden build edin. Installer, domain sorusunu yanıtladığınızda ikisini de hazırlar. Ardından TLS'li bir reverse proxy ekleyin.

</Question>

<Question title="Kayıt olurken neden Email delivery not configured hatası alıyorum?">

E-posta doğrulaması zorunludur ve instance'ınızda çalışan bir mailer yoktur. Env dosyasında `RESEND_API_KEY` veya port ve kimlik bilgileriyle `MAIL_SMTP_HOST`, ayrıca bir `MAIL_FROM` adresi ayarlayın. All-in-one imajını denemek için `MAIL_CATCHER=true` ayarlayın, `8025` portunu publish edin ve doğrulama linkini yerleşik Mailpit gelen kutusundan açın.

</Question>

</FAQ>

## Faydalı Bağlantılar

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Yapılandırma Referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [Studio SDK: `@intlayer/api`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md#programmatic-access-with-the-intlayerapi-sdk)
- [Masaüstü Uygulaması Sürümleri](https://github.com/aymericzip/intlayer/releases/latest)
- Docker Hub: [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all), [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend), [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend), GHCR yansıması: `ghcr.io/aymericzip/intlayer/`
- [`docker/selfhost/`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost): Dockerfile, `docker-compose.yml`, `.env.template`
