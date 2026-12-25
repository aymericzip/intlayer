---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Intlayer पैकेज अपग्रेड करें
description: अपने प्रोजेक्ट या मोनोरेपो के प्रत्येक Intlayer पैकेज को अपग्रेड करने, और उसकी configuration और content फ़ाइलों को migrate करने के लिए Intlayer CLI upgrade कमांड का उपयोग करना सीखें।
keywords:
  - CLI
  - Upgrade
  - अपग्रेड
  - Packages
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Deprecated Intlayer पैकेज हटाएँ। Content declaration फ़ाइलों को `$` syntax में convert करें। Configuration फ़ाइलों को v10 पर migrate करें. Content rules में बदले गए sync plugins हटाएँ. Installed Intlayer skills को refresh करें"
  - version: 9.8.1
    date: 2026-11-13
    changes: "lint / Prettier प्लगइन इंस्टॉल और रजिस्टर करता है, MCP सर्वर एंट्री अपडेट करता है"
  - version: 9.5.8
    date: 2026-09-23
    changes: "upgrade कमांड जोड़ें"
author: aymericzip
---

# Intlayer पैकेज अपग्रेड करें

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

`upgrade` command आपके प्रोजेक्ट के हर `package.json` में, monorepo workspaces सहित, declare किए गए Intlayer packages की सूची बनाता है और उन्हें नवीनतम प्रकाशित version पर अपग्रेड करता है: framework integrations, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` और बाकी सभी `@intlayer/*` packages। फिर यह आपकी configuration और content declaration फ़ाइलें migrate करता है, और उनके आसपास की टूलिंग को अपडेट करता है।

> **v9 से v10 पर अपग्रेड कर रहे हैं?** `npx intlayer@latest upgrade` चलाएँ। `@latest` के बिना इंस्टॉल किया हुआ v9 CLI चलता है, जो न configuration migrate करता है, न content फ़ाइलें। [v10 migration notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/releases/v10.md#एक-command-से-migrate-करें) देखें।

## तर्क:

- `--project-root [projectRoot]` - वैकल्पिक। प्रोजेक्ट रूट डायरेक्टरी। डिफ़ॉल्ट रूप से, कमांड वर्तमान कार्यशील डायरेक्टरी के ऊपर निकटतम `package.json` से शुरू होता है।
- `--dry-run` - वैकल्पिक। किसी भी फ़ाइल को बदले बिना packages और उनका target version, और migrate होने वाली configuration keys और content फ़ाइलों, और पुराने हो चुके Intlayer skills की सूची दिखाता है।
- `--tag <tag>` - वैकल्पिक। अपग्रेड करने के लिए npm dist-tag (उदाहरण के लिए `canary`)। डिफ़ॉल्ट `latest` है।
- `--no-eslint` - वैकल्पिक। Intlayer lint नियम न इंस्टॉल करता है, न रजिस्टर करता है।
- `--no-prettier` - वैकल्पिक। Intlayer Prettier प्लगइन न इंस्टॉल करता है, न रजिस्टर करता है।

## यह क्या करता है:

1. **Intlayer पैकेजों को सूचीबद्ध करता है** - `intlayer`, `@intlayer/*`, `*-intlayer` और `intlayer-*` निर्भरताओं और devDependencies के लिए प्रोजेक्ट की प्रत्येक `package.json` (`node_modules` और बिल्ड आउटपुट को छोड़कर) को स्कैन करता है।
2. **लक्षित संस्करण प्राप्त करता है** - npm रजिस्ट्री से प्रत्येक पैकेज के चयनित dist-tag (डिफ़ॉल्ट रूप से `latest`) का संस्करण पढ़ता है।
3. **रेंज को फिर से लिखता है** - इसके ऑपरेटर (`^`, `~` या कोई नहीं) और फ़ाइल इंडेंटेशन को बनाए रखते हुए प्रत्येक पुराने रेंज को सीधे फ़ाइल में अपडेट करता है। dist-tag (`latest`, `canary`) को caret रेंज से बदल दिया जाता है: किसी tag के लिए npm पहले से इंस्टॉल या cache किया गया कोई भी संस्करण रख लेता है, इसलिए आपके CI पर पुराने पैकेज बने रह सकते थे। जो पैकेज अब Intlayer का हिस्सा नहीं हैं, जैसे `@intlayer/dictionaries-entry`, `@intlayer/chokidar` या `intlayer-cli`, उन्हें `package.json` से हटा दिया जाता है: वे जो देते थे, वह `intlayer` पहले से देता है।
4. **एक बार इंस्टॉल करता है** - लॉक फ़ाइल के स्वामी पैकेज मैनेजर का उपयोग करके वर्कस्पेस रूट (लॉक फ़ाइल वाली निकटतम डायरेक्टरी) से एकल इंस्टॉलेशन चलाता है:

| लॉक फ़ाइल                       | कमांड           |
| ------------------------------ | -------------- |
| `bun.lock` / `bun.lockb`       | `bun install`  |
| `pnpm-lock.yaml`               | `pnpm install` |
| `yarn.lock`                    | `yarn install` |
| `package-lock.json` या कोई नहीं | `npm install`  |

यदि कोई लॉक फ़ाइल नहीं है, तो npm पर वापस जाने से पहले `package.json` के `packageManager` फ़ील्ड (उदाहरण के लिए `"bun@1.2.0"`) का उपयोग किया जाता है।

वे रेंज जो रजिस्ट्री की ओर इंगित नहीं करते हैं, जैसे `workspace:*`, `file:`, `link:`, `catalog:` या git URL, कभी भी संशोधित नहीं होते हैं।

5. **Configuration फ़ाइलें** - प्रोजेक्ट और हर workspace की `intlayer.config.*` या `.intlayerrc` फ़ाइल को मौजूदा keys पर migrate करता है, जैसा [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/configuration.md#कॉन्फ़िगरेशन-माइग्रेट-करें) करता है। जब सभी `syncJSON`, `loadJSON`, `syncPO` या `loadPO` plugins content rules में convert हो जाते हैं, तो `@intlayer/sync-json-plugin` या `@intlayer/sync-po-plugin` को `package.json` से हटा दिया जाता है और install दोबारा चलता है। अगर प्रोजेक्ट की कोई दूसरी फ़ाइल अब भी package का ज़िक्र करती है, तो वह बना रहता है।
6. **Content declarations** - प्रोजेक्ट की हर `.json`, `.jsonc`, `.json5`, `.yaml` और `.yml` फ़ाइल (`.content.*` declarations और content rules के sources, दोनों) के content nodes को v9 के `nodeType` रूप से [`$` syntax](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/releases/v10.md#content-nodes-dollar-syntax-का-उपयोग-करते-हैं) में convert करता है: `{ "nodeType": "translation", "translation": { … } }` बन जाता है `{ "$t": { … } }`। Comments और keys का क्रम बना रहता है। जिस फ़ाइल में यह संभव न हो, उसे उसके data से दोबारा लिखा जाता है और warning दी जाती है। `.content.ts` या `.content.js` फ़ाइल में `nodeType` के साथ हाथ से लिखे गए objects को उनकी फ़ाइल और line के साथ सूचीबद्ध किया जाता है, फिर से लिखा नहीं जाता: उन्हें matching function (`t()`, `enu()`…) से बदलें। जो फ़ाइलें पहले से `$` syntax में हैं, वे अपरिवर्तित रहती हैं।
7. **Lint और Prettier plugins** - जब प्रोजेक्ट ESLint / oxlint से lint या Prettier से format करता है, तो `eslint-plugin-intlayer` / `prettier-plugin-intlayer` न होने पर उन्हें इंस्टॉल करके register करता है: ESLint flat config में `...intlayer.configs.recommended`, `.oxlintrc.json` में rules, और Prettier config (JSON, YAML, JavaScript या TypeScript) में plugin। जिस config का आकार सुरक्षित रूप से संपादित नहीं हो सकता, उसके लिए paste करने लायक snippet दिखाता है।
8. **MCP server** - प्रोजेक्ट की stdio Intlayer MCP entries (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) को `@intlayer/mcp@<tag>` की ओर इंगित करता है, ताकि `npx` cached copy की जगह अपग्रेड किया गया server शुरू करे।
9. **Skills** - [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) से install किए गए Intlayer skills (`intlayer-usage`, `intlayer-react`…) को हर AI tool के folder (`.claude/skills`, `.cursor/skills`, `.agents/skills`…) में खोजता है, वर्कस्पेस सहित। जो फ़ाइलें वर्तमान version से अलग हैं, documentation references सहित, उन्हें फिर से लिखा जाता है, इसलिए उनमें किए गए आपके बदलाव replace हो जाते हैं। कोई नया skill नहीं जोड़ा जाता, और आपके बाकी skills अपरिवर्तित रहते हैं।

## उदाहरण:

### लागू किए बिना उपलब्ध अपग्रेड की सूची बनाएं:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### canary रिलीज़ में अपग्रेड करें:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## आउटपुट उदाहरण:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## नोट्स:

- प्रत्येक वर्कस्पेस को अपग्रेड करने के लिए अपने रिपॉजिटरी के रूट से कमांड चलाएं। केवल उस वर्कस्पेस को अपग्रेड करने के लिए किसी विशिष्ट वर्कस्पेस से इसे चलाएं।
- अगर आपका अपना कोड किसी deprecated पैकेज को सीधे import करता है, तो उस import को अपडेट करें: पैकेज आपकी source फ़ाइलों की जाँच किए बिना हटा दिया जाता है।
- जिन पैकेजों का संस्करण प्राप्त नहीं किया जा सकता (निजी या अप्रकाशित पैकेज) उन्हें सूचीबद्ध किया जाता है और अपरिवर्तित छोड़ दिया जाता है। यदि कोई भी संस्करण प्राप्त न हो सके (ऑफ़लाइन, proxy, अज्ञात dist-tag), तो command कोई भी फ़ाइल लिखने से पहले रुक जाता है।
- Skills उस CLI version से आते हैं जिसे आप चलाते हैं। नवीनतम skills पाने के लिए `npx intlayer@latest upgrade` का उपयोग करें।
- यदि इंस्टॉलेशन विफल हो जाता है, तो अपग्रेड की गई रेंज `package.json` में रखी जाती हैं। अपने पैकेज मैनेजर के इंस्टॉल कमांड को मैन्युअल रूप से चलाएं।
