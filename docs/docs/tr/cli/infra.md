---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: Intlayer Studio'i kendiniz barındırın"
description: "Intlayer masaüstü uygulamasını kurun veya Intlayer Studio'i Docker ile, hepsi bir arada konteyner ya da Docker Compose olarak kendiniz barındırın."
keywords:
  - CLI
  - Altyapı
  - Kendi sunucunda barındırma
  - Masaüstü uygulaması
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
    changes: "init infra komutunu ekle"
author: aymericzip
---

# Intlayer CLI Init Infra Komutu

## Açıklama

`init infra`, makinenize Intlayer'ı kurar: masaüstü uygulaması veya kendi sunucunuzda barındırılan bir Studio. Barındırılan yükleyiciyi indirir (macOS / Linux'ta `https://intlayer.org/install.sh`, Windows'ta `https://intlayer.org/install.ps1`) ve terminalinizde çalıştırır; soruları ve ilerleme çıktısı size değişmeden ulaşır.

Komut, Intlayer'ı nasıl çalıştırmak istediğinizi sorar veya adımı atlamanıza izin verir:

- **Masaüstü uygulaması**: İşletim sisteminiz ve işlemciniz için yerel gösterge panelini indirir, ardından açar veya yükler. Intlayer Cloud arka ucuyla iletişim kurar.
- **Hepsi bir arada Docker**: Tek birimli tek bir kapsayıcıda gösterge paneli + API + MongoDB + Redis + MinIO. Oluşturulan gizli anahtarları `./intlayer.env` dosyasına yazar ve `intlayer/cms-all` imajını çeker.
- **Docker Compose**: Ölçeklenebilir kendi sunucunuzda barındırma için hizmet başına bir kapsayıcı. `./intlayer/` dizinine `docker-compose.yml` ve `.env` yazar ve imajları çeker.

CLI, yükleyicinin adımlarını yeniden uygulamak yerine onu çalıştırır; bu nedenle `npx intlayer init infra` ve `curl -fsSL https://intlayer.org/install.sh | sh` aynı kurulumu yapar.

## Kullanım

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

Aynı adım, `npx intlayer init --interactive` kontrol listesinde **Altyapı (masaüstü uygulaması / kendi sunucunda barındırma)** altında da sunulur.

## Seçenekler

- `-m, --mode <mode>` - İsteğe bağlı, ancak terminal yoksa zorunlu. Menüyü atlar: `desktop`, `docker` (hepsi bir arada) veya `compose`. Diğer değerler bu modları listeleyen bir hatayla sonlanır.

## Örnekler

### Modu etkileşimli olarak seçin

```bash
npx intlayer init infra
```

### Masaüstü uygulamasını yükleyin

```bash
npx intlayer init infra --mode desktop
```

### Hepsi bir arada kapsayıcı ile kendi sunucunuzda barındırın

```bash
npx intlayer init infra --mode docker
```

### Docker Compose ile kendi sunucunuzda barındırın

```bash
npx intlayer init infra --mode compose
```

## Örnek çıktı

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

Bir alan adı verildiğinde (örneğin `example.org`), yükleyici gösterge paneli için `https://studio.example.org`, API için `https://back.example.org` adresini önerir ve bunları ortam dosyasına yazar. Yayınlanan gösterge paneli imajı yalnızca `localhost` üzerinde çalıştığından, ardından depodan derlemenizi ister.

- [Özel alan adı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md#custom-domain)

## Yükleyici ayarları

CLI bu ortam değişkenlerini yükleyiciye iletir. Komutu çalıştırmadan önce tanımlayın:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Değişken                  | Varsayılan                | Uygulandığı Yer | Açıklama                                                                  |
| ------------------------- | ------------------------- | --------------- | ------------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(sorulur)_               | hepsi           | `desktop`, `docker` veya `compose`, doğrudan çalıştırmada (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop         | Uygulama yükleyicisinin kaydedildiği yer                                  |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker          | Çekilecek hepsi bir arada imaj                                            |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker          | Ortam dosyasının yazılacağı yer                                           |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker          | Kapsayıcı adı                                                             |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker          | `/data` konumuna bağlanan adlandırılmış birim                             |
| `INTLAYER_APP_PORT`       | `3000`                    | docker          | Gösterge paneli için ana bilgisayar bağlantı noktası                      |
| `INTLAYER_API_PORT`       | `3100`                    | docker          | API için ana bilgisayar bağlantı noktası                                  |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker          | MinIO konsolu için ana bilgisayar bağlantı noktası                        |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose         | `docker-compose.yml` ve `.env` dosyalarının yazıldığı yer                 |
| `INTLAYER_SELFHOST_REF`   | `main`                    | ikisi de        | Compose dosyası ve ortam şablonunun getirildiği Git referansı             |

> Bağlantı noktası değişkenleri eşlemenin yalnızca **ana bilgisayar (host)** tarafını değiştirir. Yayınlanan imajlarda `http://localhost:3000` ve `http://localhost:3100` gösterge paneli paketine derlenmiştir; kendi imajlarınızı oluşturmadığınız sürece varsayılan değerleri koruyun.

- [kendi sunucunuzda barındırma kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md#limitations)

## Gereksinimler

- **Masaüstü uygulaması** [Node.js](https://nodejs.org) gerektirir: Uygulama gösterge paneli sunucusunu barındırır ve makinenin kendi `node` ikili dosyasıyla başlatır.
- **Docker modları** [Docker](https://docs.docker.com/get-docker/) (Windows'ta WSL 2 arka uçlu Docker Desktop) gerektirir. Compose modu ayrıca `docker compose` eklentisine ihtiyaç duyar.

## Notlar

- Yeniden çalıştırmak güvenlidir ve yükseltme yolu olarak da çalışır: yükleyici mevcut bir ortam dosyasının üzerine asla yazmaz, en son imajları çeker ve gizli anahtarlarınızı korur.
- Yükleyici geçici bir dizine indirilir ve sonuç ne olursa olsun çıktığında silinir.
- Komut, yükleyicinin çıkış koduyla sonlanır. İndirme başarısız olursa CLI, yükleyiciyi doğrudan çalıştırmanız için `curl … | sh` (veya `irm … | iex`) komutunu yazdırır.
- Docker modlarının oturum açma e-postaları gönderebilmesi için bir posta ileticisi gerekir. Yükleyici bunu sorar. Soruyu atlarsanız veya terminal olmadan çalıştırırsanız (tüm sorular atlanır), oluşturulan ortam dosyasında Resend veya SMTP yapılandırın: bkz. [Global Posta Sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md#global-mailer).

## İlgili Bağlantılar

- [Kendi sunucunuzda barındırma kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)
- [Intlayer'ı Başlat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
