---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "IDE'niz için Intlayer dil sunucusu (LSP)"
description: Intlayer dil sunucusunun IDE’nize ve yapay zekâ ajanınıza tanıma gitme, referans arama, imleçle önizleme, anahtar otomatik tamamlama ve tanılama özelliklerini nasıl kazandırdığını öğrenin.
keywords:
  - LSP
  - Dil Sunucusu
  - Go to Definition
  - Otomatik tamamlama
  - Tanılama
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
    changes: "Zed kurulumu düzeltildi, değer önizlemesi ve Vue, Svelte ve Astro desteği eklendi"
  - version: 9.1.3
    date: 2026-08-10
    changes: "Referans arama, imleçle önizleme, otomatik tamamlama ve tanılama eklendi"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Intlayer LSP Sunucusu

**Intlayer dil sunucusu**, `useIntlayer("home")` gibi bir çağrıyı, onu bildiren `.content.ts` dosyasına iki yönlü olarak bağlar. [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/) protokolünü uygular; böylece IDE’niz ve yapay zekâ ajanınız onu kullanabilir.

## Özellikler

| Özellik                  | Kısayol                | Ne yapar                                                                                                        |
| ------------------------ | ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Tanıma git**           | `F12` / `Cmd+Tık`      | Bir sözlük anahtarından veya alan kullanımından içerik dosyasındaki bildirimine atlar                           |
| **Tüm referansları bul** | `Shift+F12`            | Bir içerik dosyasından, o anahtarı veya alanı kullanan tüm çağrı noktalarını listeler                           |
| **İmleçle önizleme**     | imleci üzerine getirin | Bir sözlüğün alanlarını veya bir alanın çevrilmiş değerini dosyadan çıkmadan gösterir                           |
| **Otomatik tamamlama**   | `"` `'` `` ` `` `.`    | Bir getter içinde bildirilmiş sözlük anahtarlarını, `.` sonrasında veya yapı bozumunda içerik alanlarını önerir |
| **Tanılama**             | otomatik               | Bir anahtar hiçbir içerik dosyasında bildirilmemişse uyarır                                                     |
| **Değer önizlemesi**     | otomatik               | Her alanın varsayılan locale’deki değerini satır sonunda gösterir                                               |
| **Kullanılmayan içerik** | otomatik               | Hiçbir bileşenin okumadığı sözlükleri ve alanları soluk gösterir                                                |

- **Birleştirilmiş sözlükler**: birkaç içerik dosyasına bölünmüş bir anahtar, dosya başına bir sonuç döndürür.
- **Monorepo uyumlu**: sunucu her dosyaya _en yakın_ `intlayer.config.*` dosyasını çözer; böylece tek bir çalışma alanındaki birden çok proje kendi sözlüklerine sahip olur.
- **İki yönde**: bir içerik dosyasında Go-to-Definition, anahtarı veya alanı kullanan bileşenleri listeler.
- **Vue, Svelte ve Astro**: single-file component’ler script blokları üzerinden analiz edilir.

### Desteklenen çağrılar

Anahtar, konumsal bir dize argümanından ya da bir seçenekler nesnesinden (`{ namespace }`, `{ id }`) okunur.

| Kütüphane                   | Çağrılar                                                 |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

Desteklenen paketler: tüm `*-intlayer` paketleri (`next-intlayer`, `react-intlayer`, `vue-intlayer`, `svelte-intlayer`, `solid-intlayer`, `preact-intlayer`, `angular-intlayer`, `lit-intlayer`, `express-intlayer`, `hono-intlayer`, `fastify-intlayer`, `intlayer`) ve mevcut i18n sözdiziminizi koruyan compat adaptör paketleri.

> Sunucu sözlükleri derleme çıktısından okur: `npx intlayer build` çalıştırın veya geliştirme sunucunuzu açık tutun.

## Kurulum

Sunucu, `@intlayer/lsp` içinde `intlayer-lsp` ikili dosyası olarak dağıtılır:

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

Claude Code eklentisinde ve ikili dosyayı doğrudan çağıran aşağıdaki yapılandırmalarda olduğu gibi, editörünüz `intlayer-lsp` komutunu `PATH` üzerinde arıyorsa küresel olarak kurun (`npm install -g @intlayer/lsp`).

## Kurulum ve yapılandırma

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

[Intlayer VS Code eklentisini](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) kurun. Dil sunucusu v8.12.0’dan beri paketin içindedir ve otomatik başlar, **yapılandırma gerekmez**.

Eklentinin diğer özellikleri:

- [VS Code eklentisi belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) ve [Windsurf](https://windsurf.com/), VS Code çatallarıdır: [Intlayer VS Code eklentisini](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) bir kez kurun; sunucu otomatik olarak etkinleşir, **yapılandırma gerekmez**.

  </Tab>
  <Tab label="Claude Code" value="claude-code">

Intlayer deposunda barındırılan **Claude Code eklentisi**, `grep`’e geri düşmek yerine sözlük anahtarlarınızı sembol olarak çözümler.

İkili dosyayı `PATH`’inize ekleyin, ardından marketplace’i kaydedip eklentiyi kurun:

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install` eklentiyi aynı zamanda etkinleştirir. **Claude Code’u yeniden başlatın**: dil sunucuları başlangıçta yüklenir, bu nedenle eklenti o ana kadar etkili olmaz.

