---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: Intlayer Studio 셀프 호스팅"
description: "Intlayer 데스크톱 앱을 설치하거나 Docker(올인원 컨테이너 또는 Docker Compose 스택)로 Intlayer Studio를 셀프 호스팅합니다."
keywords:
  - CLI
  - 인프라
  - 셀프 호스팅
  - 데스크톱 앱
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
    changes: "init infra 명령어 추가"
author: aymericzip
---

# Intlayer CLI Init Infra 명령어

## 설명

`init infra`는 로컬 머신에 Intlayer(데스크톱 앱 또는 셀프 호스팅 Studio)를 설정합니다. 호스팅 설치 프로그램(macOS / Linux는 `https://intlayer.org/install.sh`, Windows는 `https://intlayer.org/install.ps1`)을 다운로드해 터미널에서 실행하므로 질문과 진행 상황이 그대로 표시됩니다.

명령어는 Intlayer 실행 방법을 묻고, 이 단계를 건너뛸 수도 있습니다:

- **데스크톱 앱**: 운영체제와 CPU에 맞는 네이티브 대시보드를 다운로드한 다음 열거나 설치합니다. Intlayer Cloud 백엔드와 통신합니다.
- **올인원 Docker**: 볼륨 하나를 사용하는 단일 컨테이너에서 대시보드 + API + MongoDB + Redis + MinIO를 실행합니다. 생성된 시크릿을 `./intlayer.env`에 기록하고 `intlayer/cms-all`을 가져옵니다.
- **Docker Compose**: 확장 가능한 셀프 호스팅을 위해 서비스당 컨테이너 하나를 사용합니다. `./intlayer/`에 `docker-compose.yml`과 `.env`를 작성하고 이미지를 가져옵니다.

CLI는 설치 단계를 다시 구현하지 않고 호스팅 설치 프로그램을 실행하므로 `npx intlayer init infra`와 `curl -fsSL https://intlayer.org/install.sh | sh`는 같은 설정을 수행합니다.

## 사용법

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

`npx intlayer init --interactive` 체크리스트의 **인프라 (데스크톱 앱 / 셀프 호스팅)** 항목에서도 동일한 단계가 제공됩니다.

## 옵션

- `-m, --mode <mode>` - 선택 사항이지만 터미널이 없으면 필수입니다. 메뉴를 건너뜁니다: `desktop`, `docker`(올인원) 또는 `compose`. 다른 값은 이 모드 목록을 보여 주는 오류와 함께 종료됩니다.

## 예시

### 대화형으로 모드 선택

```bash
npx intlayer init infra
```

### 데스크톱 앱 설치

```bash
npx intlayer init infra --mode desktop
```

### 올인원 컨테이너로 셀프 호스팅

```bash
npx intlayer init infra --mode docker
```

### Docker Compose로 셀프 호스팅

```bash
npx intlayer init infra --mode compose
```

## 출력 예시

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

도메인(예: `example.org`)을 입력하면 설치 프로그램은 대시보드에 `https://studio.example.org`, API에 `https://back.example.org`를 제안하고 환경 파일에 기록합니다. 게시된 대시보드 이미지는 `localhost`에서만 작동하므로 이후 저장소에서 빌드해야 합니다.

- [사용자 지정 도메인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md#custom-domain)

## 설치 프로그램 설정

CLI는 다음 환경 변수를 설치 프로그램에 전달합니다. 명령을 실행하기 전에 설정하세요:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| 변수                      | 기본값                    | 적용 대상 | 설명                                                                |
| ------------------------- | ------------------------- | --------- | ------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(질문됨)_                | 모두      | `desktop`, `docker`, `compose`. 직접 실행할 때 사용 (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop   | 앱 설치 프로그램이 저장되는 위치                                    |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker    | 가져올 올인원 이미지                                                |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker    | 환경 설정 파일을 작성할 위치                                        |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker    | 컨테이너 이름                                                       |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker    | `/data`에 마운트된 네임드 볼륨                                      |
| `INTLAYER_APP_PORT`       | `3000`                    | docker    | 대시보드 호스트 포트                                                |
| `INTLAYER_API_PORT`       | `3100`                    | docker    | API 호스트 포트                                                     |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker    | MinIO 콘솔 호스트 포트                                              |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose   | `docker-compose.yml` 및 `.env`가 작성되는 위치                      |
| `INTLAYER_SELFHOST_REF`   | `main`                    | 둘 다     | compose 파일 및 env 템플릿을 가져오는 Git ref                       |

> 포트 변수는 매핑의 **호스트** 측만 변경합니다. 게시된 이미지는 `http://localhost:3000`과 `http://localhost:3100`이 대시보드 번들에 컴파일되어 있으므로 자체 이미지를 빌드하지 않는 한 기본값을 유지하세요.

- [셀프 호스팅 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md#limitations)

## 요구 사항

- **데스크톱 앱**은 [Node.js](https://nodejs.org)가 필요합니다: 앱은 대시보드 서버를 내장하고 있으며 머신의 `node` 바이너리로 시작합니다.
- **Docker 모드**는 [Docker](https://docs.docker.com/get-docker/)가 필요합니다(Windows에서는 WSL 2 백엔드의 Docker Desktop). Compose 모드에는 `docker compose` 플러그인도 필요합니다.

## 참고 사항

- 다시 실행해도 안전하며 업그레이드 방법이기도 합니다. 설치 프로그램은 기존 환경 파일을 절대 덮어쓰지 않고, 최신 이미지를 가져오며 시크릿을 유지합니다.
- 설치 프로그램은 임시 디렉터리에 다운로드되며 결과에 관계없이 종료 시 삭제됩니다.
- 명령어는 설치 프로그램의 종료 코드로 종료됩니다. 다운로드에 실패하면 CLI는 설치 프로그램을 직접 실행할 수 있는 `curl … | sh`(또는 `irm … | iex`) 명령을 출력합니다.
- Docker 모드에서는 로그인 이메일을 보낼 메일러가 필요합니다. 설치 프로그램이 이를 묻습니다. 질문을 건너뛰었거나 터미널 없이 실행한 경우(모든 질문이 생략됨)에는 생성된 환경 파일에서 Resend 또는 SMTP를 구성하세요: [글로벌 메일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md#global-mailer) 참조.

## 관련 문서

- [셀프 호스팅 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)
- [Intlayer 초기화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
