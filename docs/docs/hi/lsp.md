---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "आपके IDE के लिए Intlayer लैंग्वेज सर्वर (LSP)"
description: जानें कि Intlayer लैंग्वेज सर्वर आपके IDE और AI एजेंट में परिभाषा पर जाना, संदर्भ खोजना, होवर पूर्वावलोकन, कुंजी ऑटोकम्प्लीशन और डायग्नोस्टिक्स कैसे लाता है।
keywords:
  - LSP
  - लैंग्वेज सर्वर
  - Go to Definition
  - ऑटोकम्प्लीशन
  - डायग्नोस्टिक्स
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
    changes: "Zed सेटअप ठीक किया गया, वैल्यू प्रीव्यू और Vue, Svelte व Astro सपोर्ट जोड़ा गया"
  - version: 9.1.3
    date: 2026-08-10
    changes: "संदर्भ खोज, होवर, ऑटोकम्प्लीशन और डायग्नोस्टिक्स जोड़े गए"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Intlayer LSP सर्वर

**Intlayer लैंग्वेज सर्वर** `useIntlayer("home")` जैसे कॉल को उस `.content.ts` फ़ाइल से जोड़ता है जो उसे घोषित करती है, दोनों दिशाओं में। यह [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/) को लागू करता है, इसलिए आपका IDE और आपका AI एजेंट इसका उपयोग कर सकते हैं।

## विशेषताएँ

| विशेषता             | शॉर्टकट              | यह क्या करता है                                                              |
| ------------------ | ------------------- | -------------------------------------------------------------------------- |
| **परिभाषा पर जाएँ** | `F12` / `Cmd+क्लिक`  | किसी डिक्शनरी कुंजी या फ़ील्ड के उपयोग से कंटेंट फ़ाइल में उसकी घोषणा पर पहुँचें            |
| **सभी संदर्भ खोजें**   | `Shift+F12`         | किसी कंटेंट फ़ाइल से, उस कुंजी या फ़ील्ड का उपयोग करने वाले हर कॉल स्थान की सूची दें      |
| **होवर**           | कर्सर ले जाएँ          | फ़ाइल छोड़े बिना किसी डिक्शनरी के फ़ील्ड, या किसी फ़ील्ड का अनूदित मान देखें            |
| **ऑटोकम्प्लीशन**     | `"` `'` `` ` `` `.` | गेटर के भीतर घोषित डिक्शनरी कुंजियाँ, और `.` के बाद या डीस्ट्रक्चरिंग में कंटेंट फ़ील्ड सुझाएँ |
| **डायग्नोस्टिक्स**    | स्वतः                | चेतावनी दें जब कोई कुंजी किसी भी कंटेंट फ़ाइल में घोषित न हो                          |
| **वैल्यू प्रीव्यू**      | स्वतः                | हर field की डिफ़ॉल्ट locale वाली वैल्यू लाइन के अंत में दिखाता है                    |
| **अनुपयोगी कंटेंट**    | स्वतः                | जिन dictionaries और fields को कोई कंपोनेंट नहीं पढ़ता, उन्हें धुंधला दिखाता है        |

- **मर्ज की गई डिक्शनरियाँ**: कई कंटेंट फ़ाइलों में बँटी कुंजी हर फ़ाइल के लिए एक परिणाम लौटाती है।
- **मोनोरेपो-अनुकूल**: सर्वर हर फ़ाइल के _निकटतम_ `intlayer.config.*` को हल करता है, जिससे एक ही वर्कस्पेस के कई प्रोजेक्ट्स को अपनी-अपनी डिक्शनरियाँ मिलती हैं।
- **दोनों दिशाओं में**: कंटेंट फ़ाइल में, Go-to-Definition उन कंपोनेंट्स की सूची दिखाता है जो उस key या field का उपयोग करते हैं।
- **Vue, Svelte और Astro**: single-file components का विश्लेषण उनके script ब्लॉक्स के ज़रिए होता है।

### समर्थित कॉल

कुंजी या तो स्थिति-आधारित स्ट्रिंग आर्ग्युमेंट से पढ़ी जाती है, या विकल्प ऑब्जेक्ट (`{ namespace }`, `{ id }`) से।

| लाइब्रेरी                     | कॉल                                                      |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

समर्थित पैकेज: हर `*-intlayer` पैकेज (`next-intlayer`, `react-intlayer`, `vue-intlayer`, `svelte-intlayer`, `solid-intlayer`, `preact-intlayer`, `angular-intlayer`, `lit-intlayer`, `express-intlayer`, `hono-intlayer`, `fastify-intlayer`, `intlayer`) और वे compat अडैप्टर पैकेज जो आपका मौजूदा i18n सिंटैक्स बनाए रखते हैं।

> सर्वर बिल्ड आउटपुट से डिक्शनरियाँ पढ़ता है: `npx intlayer build` चलाएँ या अपना डेव सर्वर चालू रखें।

## इंस्टॉलेशन

सर्वर `@intlayer/lsp` में `intlayer-lsp` बाइनरी के रूप में वितरित होता है:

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

यदि आपके एडिटर को `PATH` में `intlayer-lsp` चाहिए, जैसा Claude Code प्लगइन और नीचे बाइनरी को सीधे कॉल करने वाले कॉन्फ़िगरेशन के साथ है, तो इसे ग्लोबली इंस्टॉल करें (`npm install -g @intlayer/lsp`)।

## सेटअप

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

[Intlayer VS Code एक्सटेंशन](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) इंस्टॉल करें। लैंग्वेज सर्वर v8.12.0 से इसमें शामिल है और स्वतः शुरू होता है, **किसी कॉन्फ़िगरेशन की ज़रूरत नहीं**।

एक्सटेंशन की अन्य सुविधाएँ:

- [VS Code एक्सटेंशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) और [Windsurf](https://windsurf.com/) VS Code के फ़ोर्क हैं: [Intlayer VS Code एक्सटेंशन](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) एक बार इंस्टॉल करें और सर्वर स्वतः सक्रिय हो जाता है, **किसी कॉन्फ़िगरेशन की ज़रूरत नहीं**।

  </Tab>
  <Tab label="Claude Code" value="claude-code">

Intlayer रिपॉज़िटरी में होस्ट किया गया **Claude Code प्लगइन** `grep` पर लौटने के बजाय आपकी डिक्शनरी कुंजियों को सिंबल के रूप में रिज़ॉल्व करता है।

बाइनरी को अपने `PATH` में रखें, फिर marketplace रजिस्टर करें और प्लगइन इंस्टॉल करें:

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install` प्लगइन को सक्षम भी कर देता है। **Claude Code पुनः आरंभ करें**: लैंग्वेज सर्वर स्टार्टअप पर लोड होते हैं, इसलिए तब तक प्लगइन का कोई असर नहीं होता।

