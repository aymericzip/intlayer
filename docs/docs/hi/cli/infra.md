---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: Intlayer Studio सेल्फ-होस्ट करें"
description: "Intlayer डेस्कटॉप ऐप इंस्टॉल करें या Docker से Intlayer Studio सेल्फ-होस्ट करें, ऑल-इन-वन कंटेनर या Docker Compose स्टैक के रूप में।"
keywords:
  - CLI
  - इन्फ्रास्ट्रक्चर
  - सेल्फ-होस्टिंग
  - डेस्कटॉप ऐप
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
    changes: "init infra कमांड जोड़ें"
author: aymericzip
---

# Intlayer CLI Init Infra कमांड

## विवरण

`init infra` आपकी मशीन पर Intlayer सेट करता है: डेस्कटॉप ऐप या सेल्फ-होस्टेड Studio। यह होस्ट किए गए इंस्टॉलर (macOS / Linux पर `https://intlayer.org/install.sh`, Windows पर `https://intlayer.org/install.ps1`) को डाउनलोड करके आपके टर्मिनल में चलाता है, इसलिए उसके प्रश्न और प्रगति आप तक बिना बदलाव के पहुंचते हैं।

कमांड पूछता है कि आप Intlayer को कैसे चलाना चाहते हैं, या आपको यह चरण छोड़ने देता है:

- **डेस्कटॉप ऐप**: आपके ओएस और सीपीयू के लिए नेटिव डैशबोर्ड डाउनलोड करता है, फिर उसे खोलता या इंस्टॉल करता है। यह Intlayer Cloud बैकएंड से संचार करता है।
- **ऑल-इन-वन Docker**: एक वॉल्यूम वाले एक कंटेनर में डैशबोर्ड + API + MongoDB + Redis + MinIO। जनरेट किए गए सीक्रेट्स को `./intlayer.env` में लिखता है और `intlayer/cms-all` पुल करता है।
- **Docker Compose**: स्केलेबल सेल्फ-होस्टिंग के लिए प्रति सेवा एक कंटेनर। `./intlayer/` में `docker-compose.yml` और `.env` लिखता है और इमेज पुल करता है।

CLI इंस्टॉलर के चरणों को फिर से लागू करने के बजाय होस्ट किया गया इंस्टॉलर चलाता है, इसलिए `npx intlayer init infra` और `curl -fsSL https://intlayer.org/install.sh | sh` एक ही सेटअप चलाते हैं।

## उपयोग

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

वही चरण `npx intlayer init --interactive` की चेकलिस्ट में **इन्फ्रास्ट्रक्चर (डेस्कटॉप ऐप / सेल्फ-होस्टिंग)** के तहत भी दिया गया है।

## विकल्प

- `-m, --mode <mode>` - वैकल्पिक, लेकिन टर्मिनल न होने पर आवश्यक। मेनू छोड़ता है: `desktop`, `docker` (ऑल-इन-वन) या `compose`। कोई अन्य मान इन मोड की सूची वाली त्रुटि के साथ बाहर निकलता है।

## उदाहरण

### इंटरैक्टिव रूप से मोड चुनें

```bash
npx intlayer init infra
```

### डेस्कटॉप ऐप इंस्टॉल करें

```bash
npx intlayer init infra --mode desktop
```

### ऑल-इन-वन कंटेनर के साथ सेल्फ-होस्ट करें

```bash
npx intlayer init infra --mode docker
```

### Docker Compose के साथ सेल्फ-होस्ट करें

```bash
npx intlayer init infra --mode compose
```

## आउटपुट उदाहरण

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

डोमेन देने पर (उदाहरण के लिए `example.org`), इंस्टॉलर डैशबोर्ड के लिए `https://studio.example.org` और API के लिए `https://back.example.org` सुझाता है और उन्हें पर्यावरण फ़ाइल में लिखता है। प्रकाशित डैशबोर्ड इमेज केवल `localhost` पर काम करती है, इसलिए इसके बाद आपको रिपॉजिटरी से बिल्ड करना होता है।

