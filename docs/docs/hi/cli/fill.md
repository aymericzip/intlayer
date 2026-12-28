---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: AI से डिक्शनरी का अनुवाद"
description: "CLI से, लोकल या CI में, छूटे अनुवाद भरें, मौजूदा की जाँच करें और अपनी Intlayer डिक्शनरी का AI से अनुवाद करें।"
keywords:
  - भरें
  - ऑडिट
  - अनुवाद
  - शब्दकोश
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# शब्दकोश भरें / ऑडिट करें / अनुवाद करें

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` आपकी सामग्री घोषणा फ़ाइलों में गायब अनुवाद, संरचनात्मक असंगतियां और प्रकार असंगतताएं जांचता है, फिर वे अपडेट लिखता है जो आपके शब्दकोशों को सुसंगत और पूर्ण रखते हैं।

<iframe title="आपकी i18n JSON फ़ाइलें, AI द्वारा जाँची और भरी गईं" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## मुख्य बिंदु:

- बड़ी JSON फ़ाइलों को chunks में विभाजित करता है ताकि AI मॉडल के context window की सीमा के भीतर रहा जा सके।
- यदि आउटपुट format गलत है तो translation को retry करता है।
- बेहतर translation accuracy के लिए application और file-specific context को शामिल करता है।
- Compiler द्वारा extract किए गए content के लिए, strings के साथ source component भी भेजता है, ताकि हर string का translation यह जानते हुए हो कि वह कहाँ दिखती है (button, heading, placeholder…)।
- `complete` मोड में मौजूदा translations को कभी overwrite नहीं करता।
- Speed बढ़ाने के लिए queue system का उपयोग करके files, chunks, और locales को parallel में process करता है।

## उपनाम:

- `fill` का कोई alias नहीं है: `intlayer dictionary` (`dictionaries`, `dic`) में केवल `build`, `watch`, `pull` और `push` हैं।

## आउटपुट के उदाहरण:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## तर्क:

**फ़ाइल सूची विकल्प:**

- **`-f, --file [files...]`**: ऑडिट करने के लिए विशिष्ट सामग्री घोषणा फ़ाइलों की सूची। यदि प्रदान नहीं किया गया है, तो आपकी कॉन्फ़िगरेशन फ़ाइल सेटअप के आधार पर सभी खोजी गई `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` फ़ाइलों का ऑडिट किया जाएगा।

  > उदाहरण: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: कुंजियों के आधार पर शब्दकोशों को फ़िल्टर करें। यदि प्रदान नहीं किया गया है, तो सभी शब्दकोशों का ऑडिट किया जाएगा।

  > उदाहरण: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: कुंजियों के आधार पर शब्दकोशों को फ़िल्टर करें (alias --keys के लिए)।

  > उदाहरण: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: कुंजियों के आधार पर शब्दकोशों को बाहर करें। यदि प्रदान नहीं किया गया है, तो सभी शब्दकोशों का ऑडिट किया जाएगा।

  > उदाहरण: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: कुंजियों के आधार पर शब्दकोशों को बाहर फ़िल्टर करें (alias --excluded-keys के लिए)।

  > उदाहरण: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: फ़ाइल पथ के आधार पर शब्दकोशों को फ़िल्टर करें। पथ बेस डायरेक्टरी के सापेक्ष हूबहू मिलाए जाते हैं: glob पैटर्न expand नहीं होते।

  > उदाहरण: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**एंट्री आउटपुट विकल्प:**

- **`--source-locale [sourceLocale]`**: स्रोत लोकल जिसे अनुवादित किया जाना है। यदि निर्दिष्ट नहीं किया गया है, तो आपकी कॉन्फ़िगरेशन से डिफ़ॉल्ट लोकल का उपयोग किया जाएगा।

- **`--output-locales [outputLocales...]`**: लक्षित लोकल जिन्हें अनुवादित किया जाना है। यदि निर्दिष्ट नहीं किया गया है, तो आपकी कॉन्फ़िगरेशन से स्रोत लोकल को छोड़कर सभी लोकल का उपयोग किया जाएगा।

- **`--mode [mode]`**: अनुवाद मोड: `complete`, `review`। डिफ़ॉल्ट `complete` है। `complete` सभी गायब सामग्री को भर देगा, `review` गायब सामग्री को भरने के साथ-साथ मौजूदा कुंजियों की समीक्षा करेगा।

**Git विकल्प:**

- **`--git-diff`**: केवल उन शब्दकोशों पर चलाएं जिनमें बेस (डिफ़ॉल्ट `origin/main`) से वर्तमान शाखा (डिफ़ॉल्ट: `HEAD`) तक परिवर्तन शामिल हैं।
- **`--git-diff-base`**: git diff के लिए बेस संदर्भ निर्दिष्ट करें (डिफ़ॉल्ट `origin/main`)।
- **`--git-diff-current`**: git diff के लिए वर्तमान संदर्भ निर्दिष्ट करें (डिफ़ॉल्ट: `HEAD`)।
- **`--uncommitted`**: बिना कमिट किए गए परिवर्तनों को शामिल करें।
- **`--unpushed`**: बिना पुश किए गए परिवर्तनों को शामिल करें।
- **`--untracked`**: बिना ट्रैक किए गए फ़ाइलों को शामिल करें।

  > उदाहरण: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > उदाहरण: `npx intlayer fill --uncommitted --unpushed --untracked`

**AI विकल्प:**

- **`--model [model]`**: अनुवाद के लिए उपयोग किया जाने वाला AI मॉडल (डिफ़ॉल्ट: `claude-haiku-5-5`)। केवल आपकी अपनी API कुंजी, या `ollama` / `lmstudio` के साथ लागू होता है।
- **`--provider [provider]`**: अनुवाद के लिए उपयोग किया जाने वाला AI प्रदाता। डिफ़ॉल्ट आपके कॉन्फ़िगरेशन का `ai.provider` है, अन्यथा `anthropic`।
- **`--temperature [temperature]`**: AI मॉडल के लिए तापमान सेटिंग।
- **`--api-key [apiKey]`**: AI सेवा के लिए अपनी API कुंजी प्रदान करें।
- **`--custom-prompt [prompt]`**: अपने अनुवाद निर्देशों के लिए एक कस्टम प्रॉम्प्ट प्रदान करें।
- **`--application-context [applicationContext]`**: AI अनुवाद के लिए अतिरिक्त संदर्भ प्रदान करें।
- **`--data-serialization [dataSerialization]`**: Intlayer की AI सुविधाओं के लिए उपयोग किया जाने वाला डेटा सीरियलाइजेशन प्रारूप। विकल्प: `json` (मानक, विश्वसनीय), `toon` (कम टोकन, कम सुसंगत)।

  > उदाहरण: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

  **पर्यावरण चर विकल्प:**

- **`-e, --env`**: पर्यावरण निर्दिष्ट करें (जैसे, `development`, `production`)।
- **`--env-file [envFile]`**: चर लोड करने के लिए एक कस्टम पर्यावरण फ़ाइल प्रदान करें।

  > उदाहरण: `npx intlayer fill --env-file .env.production.local`

  > उदाहरण: `npx intlayer fill --env production`

**कॉन्फ़िगरेशन विकल्प:**

- **`--base-dir`**: प्रोजेक्ट के लिए बेस डायरेक्टरी निर्दिष्ट करें।

  > उदाहरण: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: कैश को अक्षम करें।

  > उदाहरण: `npx intlayer fill --no-cache`

- **`--ci`**: मोनोरेपो के हर Intlayer प्रोजेक्ट में कमांड चलाता है (प्रोजेक्ट डायरेक्टरी से चलाने पर केवल वर्तमान प्रोजेक्ट में)। प्रति-प्रोजेक्ट क्रेडेंशियल `INTLAYER_PROJECT_CREDENTIALS` के माध्यम से इंजेक्ट किए जा सकते हैं, जो प्रोजेक्ट पाथ को `{ "clientId", "clientSecret" }` से मैप करने वाला JSON ऑब्जेक्ट है।

  > उदाहरण: `npx intlayer fill --ci`

**तैयारी विकल्प:**

- **`--build`**: भरने से पहले डिक्शनरी build को ज़बरदस्ती चलाता है, `--build false` उसे छोड़ देता है। फ़्लैग के बिना build cache उपयोग होता है।

- **`--skip-metadata`**: शब्दकोशों के लिए गायब मेटाडेटा (विवरण, शीर्षक, टैग) भरने से बचें।

- **`--no-component-context`**: Compiler द्वारा extract की गई dictionaries का source component AI को न भेजें। Default रूप से, component code (30,000 characters तक truncate किया गया) context के रूप में translation request के साथ जोड़ा जाता है।

**लॉग विकल्प:**

- **`--verbose`**: डिबगिंग के लिए विस्तृत लॉगिंग सक्षम करें। (CLI का उपयोग करते समय डिफ़ॉल्ट रूप से true)

## Claude Code, Codex या OpenCode से translate करें

अगर आप किसी coding agent में पहले से signed in हैं, तो `intlayer fill` उसी से translate कर सकता है। API key की ज़रूरत नहीं है:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

इसे default बनाने के लिए, अपनी configuration में provider set करें:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Agent का CLI install करके sign in करें, फिर अपने project में `@intlayer/ai` install करें।
- Intlayer आपकी machine पर CLI चलाता है और उसके credentials कभी नहीं पढ़ता। Usage आपके अपने account और उसकी limits में गिना जाता है।
- `claude-code` default रूप से `haiku` model का उपयोग करता है, `codex` और `opencode` अपना model खुद चुनते हैं। इसे `--model` से बदलें।
- अगर आपके environment में `ANTHROPIC_API_KEY` set है, तो Claude Code आपकी subscription के बजाय उस key का उपयोग करता है।
- ये providers केवल CLI में काम करते हैं, Studio में नहीं। इन पर `--temperature` का कोई असर नहीं होता।

## उदाहरण:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

यह कमांड Claude Haiku 5.5 मॉडल का उपयोग करते हुए `src/home/` डायरेक्टरी में सभी कंटेंट घोषणा फ़ाइलों के लिए अंग्रेज़ी से फ्रेंच और स्पेनिश में सामग्री का अनुवाद करेगा।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या intlayer fill से translate करने के लिए Intlayer account चाहिए?">

नहीं। आपकी अपनी AI provider key (`--api-key` या configuration में `ai.apiKey`) और installed `@intlayer/ai` package के साथ, translation आपकी machine पर चलता है और आप अपने provider को भुगतान करते हैं। Ollama को किसी key की ज़रूरत नहीं होती। local key के बिना, command Intlayer backend से होकर जाती है, जिसके लिए Studio credentials चाहिए (`npx intlayer login`)।

</Question>

<Question title="intlayer fill किन AI providers को support करता है?">

Anthropic default है। आप `ai.provider` या `--provider` को OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI या Ollama वाले local model आदि पर भी set कर सकते हैं। [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) में हर मान्य value दी गई है। `ai.model` या `--model` से model चुनें।

</Question>

<Question title="सिर्फ़ pull request में बदला गया content कैसे translate करें?">

`fill` को `--git-diff` के साथ चलाएँ। यह run को उन dictionaries तक सीमित करता है जिनमें base reference और current reference के बीच बदलाव हैं, default रूप से `origin/main` और `HEAD`:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

CI में, base branch उपलब्ध रहे इसके लिए पर्याप्त git history fetch करें।

</Question>

</FAQ>