इसके बाद Claude Code `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`, `.astro` और `.svelte` फ़ाइलों पर सर्वर शुरू करता है, और आपके कोड में नेविगेट करते समय `goToDefinition`, `findReferences` और `hover` का उपयोग करता है।

यदि परिभाषा पर जाना अब भी काम नहीं करता, तो संभव है कि आपका Claude Code संस्करण LSP टूल को किसी फ़्लैग के पीछे रखता हो:

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed केवल वही लैंग्वेज सर्वर शुरू करता है जिन्हें Zed खुद या कोई एक्सटेंशन रजिस्टर करता है, इसलिए `@intlayer/lsp` के लिए **Intlayer** एक्सटेंशन ज़रूरी है। सेटिंग्स में केवल `lsp.intlayer-lsp.binary` एंट्री (जैसे `npx --yes @intlayer/lsp`) अपने आप कुछ भी शुरू नहीं करती।

Zed के Extensions पेज से **Intlayer** इंस्टॉल करें। जब तक यह वहाँ प्रकाशित नहीं होता, [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) को `zed: install dev extension` से इंस्टॉल करें। dev इंस्टॉल एक्सटेंशन को कंपाइल करता है, इसलिए इसके लिए [rustup](https://rustup.rs) से इंस्टॉल किया गया Rust और `wasm32-wasip2` टारगेट चाहिए (`rustup target add wasm32-wasip2`)।

एक्सटेंशन `@intlayer/lsp` को npm से इंस्टॉल करता है, उसे अप-टू-डेट रखता है और Zed की अपनी Node.js बाइनरी से, Zed के दूसरे लैंग्वेज सर्वरों के साथ शुरू करता है: किसी सेटिंग की ज़रूरत नहीं। कोड में ही field की वैल्यू देखने के लिए inlay hints चालू करें:

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` और `show_parameter_hints` सभी लैंग्वेज सर्वरों पर लागू होते हैं। इन्हें `false` करने से TypeScript के type और parameter hints छिप जाते हैं और Intlayer की वैल्यू दिखती रहती हैं।

एक्सटेंशन Intlayer [MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) भी रजिस्टर करता है, ताकि Zed का agent Intlayer डॉक्स पढ़ सके और CLI चला सके। इसे Agent Panel की सेटिंग्स में चालू करें।

सर्वर का कोई दूसरा build चलाने के लिए, जैसे लोकल checkout, `lsp.intlayer-lsp.binary` सेट करें। तब एक्सटेंशन npm पैकेज की जगह वह कमांड शुरू करता है; `arguments` का डिफ़ॉल्ट मान `["--stdio"]` है:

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

[nvim-lspconfig](https://github.com/neovim/nvim-lspconfig) का उपयोग करते हुए, एक कस्टम सर्वर कॉन्फ़िगरेशन रजिस्टर करें:

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- सर्वर को npx से चलाएँ ताकि ग्लोबल इंस्टॉल की ज़रूरत न पड़े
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

Neovim पुनः आरंभ करने के बाद, किसी डिक्शनरी कुंजी पर `gd` परिभाषा पर जाएँ चलाता है और `gr` संदर्भ खोजें चलाता है।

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
  <Tab label="अन्य एडिटर" value="other">

LSP सक्षम कोई भी एडिटर `@intlayer/lsp` चला सकता है। उसे यह बताएँ:

- **एक्ज़ीक्यूटेबल**: `npx @intlayer/lsp`, या `intlayer-lsp` बाइनरी
- **ट्रांसपोर्ट**: stdio (मानक)
- **क्षमताएँ**: `definitionProvider`, `referencesProvider`, `hoverProvider`, `completionProvider` (ट्रिगर वर्ण `"` `'` `` ` `` `.`), पुश डायग्नोस्टिक्स, `textDocumentSync: Incremental`
- **रूट पैटर्न**: `intlayer.config.ts`, `intlayer.config.js`, `package.json`

सटीक कॉन्फ़िगरेशन प्रारूप के लिए अपने एडिटर का LSP दस्तावेज़ देखें।

  </Tab>
</Tabs>

## टर्मिनल AI एजेंट्स पर टिप्पणी

**Claude Code** एक वास्तविक LSP क्लाइंट की तरह काम करता है, ऊपर का टैब देखें।

**OpenAI Codex** और अधिकांश अन्य टर्मिनल टूल LSP क्लाइंट नहीं हैं: वे फ़ाइलें सीधे पढ़ते और लिखते हैं। सर्वर को अकेले चलाने से उन्हें मदद नहीं मिलती; लाभ तब मिलता है जब वह किसी सहयोगी एडिटर में सक्रिय हो जिसका इंडेक्स एजेंट क्वेरी कर सके (Cursor Composer, Windsurf Cascade, Copilot Chat)।

## यह कैसे काम करता है

सर्वर संकलित डिक्शनरियाँ ढूँढने के लिए हर फ़ाइल के निकटतम `intlayer.config.*` को लोड करता है। कॉन्फ़िगरेशन, डिक्शनरियाँ और स्रोत-फ़ाइल सूची छोटे TTL के साथ कैश होती हैं, और किसी निगरानी-अधीन फ़ाइल (कंटेंट, कॉन्फ़िगरेशन या बिल्ट डिक्शनरी) के बदलने पर अमान्य कर दी जाती हैं।

अनुरोध पर, सर्वर दस्तावेज़ को ([oxc](https://oxc.rs/) के ज़रिए) पार्स करता है और कर्सर की स्थिति जाँचता है:

1. **किसी कुंजी स्ट्रिंग पर** (`useIntlayer("home")`) → उस कुंजी को घोषित करने वाली हर कंटेंट फ़ाइल लौटाता है, उसकी `key:` पंक्ति पर स्थित।
2. **किसी फ़ील्ड उपयोग पर** (`content.title`, कोई डीस्ट्रक्चर की गई प्रॉपर्टी, `t('path.to.field')`, `<Trans>`, …) → वेरिएबल को उसकी डिक्शनरी तक पीछे हल करता है और कंटेंट फ़ाइलों में संगत फ़ील्ड लौटाता है।
3. **किसी कंटेंट फ़ाइल से** → उलटी खोज चलाता है, और उस कुंजी या फ़ील्ड के कॉल स्थानों के लिए प्रोजेक्ट स्रोतों को स्कैन करता है।

## समस्या-निवारण

| लक्षण                                  | संभावित कारण                  | समाधान                                                           |
| ------------------------------------- | ---------------------------- | ---------------------------------------------------------------- |
| कुछ भी नहीं होता                        | सर्वर नहीं चल रहा              | जाँचें कि `@intlayer/lsp` इंस्टॉल है और आपका एडिटर उसे शुरू करता है        |
| एडिटर में काम करता है, Claude Code में नहीं | सत्र के बीच प्लगइन इंस्टॉल किया   | Claude Code पुनः आरंभ करें, लैंग्वेज सर्वर स्टार्टअप पर लोड होते हैं           |
| किसी कुंजी की परिभाषा नहीं मिलती         | डिक्शनरियाँ बिल्ड नहीं हुईं        | `npx intlayer build` चलाएँ, या अपना डेव सर्वर शुरू करें                 |
| हर कुंजी अघोषित बताई जाती है             | कॉन्फ़िगरेशन हल नहीं हुआ          | सत्यापित करें कि प्रोजेक्ट रूट में `intlayer.config.ts` (या `.js`) मौजूद है |
| मोनोरेपो में ग़लत प्रोजेक्ट उपयोग हुआ         | प्रति-पैकेज कॉन्फ़िगरेशन नहीं है     | अपना कंटेंट घोषित करने वाले हर पैकेज में `intlayer.config.*` जोड़ें          |
| शुरू होते ही सर्वर क्रैश हो जाता है          | Node.js संस्करण बहुत पुराना      | Node.js ^20.19 या ≥ 22.12 आवश्यक है                                |
| Zed में वैल्यू प्रीव्यू नहीं दिखता             | Inlay hints डिफ़ॉल्ट रूप से बंद हैं | `inlay_hints.enabled` को `true` पर सेट करें                         |

VS Code में सर्वर **View → Output → "Intlayer LSP"** में लॉग लिखता है, यह पुष्टि करने में उपयोगी कि कौन-सा कॉन्फ़िगरेशन हल हुआ और कितनी डिक्शनरियाँ मिलीं।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या Intlayer language server TypeScript language server की जगह लेता है?">

नहीं। दोनों एक ही files पर साथ-साथ चलते हैं। TypeScript types, errors और imports संभालता रहता है, जबकि `intlayer-lsp` वह जोड़ता है जो आपकी dictionaries पर निर्भर है: किसी key से उसकी `.content` file पर जाना, किसी field को पढ़ने वाले components ढूँढना, translations preview करना और undeclared keys को flag करना।

</Question>

<Question title="क्या `react-i18next` या `next-intl` calls के साथ Intlayer LSP इस्तेमाल कर सकते हैं?">

हाँ, यह `useTranslation`, `useTranslations` और `getTranslations` जैसे calls को पहचानता है। यह उन्हें Intlayer dictionaries के ख़िलाफ़ resolve करता है, इसलिए आपके project को Intlayer configuration और built content चाहिए, आमतौर पर किसी [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-i18next.md) के ज़रिए। यह अकेले किसी standalone i18next या next-intl setup को index नहीं करता।

</Question>

<Question title="Intlayer LSP और MCP server में क्या अंतर है?">

LSP code navigation serve करता है: cursor पर definitions, references, hover, completion और diagnostics। [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) AI assistant को call करने के लिए tools देता है, जैसे Intlayer docs पढ़ना या build और fill चलाना। आप दोनों install कर सकते हैं, क्योंकि ये अलग-अलग ज़रूरतें पूरी करते हैं।

</Question>

</FAQ>