- [कस्टम डोमेन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md#custom-domain)

## इंस्टॉलर सेटिंग्स

CLI ये पर्यावरण चर इंस्टॉलर को आगे भेजता है। कमांड चलाने से पहले उन्हें सेट करें:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| चर                        | डिफ़ॉल्ट                    | लागू होता है | विवरण                                                         |
| ------------------------- | ------------------------- | ---------- | ------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(पूछा गया)_               | सभी        | `desktop`, `docker` या `compose`, सीधे चलाने पर (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop    | जहां ऐप इंस्टॉलर सहेजा जाता है                                     |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker     | पुल करने के लिए ऑल-इन-वन इमेज                                     |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker     | पर्यावरण फ़ाइल कहाँ लिखनी है                                      |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker     | कंटेनर का नाम                                                   |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker     | `/data` पर माउंट किया गया नामित वॉल्यूम                          |
| `INTLAYER_APP_PORT`       | `3000`                    | docker     | डैशबोर्ड के लिए होस्ट पोर्ट                                        |
| `INTLAYER_API_PORT`       | `3100`                    | docker     | API के लिए होस्ट पोर्ट                                           |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker     | MinIO कंसोल के लिए होस्ट पोर्ट                                    |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose    | जहाँ `docker-compose.yml` और `.env` लिखे जाते हैं                  |
| `INTLAYER_SELFHOST_REF`   | `main`                    | दोनों       | Git संदर्भ जहां से compose फ़ाइल और env टेम्पलेट प्राप्त किए जाते हैं      |

> पोर्ट चर केवल मैपिंग के **होस्ट** पक्ष को बदलते हैं। प्रकाशित इमेज में `http://localhost:3000` और `http://localhost:3100` डैशबोर्ड बंडल में संकलित हैं, इसलिए जब तक आप अपनी इमेज नहीं बनाते, डिफ़ॉल्ट मान रखें।

- [सेल्फ-होस्टिंग गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md#limitations)

## आवश्यकताएँ

- **डेस्कटॉप ऐप** को [Node.js](https://nodejs.org) की आवश्यकता होती है: ऐप डैशबोर्ड सर्वर को एम्बेड करता है और इसे मशीन के अपने `node` बाइनरी के साथ शुरू करता है।
- **Docker मोड** के लिए [Docker](https://docs.docker.com/get-docker/) आवश्यक है (Windows पर WSL 2 बैकएंड के साथ Docker Desktop)। Compose मोड के लिए `docker compose` प्लगइन की भी आवश्यकता होती है।

## टिप्पणियाँ

- फिर से चलाना सुरक्षित है और यही अपग्रेड का तरीका भी है: इंस्टॉलर मौजूदा पर्यावरण फ़ाइल को कभी अधिलेखित नहीं करता, नवीनतम इमेज पुल करता है और आपके सीक्रेट्स सुरक्षित रखता है।
- इंस्टॉलर एक अस्थायी निर्देशिका में डाउनलोड होता है और बाहर निकलने पर हटा दिया जाता है, परिणाम चाहे जो हो।
- कमांड इंस्टॉलर के निकास कोड के साथ समाप्त होता है। यदि डाउनलोड विफल हो, तो CLI इंस्टॉलर को सीधे चलाने के लिए `curl … | sh` (या `irm … | iex`) कमांड प्रिंट करता है।
- साइन-इन ईमेल भेजने के लिए Docker मोड को एक मेलर चाहिए। इंस्टॉलर इसके बारे में पूछता है। यदि आप प्रश्न छोड़ देते हैं, या टर्मिनल के बिना चलाते हैं (तब सभी प्रश्न छोड़ दिए जाते हैं), तो जनरेट की गई पर्यावरण फ़ाइल में Resend या SMTP कॉन्फ़िगर करें: [ग्लोबल मेलर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md#global-mailer) देखें।

## संबंधित

- [सेल्फ-होस्टिंग गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)
- [Intlayer प्रारंभ करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