Claude Code ardından sunucuyu `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`, `.astro` ve `.svelte` dosyalarında başlatır ve kodunuzda gezinirken `goToDefinition`, `findReferences` ve `hover` kullanır.

Tanıma gitme hâlâ çalışmıyorsa, Claude Code sürümünüz LSP aracını bir bayrağın arkasında tutuyor olabilir:

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed yalnızca Zed’in kendisinin veya bir eklentinin kaydettiği dil sunucularını başlatır, bu yüzden `@intlayer/lsp` için **Intlayer** eklentisi gerekir. Ayarlarda tek başına bir `lsp.intlayer-lsp.binary` girdisi (örneğin `npx --yes @intlayer/lsp`) hiçbir şey başlatmaz.

**Intlayer**’ı Zed Extensions sayfasından yükleyin. Orada yayımlanana kadar [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) klasörünü `zed: install dev extension` ile yükleyin. Dev kurulumu eklentiyi derler, bu nedenle [rustup](https://rustup.rs) ile kurulmuş ve `wasm32-wasip2` target’ı eklenmiş Rust gerekir (`rustup target add wasm32-wasip2`).

Eklenti `@intlayer/lsp` paketini npm’den yükler, güncel tutar ve Zed’in kendi Node.js binary’si ile Zed’in diğer dil sunucularının yanında başlatır: herhangi bir ayar gerekmez. Alan değerlerini kodun içinde görmek için inlay hint’leri açın:

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` ve `show_parameter_hints` tüm dil sunucuları için geçerlidir. Bunları `false` yapmak TypeScript’in tür ve parametre hint’lerini gizler ve Intlayer değerlerini korur.

Eklenti ayrıca Intlayer [MCP sunucusunu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) kaydeder, böylece Zed’in agent’ı Intlayer dokümantasyonunu okuyabilir ve CLI’ı çalıştırabilir. Agent Panel ayarlarından etkinleştirin.

Sunucunun başka bir build’ini, örneğin yerel bir checkout’u çalıştırmak için `lsp.intlayer-lsp.binary` ayarlayın. Eklenti bu durumda npm paketi yerine o komutu başlatır; `arguments` varsayılan olarak `["--stdio"]` değerini alır:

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

[nvim-lspconfig](https://github.com/neovim/nvim-lspconfig) ile özel bir sunucu yapılandırması kaydedin:

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- Küresel kuruluma gerek kalmaması için sunucuyu npx ile başlatın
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

Neovim’i yeniden başlattıktan sonra, bir sözlük anahtarı üzerinde `gd` Tanıma Git’i, `gr` ise Referansları Bul’u çalıştırır.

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
  <Tab label="Diğer editörler" value="other">

LSP destekleyen her editör `@intlayer/lsp` çalıştırabilir. Şunları belirtin:

- **Çalıştırılabilir dosya**: `npx @intlayer/lsp` veya `intlayer-lsp` ikili dosyası
- **Taşıma**: stdio (standart)
- **Yetenekler**: `definitionProvider`, `referencesProvider`, `hoverProvider`, `completionProvider` (tetikleyici karakterler `"` `'` `` ` `` `.`), push tanılama, `textDocumentSync: Incremental`
- **Kök desenleri**: `intlayer.config.ts`, `intlayer.config.js`, `package.json`

Tam yapılandırma biçimi için editörünüzün LSP belgelerine bakın.

  </Tab>
</Tabs>

## Terminal yapay zekâ ajanları hakkında not

**Claude Code** gerçek bir LSP istemcisi gibi davranır, yukarıdaki sekmeye bakın.

**OpenAI Codex** ve diğer terminal araçlarının çoğu LSP istemcisi değildir: dosyaları doğrudan okur ve yazarlar. Sunucuyu tek başına çalıştırmak onlara yardımcı olmaz; asıl fayda, ajanın dizinini sorgulayabildiği bir yardımcı editörde (Cursor Composer, Windsurf Cascade, Copilot Chat) etkin olmasından gelir.

## Nasıl çalışır

Sunucu, derlenmiş sözlükleri bulmak için her dosyaya en yakın `intlayer.config.*` dosyasını yükler. Yapılandırma, sözlükler ve kaynak dosya listesi kısa TTL’lerle önbelleğe alınır ve izlenen bir dosya (içerik, yapılandırma veya derlenmiş sözlük) değiştiğinde geçersiz kılınır.

Bir istek geldiğinde sunucu belgeyi ([oxc](https://oxc.rs/) ile) ayrıştırır ve imleç konumunu inceler:

1. **Bir anahtar dizesi üzerinde** (`useIntlayer("home")`) → o anahtarı bildiren her içerik dosyasını, `key:` satırına konumlanmış olarak döndürür.
2. **Bir alan kullanımı üzerinde** (`content.title`, yapı bozumuyla alınmış bir özellik, `t('path.to.field')`, `<Trans>`, …) → değişkeni sözlüğüne kadar çözer ve içerik dosyalarındaki eşleşen alanı döndürür.
3. **Bir içerik dosyasından** → ters aramayı çalıştırır ve proje kaynaklarını o anahtarın veya alanın çağrı noktaları için tarar.

## Sorun giderme

| Belirti                                       | Olası neden                                | Çözüm                                                                     |
| --------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------- |
| Hiçbir şey olmuyor                            | Sunucu çalışmıyor                          | `@intlayer/lsp` kurulu mu ve editörünüz onu başlatıyor mu kontrol edin    |
| Editörde çalışıyor, Claude Code’da çalışmıyor | Eklenti oturum ortasında kuruldu           | Claude Code’u yeniden başlatın, dil sunucuları başlangıçta yüklenir       |
| Bir anahtar için tanım bulunamıyor            | Sözlükler derlenmemiş                      | `npx intlayer build` çalıştırın veya geliştirme sunucunuzu başlatın       |
| Her anahtar bildirilmemiş olarak raporlanıyor | Yapılandırma çözülemedi                    | Proje kökünüzde bir `intlayer.config.ts` (veya `.js`) olduğunu doğrulayın |
| Monorepo’da yanlış proje kullanılıyor         | Paket başına yapılandırma eksik            | Kendi içeriğini bildiren her pakete bir `intlayer.config.*` ekleyin       |
| Sunucu başlangıçta çöküyor                    | Node.js sürümü çok eski                    | Node.js ^20.19 veya ≥ 22.12 gerektirir                                    |
| Zed’de değer önizlemesi yok                   | Inlay hint’ler varsayılan olarak kapalıdır | `inlay_hints.enabled` değerini `true` yapın                               |

VS Code’da sunucu **Görünüm → Çıktı → “Intlayer LSP”** altına log yazar, hangi yapılandırmanın çözüldüğünü ve kaç sözlük bulunduğunu doğrulamak için kullanışlıdır.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer language server, TypeScript language server'ın yerini alır mı?">

Hayır. İkisi aynı dosyalarda yan yana çalışır. TypeScript tipleri, hataları ve import'ları yönetmeye devam eder; `intlayer-lsp` ise dictionary'lerinize bağlı olanları ekler: bir key'den `.content` dosyasına atlama, bir alanı okuyan bileşenleri bulma, çevirileri önizleme ve bildirilmemiş key'leri işaretleme.

</Question>

<Question title="Intlayer LSP'yi `react-i18next` veya `next-intl` çağrılarıyla kullanabilir miyim?">

Evet, `useTranslation`, `useTranslations` ve `getTranslations` gibi çağrıları tanır. Bunları Intlayer dictionary'lerine karşı çözer, yani projenizin bir Intlayer yapılandırmasına ve genellikle bir [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-i18next.md) üzerinden build edilmiş içeriğe ihtiyacı vardır. Tek başına bir i18next veya next-intl kurulumunu indexlemez.

</Question>

<Question title="Intlayer LSP ile MCP server arasındaki fark nedir?">

LSP kod gezinmesine hizmet eder: imleçteki tanımlar, referanslar, hover, tamamlama ve diagnostics. [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) ise bir AI asistanına, Intlayer dokümanlarını okumak veya build ve fill çalıştırmak gibi çağırabileceği araçlar verir. Farklı ihtiyaçları karşıladıkları için ikisini de kurabilirsiniz.

</Question>

</FAQ>
