---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "AI असिस्टेंट के लिए Intlayer MCP सर्वर"
description: "Intlayer MCP सर्वर को Cursor, VS Code या Claude Desktop से जोड़ें, ताकि आपका AI असिस्टेंट डॉक्स पढ़े और Intlayer सेटअप में मदद करे।"
keywords:
  - MCP सर्वर
  - सर्वर प्रबंधन
  - अनुकूलन
  - Intlayer
  - दस्तावेज़ीकरण
  - सेटअप
  - विशेषताएँ
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Studio tools अब सिर्फ़ Intlayer Studio से कनेक्ट होने पर दिखते हैं। Platform admin tools जोड़े गए"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Session login, access key और configuration push tools जोड़े गए"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Analytics tools और रिमोट सर्वर पर access key authentication जोड़े गए"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "ChatGPT सेट अप जोड़ा। Claude Desktop सेट अप जोड़ा। Streamable HTTP ट्रांसपोर्ट और दूरस्थ सर्वर जोड़ा"
  - version: 5.5.10
    date: 2025-06-29
    changes: "इतिहास प्रारंभ करें"
author: aymericzip
---

# Intlayer MCP सर्वर

**Intlayer MCP (मॉडल संदर्भ प्रोटोकॉल) सर्वर** Intlayer इकोसिस्टम के लिए अनुकूलित AI-संचालित IDE सहायता प्रदान करता है।

## Intlayer CLI के माध्यम से सेटअप (अनुशंसित)

Intlayer आपके प्रोजेक्ट में MCP सर्वर को स्वचालित रूप से कॉन्फ़िगर करने के लिए एक CLI कमांड प्रदान करता है।

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

यह कमांड:

1. आपसे पूछेगा कि आप किस प्लेटफॉर्म का उपयोग कर रहे हैं (Cursor, VS Code, Claude Code, आदि)।
2. आपसे पूछेगा कि आप किस ट्रांसपोर्ट विधि का उपयोग करना चाहते हैं (लोकल सर्वर (stdio) या रिमोट सर्वर (Streamable HTTP))।
3. आपकी configuration फ़ाइल अपडेट करेगा (जैसे `.cursor/mcp.json`, `.vscode/mcp.json`, या Claude Code के लिए `.mcp.json`)।

## मैं इसे कहाँ उपयोग कर सकता हूँ?

- आधुनिक डेवलपर वातावरण जैसे **Cursor**, **VS Code**, और कोई भी IDE जो MCP प्रोटोकॉल का समर्थन करता हो।
- अपने पसंदीदा AI सहायक जैसे **Claude Desktop**, **Gemini**, **ChatGPT**, आदि पर।

## Intlayer MCP सर्वर का उपयोग क्यों करें?

Intlayer MCP सर्वर को अपने IDE में सक्षम करके, आप निम्नलिखित सुविधाएँ प्राप्त करते हैं:

- **संदर्भ-सचेत दस्तावेज़ीकरण**
  MCP सर्वर Intlayer के दस्तावेज़ को लोड करता है और प्रदर्शित करता है। यह आपके सेटअप, माइग्रेशन आदि को तेज़ करने में मदद करता है।
  यह सुनिश्चित करता है कि कोड सुझाव, कमांड विकल्प, और व्याख्याएँ हमेशा अद्यतित और प्रासंगिक हों।

- **स्मार्ट CLI एकीकरण**
  Intlayer CLI कमांड्स को सीधे अपने IDE इंटरफ़ेस से एक्सेस करें और चलाएं। MCP सर्वर का उपयोग करके, आप अपने AI सहायक को `intlayer dictionaries build` जैसे कमांड चलाने दे सकते हैं ताकि आपके शब्दकोश अपडेट हों, या `intlayer dictionaries fill` चलाकर अपनी गायब अनुवादों को भर सकें।

  > कमांड्स और विकल्पों की पूरी सूची देखने के लिए [Intlayer CLI दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) देखें।

- **Studio और Analytics एक्सेस**
  साइन इन के बाद आपका assistant आपका Intlayer Studio project सेट कर सकता है, उसकी dictionaries प्रबंधित कर सकता है और audience का विश्लेषण कर सकता है: प्रति locale और page traffic, content exposure, conversions और A/B tests।

## लोकल सर्वर (stdio) बनाम रिमोट सर्वर (Streamable HTTP)

MCP सर्वर का उपयोग दो तरीकों से किया जा सकता है:

- लोकल सर्वर (stdio)
- रिमोट सर्वर (Streamable HTTP)

### लोकल सर्वर (stdio) (सिफारिश की गई)

