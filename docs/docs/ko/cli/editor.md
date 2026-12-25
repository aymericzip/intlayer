---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor: 비주얼 에디터 명령어"
description: "CLI에서 Intlayer 비주얼 에디터를 시작하고 설정하여 실행 중인 애플리케이션에서 바로 콘텐츠를 편집합니다."
keywords:
  - 에디터
  - 비주얼 에디터
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# 에디터 명령어

`editor` 명령어는 `intlayer-editor` 명령어를 래핑합니다.

> 설치된 `intlayer-editor` 패키지를 실행합니다. 설치되어 있지 않으면 CLI가 자신과 같은 버전을 `bun x` 또는 `npx`로 실행합니다. ([Intlayer 비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md) 참고)

- [Intlayer 비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