Intlayer एक NPM पैकेज प्रदान करता है जिसे आपकी मशीन पर लोकली इंस्टॉल किया जा सकता है। इसे आपके पसंदीदा IDE, जैसे VS Code, Cursor, और आपके लोकल असिस्टेंट एप्लिकेशन, जैसे ChatGPT, Claude Desktop, आदि में इंस्टॉल किया जा सकता है।

यह सर्वर MCP सर्वर का उपयोग करने का सिफारिश किया गया तरीका है। क्योंकि यह MCP सर्वर की सभी सुविधाओं को एकीकृत करता है, जिसमें CLI टूल्स भी शामिल हैं।

### रिमोट सर्वर (Streamable HTTP)

Intlayer इसे https://mcp.intlayer.org पर Streamable HTTP transport के साथ host करता है। यह सार्वजनिक, मुफ़्त है और किसी authentication की ज़रूरत नहीं।

इसमें CLI tools, AI autocompletion आदि नहीं हैं। Credentials के बिना केवल documentation tools काम करते हैं। Studio और analytics tools भी उपयोग करने के लिए access key भेजें, [Analytics टूल](#analytics-टूल) देखें।

> सर्वर होस्टिंग लागतों के कारण, रिमोट सर्वर की उपलब्धता की गारंटी नहीं दी जा सकती। हम एक साथ कनेक्शनों की संख्या सीमित करते हैं। सबसे विश्वसनीय अनुभव के लिए हम लोकल सर्वर (stdio) ट्रांसपोर्ट विधि का उपयोग करने की सलाह देते हैं।

## Setup via Intlayer VS Code extension

1. कमांड पैलेट खोलें (Ctrl+Shift+P या Cmd+Shift+P)।
2. `Intlayer: Setup MCP` टाइप करें।
3. वह प्लेटफॉर्म चुनें जिसका आप उपयोग करते हैं (जैसे `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, आदि)।
4. इंस्टॉल करने के लिए MCP चुनें (stdio, Streamable HTTP)।
5. Enter दबाएं।

## मैन्युअल सेटअप

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Cursor में सेटअप

Cursor में MCP सर्वर को कॉन्फ़िगर करने के लिए [आधिकारिक दस्तावेज़](https://docs.cursor.com/context/mcp) का पालन करें।

अपने प्रोजेक्ट रूट में निम्नलिखित `.cursor/mcp.json` कॉन्फ़िगरेशन फ़ाइल जोड़ें:

#### लोकल सर्वर (stdio) (सिफारिश की गई)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### रिमोट सर्वर (Streamable HTTP)

अपने MCP client को hosted service पर पॉइंट करें:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

`@latest` के साथ `npx` cache की गई कॉपी दोबारा उपयोग करने के बजाय हर बार शुरू होने पर नवीनतम प्रकाशित version लेता है।

  </Tab>
  <Tab label="VS Code" value="vscode">

### VS Code में सेटअप

VS Code में MCP सर्वर को कॉन्फ़िगर करने के लिए [आधिकारिक दस्तावेज़](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) का पालन करें।

VS Code के साथ Intlayer MCP सर्वर का उपयोग करने के लिए, आपको इसे अपने वर्कस्पेस या उपयोगकर्ता सेटिंग्स में कॉन्फ़िगर करना होगा।

#### लोकल सर्वर (stdio) (अनुशंसित)

अपने प्रोजेक्ट रूट में `.vscode/mcp.json` फ़ाइल बनाएं:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### रिमोट सर्वर (Streamable HTTP)

अपने MCP client को hosted service पर पॉइंट करें:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### ChatGPT में सेटअप

#### रिमोट सर्वर (Streamable HTTP)

ChatGPT में MCP सर्वर को कॉन्फ़िगर करने के लिए [आधिकारिक दस्तावेज़](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) का पालन करें।

1. Go to the [prompt dashboard](https://platform.openai.com/prompts)
2. Click on `+ Create`
3. Click on `Tools (Create or +)`
4. Select `MCP Server`
5. Click on `Add new`
6. Fill in the following fields:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Click on "Save"

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Claude Desktop में सेट अप करें

Claude Desktop में MCP सर्वर कॉन्फ़िगर करने के लिए [आधिकारिक दस्तावेज़](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) का पालन करें।

कॉन्फ़िग फ़ाइल का पथ:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### लोकल सर्वर (stdio) (अनुशंसित)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### रिमोट सर्वर (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Claude Code (CLI) में सेट अप करें

MCP server को Claude Code में कॉन्फ़िगर करने के लिए [official documentation](https://modelcontextprotocol.io/quickstart/user) का पालन करें।

#### स्थानीय सर्वर (stdio) (अनुशंसित)

Intlayer MCP सर्वर को Claude Code से stdio का उपयोग करके कनेक्ट करने के लिए:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### रिमोट सर्वर (Streamable HTTP)

Intlayer MCP सर्वर को Claude Code से Streamable HTTP का उपयोग करके कनेक्ट करने के लिए:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## CLI के माध्यम से MCP सर्वर का उपयोग करना

आप परीक्षण, डिबगिंग, या अन्य टूल्स के साथ एकीकरण के लिए कमांड लाइन से सीधे Intlayer MCP सर्वर भी चला सकते हैं।

```bash
# ग्लोबली इंस्टॉल करें
npm install -g @intlayer/mcp

# या सीधे npx के साथ उपयोग करें (अनुशंसित)
npx @intlayer/mcp
```

## अपने assistant से Intlayer Studio सेट करें

लोकल सर्वर पर आपका assistant आपकी ओर से साइन इन करके आपके एप्लिकेशन को Intlayer Studio से जोड़ सकता है। उदाहरण के लिए कहें:

> मुझे Intlayer Studio में साइन इन करो, इस एप्लिकेशन के लिए एक project बनाओ, उसे connect करो, फिर उसकी configuration और content push करो।

| टूल                                               | उपयोग                                                             |
| ------------------------------------------------ | ----------------------------------------------------------------- |
| `intlayer-login`                                 | ब्राउज़र से साइन इन करें। Session 2 घंटे चलता है और CLI के साथ साझा होता है |
| `intlayer-session-get`                           | साइन इन user और चुने गए organization, project और environment दिखाएँ  |
| `intlayer-organization-select`                   | किसी दूसरे organization में काम करें                                    |
| `intlayer-cms-project-create`, `-select`         | Project बनाएँ या चुनें                                                |
| `intlayer-cms-environment-create`, `-select`     | Environment बनाएँ या चुनें                                            |
| `intlayer-access-key-create`, `-list`, `-delete` | Project की access keys प्रबंधित करें                                  |
| `intlayer-config-push`                           | लोकल configuration प्रकाशित करें: locales, editor, feature flags     |
| `intlayer-push`                                  | लोकल content प्रकाशित करें                                           |
| `intlayer-logout`                                | अपनी मशीन से session हटाएँ                                          |

`intlayer-access-key-create` आपके एप्लिकेशन की environment फ़ाइल में `INTLAYER_CLIENT_ID` और `INTLAYER_CLIENT_SECRET` लिखता है, उस फ़ाइल को `.gitignore` में जोड़ता है और `intlayer.config` में credentials सक्षम करता है। Secret बातचीत में नहीं दिखाया जाता। डिफ़ॉल्ट रूप से key content, configuration और feature flags को पढ़ और लिख सकती है, पर हटा नहीं सकती।

इस तरह चुने गए organization, project और environment केवल session पर लागू होते हैं: आपका dashboard नहीं बदलता। CLI वही session साझा करता है, इसलिए `intlayer push` आखिरी चुना गया environment उपयोग करता है। Production पर लौटने के लिए `--env production` दें।

> Session के पास आपके account जैसे ही अधिकार होते हैं, projects और organizations हटाने को छोड़कर।

### कौन से टूल दिखते हैं

आपके assistant का context छोटा रखने के लिए सर्वर सिर्फ़ वही टूल दिखाता है जिन्हें वह इस्तेमाल कर सकता है:

- **Studio से कनेक्ट नहीं**: documentation, लोकल CLI टूल, और लोकल सर्वर पर `intlayer-login`।
- Session या access key से **कनेक्टेड**: साथ में content, projects, access keys, analytics, database, feature flags, `intlayer-push` और `intlayer-pull` भी।

साइन इन या साइन आउट करने के बाद सूची अपडेट होती है। अगर आपका client नए टूल नहीं दिखाता, तो MCP सर्वर को फिर से कनेक्ट करें।

रिमोट सर्वर पर `intlayer-login` उपलब्ध नहीं है। Session token को `Authorization: Bearer <session-token>` header के रूप में भेजें, या access key का उपयोग करें। तब `intlayer-access-key-create` secret बातचीत में लौटाता है।

## Platform admin टूल

ये टूल platform के admins के लिए हैं, जैसे किसी self-hosted instance पर। ये सिर्फ़ लोकल सर्वर पर दिखते हैं, जब कोई admin `intlayer-login` से साइन इन कर चुका हो। किसी admin की access key भी काम करती है, अगर उसके पास `user:admin` permission हो।

| टूल                                    | उपयोग                                                                             |
| ------------------------------------- | --------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Accounts की सूची दिखाएँ, सबसे नए sign-ups पहले                                        |
| `intlayer-admin-user-deletion-impact` | देखें कि account के साथ कौन से sessions, workspaces और projects हटेंगे                    |
| `intlayer-admin-user-sessions-revoke` | Account को हर ब्राउज़र और CLI से साइन आउट करें                                         |
| `intlayer-admin-user-delete`          | Account, उसके sessions और वे workspaces हमेशा के लिए हटाएँ जिन्हें कोई और इस्तेमाल नहीं करता |

Sessions बंद करने और account हटाने के लिए account का email और एक कारण ज़रूरी है। सर्वर इन्हें अनुरोध करने वाले admin के साथ दर्ज करता है। आपका अपना account, दूसरे admins और सक्रिय subscription वाले accounts इस तरीके से नहीं हटाए जा सकते।

## Analytics टूल

सर्वर आपके Intlayer Studio project द्वारा एकत्र किए गए analytics से ऐसे सवालों के जवाब देता है: "इस महीने कौन से locales बढ़े?", "फ़्रेंच visitors किन pages पर आते हैं?" या "पिछले हफ़्ते conversions क्यों गिरे?"

| टूल                                       | उपयोग                                                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | उपलब्ध dimensions और metrics, data retention, locales और A/B experiments की सूची                     |
| `intlayer-analytics-run-report`          | तारीख, locale, page… के अनुसार page views, visitors, landing pages, content exposure और conversions  |
| `intlayer-analytics-run-realtime-report` | पिछले 60 मिनट की गतिविधि                                                                            |
| `intlayer-analytics-list-annotations`    | किसी बदलाव को समझाने वाली दिनांकित घटनाएँ: content edits, repository commits, नए locales, experiments |
| `intlayer-analytics-page-flow`           | किसी page से navigation paths                                                                       |

Reports में केवल aggregated, anonymous डेटा होता है। सभी तारीखें UTC में हैं।

### Funnels

Funnel क्रमबद्ध चरणों में visits को ट्रैक करता है। हर चरण किसी page या `track()` लक्ष्य से पूरा होता है।

| टूल                        | उपयोग                                                          |
| ------------------------- | -------------------------------------------------------------- |
| `intlayer-funnel-list`    | सहेजे गए funnels और उनके चरणों की सूची                              |
| `intlayer-funnel-targets` | वे pages और `track()` लक्ष्य जिन्हें कोई चरण इस्तेमाल कर सकता है        |
| `intlayer-funnel-report`  | हर चरण का conversion, माध्यिका समय और exits, भाषा और देश के अनुसार |
| `intlayer-funnel-create`  | Funnel सहेजें, जो dashboard के **Analytics** page में दिखता है        |
| `intlayer-funnel-update`  | Funnel का नाम बदलें या उसके चरण बदलें                               |
| `intlayer-funnel-delete`  | सहेजा गया funnel हटाएँ                                           |

Funnel बनाने, बदलने और हटाने के लिए **ANALYTICS : WRITE** अधिकार चाहिए।

### Authentication

लोकल सर्वर पर `intlayer-login` से साइन इन करें। स्थायी access के लिए अपने project के dashboard (**Project settings > Access keys**) में access key बनाएँ और **ANALYTICS : READ** अधिकार सक्षम करें। केवल वही अधिकार रखें जिनकी आपके assistant को ज़रूरत है।

<Tabs>
  <Tab label="लोकल सर्वर (stdio)" value="local-server">

Credentials को सर्वर के environment variables के रूप में सेट करें:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="रिमोट सर्वर (Streamable HTTP)" value="remote-server">

Credentials को headers के रूप में भेजें:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> अपना client secret चैट में पेस्ट न करें: वह बातचीत के इतिहास में सेव हो जाएगा।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या MCP server इस्तेमाल करने के लिए Intlayer account चाहिए?">

बुनियादी चीज़ों के लिए नहीं। sign in किए बिना आप documentation search कर सकते हैं, और local server build और content test जैसे CLI tools भी चलाता है। Studio और analytics tools को `intlayer-login` या access key चाहिए। `intlayer-fill` से translate करने के लिए AI access चाहिए, या तो आपकी अपनी provider API key या Intlayer account।

</Question>

<Question title="क्या मेरा AI assistant Intlayer MCP server के ज़रिए मेरा app translate कर सकता है?">

हाँ, local server पर। `intlayer-fill` tool missing content translate करता है, और आप इसे dictionary key, file, output locale या git changes से सीमित कर सकते हैं। यह आपकी content files में लिखता है, इसलिए बाद में diff review करें। अभी क्या missing है यह देखने के लिए assistant से `intlayer-content-test` चलाने को कहें। [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) देखें।

</Question>

<Question title="Intlayer MCP server और Agent Skills में क्या अंतर है?">

MCP server एक चलता हुआ process है जो ऐसे tools expose करता है जिन्हें आपका assistant call कर सकता है: documentation lookup, CLI commands और Studio actions। [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md) instruction files हैं जो आपके project में copy की जाती हैं और बताती हैं कि आपके framework के लिए Intlayer code कैसे लिखें। दोनों साथ में अच्छे काम करते हैं।

</Question>

</FAQ>
