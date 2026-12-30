---
createdAt: 2025-09-07
updatedAt: 2026-12-29
priority: 6
title: "Yapay zeka asistanları için Intlayer MCP sunucusu"
description: "Intlayer MCP sunucusunu Cursor, VS Code veya Claude Desktop'a bağlayın; yapay zeka asistanınız dokümanları okuyup Intlayer kurulumuna yardım etsin."
keywords:
  - MCP Sunucu
  - Sunucu Yönetimi
  - Optimizasyon
  - Intlayer
  - Dokümantasyon
  - Kurulum
  - Özellikler
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Studio araçları yalnızca Intlayer Studio'ya bağlanınca listelenir. Platform yönetici araçları eklendi"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Oturumla giriş, erişim anahtarı ve yapılandırma gönderme araçları eklendi"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Analitik araçları ve uzak sunucuda erişim anahtarıyla kimlik doğrulama eklendi"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "ChatGPT kurulumu eklendi. Claude Desktop kurulumu eklendi. Streamable HTTP aktarımı ve uzak sunucu eklendi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Intlayer MCP Sunucusu

**Intlayer MCP (Model Context Protocol) Sunucusu**, Intlayer ekosistemi için uyarlanmış AI destekli IDE yardımı sağlar.

## Intlayer CLI aracılığıyla kurulum (önerilen)

Intlayer, projenizde MCP sunucusunu otomatik olarak yapılandırmak için bir CLI komutu sağlar.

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

Bu komut şunları yapacaktır:

1. Hangi platformu kullandığınızı soracaktır (Cursor, VS Code, Claude Code vb.).
2. Hangi taşıma yöntemini kullanmak istediğinizi soracaktır (Yerel sunucu (stdio) veya Uzak sunucu (Streamable HTTP)).
3. Yapılandırma dosyanızı güncelleyecektir (örn. `.cursor/mcp.json`, `.vscode/mcp.json` veya Claude Code için `.mcp.json`).

## Nerede kullanabilirim?

- **Cursor**, **VS Code** ve MCP protokolünü destekleyen herhangi bir IDE gibi modern geliştirici ortamlarında.
- **Claude Desktop**, **Gemini**, **ChatGPT** vb. favori AI asistanınızda.

## Neden Intlayer MCP Sunucusunu Kullanmalıyım?

IDE'nizde Intlayer MCP Sunucusunu etkinleştirerek şunları açığa çıkarırsınız:

- **Bağlam Farkında Dokümantasyon**
  MCP sunucusu Intlayer'ın dokümantasyonunu yükler ve gösterir. Kurulumunuzu, geçişlerinizi vb. hızlandırmak için.
  Bu, kod önerilerinin, komut seçeneklerinin ve açıklamaların her zaman güncel ve ilgili olmasını sağlar.

- **Akıllı CLI Entegrasyonu**
  Intlayer CLI komutlarına IDE arayüzünüzden doğrudan erişin ve çalıştırın. MCP sunucusunu kullanarak, AI asistanınızın `intlayer dictionaries build` gibi komutları çalıştırarak sözlüklerinizi güncellemesine veya eksik çevirilerinizi doldurmak için `intlayer dictionaries fill` kullanmasına izin verebilirsiniz.

  > Komutların ve seçeneklerin tam listesini [Intlayer CLI dokümantasyonunda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) görüntüleyin.

- **Studio ve analitik erişimi**
  Oturum açıldıktan sonra asistanınız Intlayer Studio projenizi kurabilir, sözlüklerini yönetebilir ve kitlesini analiz edebilir: locale ve sayfa bazında trafik, içerik gösterimleri, dönüşümler ve A/B testleri.

## Yerel sunucu (stdio) vs Uzak sunucu (Streamable HTTP)

MCP sunucusu iki şekilde kullanılabilir:

- Yerel sunucu (stdio)
- Uzak sunucu (Streamable HTTP)

### Yerel sunucu (stdio) (önerilen)

Intlayer, makinenizde yerel olarak yüklenebilen bir NPM paketi sağlar. VS Code, Cursor gibi favori IDE'nizde, ChatGPT, Claude Desktop vb. yerel asistan uygulamanızda yüklenebilir.

Bu sunucu, MCP sunucusunun tüm özelliklerini entegre ettiği için önerilen yol, CLI araçları dahil.

### Uzak sunucu (Streamable HTTP)

Intlayer bu sunucuyu Streamable HTTP transport ile https://mcp.intlayer.org adresinde barındırır. Herkese açık ve ücretsizdir, kimlik doğrulama gerektirmez.

CLI araçları, yapay zeka otomatik tamamlama vb. içermez. Kimlik bilgisi olmadan yalnızca dokümantasyon araçları çalışır. Studio ve analitik araçlarını da kullanmak için bir erişim anahtarı gönderin, bkz. [Analitik araçları](#analitik-aracları).

> Sunucu barındırma maliyetleri nedeniyle, uzak sunucunun kullanılabilirliği garanti edilemez. Eşzamanlı bağlantı sayısını sınırlıyoruz. En güvenilir deneyim için yerel sunucu (stdio) aktarım yöntemini kullanmanızı öneririz.

## Setup via Intlayer VS Code extension

1. Komut Paletini açın (Ctrl+Shift+P veya Cmd+Shift+P).
2. `Intlayer: Setup MCP` yazın
3. Kullandığınız platformu seçin (örn. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` vb.).
4. Kurulacak MCP'yi seçin (stdio, Streamable HTTP)
5. Enter'a basın.

## Manuel kurulum

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Cursor'da Kurulum

Cursor'da MCP sunucusunu yapılandırmak için [resmi dokümantasyonu](https://docs.cursor.com/context/mcp) takip edin.

Proje kökünüzde aşağıdaki `.cursor/mcp.json` yapılandırma dosyasını ekleyin:

#### Yerel sunucu (stdio) (önerilen)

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

#### Uzak sunucu (Streamable HTTP)

MCP istemcinizi barındırılan servise yönlendirin:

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

`@latest` ile `npx`, önbellekteki kopyayı kullanmak yerine her başlatmada yayınlanan son sürümü alır.

  </Tab>
  <Tab label="VS Code" value="vscode">

### VS Code'da Kurulum

VS Code'da MCP sunucusunu yapılandırmak için [resmi dokümantasyonu](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) takip edin.

Intlayer MCP Sunucusunu VS Code ile kullanmak için, çalışma alanınızda veya kullanıcı ayarlarınızda yapılandırmanız gerekir.

#### Yerel sunucu (stdio) (önerilen)

Proje kökünüzde bir `.vscode/mcp.json` dosyası oluşturun:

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

#### Uzak sunucu (Streamable HTTP)

MCP istemcinizi barındırılan servise yönlendirin:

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

### ChatGPT'de Kurulum

#### Uzak sunucu (Streamable HTTP)

ChatGPT'de MCP sunucusunu yapılandırmak için [resmi dokümantasyonu](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) takip edin.

1. [Promt dashboard](https://platform.openai.com/prompts)'a gidin
2. `+ Create` üzerine tıklayın
3. `Tools (Create or +)` üzerine tıklayın
4. `MCP Server` seçin
5. `Add new` üzerine tıklayın
6. Aşağıdaki alanları doldurun:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. `Save` üzerine tıklayın

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Claude Desktop'ta Kurulum

Claude Desktop'ta MCP sunucusunu yapılandırmak için [resmi dokümantasyonu](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) takip edin.

Yapılandırma dosyasının yolu:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Yerel sunucu (stdio) (önerilen)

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

#### Uzak sunucu (Streamable HTTP)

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

### Claude Code'da Kurulum (CLI)

MCP sunucusunu Claude Code'da yapılandırmak için [resmi dokumentasyonu](https://modelcontextprotocol.io/quickstart/user) takip edin.

#### Lokal sunucu (stdio) (önerilen)

Intlayer MCP sunucusunu Claude Code'a stdio kullanarak bağlamak için:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Uzak sunucu (Streamable HTTP)

Intlayer MCP sunucusunu Claude Code'a Streamable HTTP kullanarak bağlamak için:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## CLI aracılığıyla MCP Sunucusunu Kullanma

Intlayer MCP sunucusunu test, hata ayıklama veya diğer araçlarla entegrasyon için komut satırından doğrudan çalıştırabilirsiniz.

```bash
# Genel olarak yükleyin
npm install -g @intlayer/mcp

# Veya doğrudan npx ile kullanın (önerilen)
npx @intlayer/mcp
```

## Intlayer Studio'yu asistanınızdan kurun

Yerel sunucuda asistanınız sizin adınıza oturum açabilir ve uygulamanızı Intlayer Studio'ya bağlayabilir. Örneğin şunu isteyin:

> Intlayer Studio'da oturumumu aç, bu uygulama için bir proje oluştur, bağla, ardından yapılandırmasını ve içeriğini yayınla.

| Araç                                             | Ne için kullanılır                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------- |
| `intlayer-login`                                 | Tarayıcı üzerinden oturum açar. Oturum 2 saat sürer ve CLI ile paylaşılır |
| `intlayer-session-get`                           | Oturum açan kullanıcıyı ve seçili organizasyon, proje ve ortamı gösterir  |
| `intlayer-organization-select`                   | Başka bir organizasyonda çalışma                                          |
| `intlayer-cms-project-create`, `-select`         | Proje oluşturma veya seçme                                                |
| `intlayer-cms-environment-create`, `-select`     | Ortam oluşturma veya seçme                                                |
| `intlayer-access-key-create`, `-list`, `-delete` | Projenin erişim anahtarlarını yönetme                                     |
| `intlayer-config-push`                           | Yerel yapılandırmayı yayınlar: locale'ler, editör, feature flag'ler       |
| `intlayer-push`                                  | Yerel içeriği yayınlar                                                    |
| `intlayer-logout`                                | Oturumu makinenizden kaldırır                                             |

`intlayer-access-key-create`, `INTLAYER_CLIENT_ID` ve `INTLAYER_CLIENT_SECRET` değerlerini uygulamanızın ortam dosyasına yazar, bu dosyayı `.gitignore`'a ekler ve kimlik bilgilerini `intlayer.config` içinde etkinleştirir. Secret sohbette gösterilmez. Varsayılan olarak anahtar içerik, yapılandırma ve feature flag'leri okuyup yazabilir, ancak silemez.

Bu şekilde seçilen organizasyon, proje ve ortam yalnızca oturum için geçerlidir: dashboard'unuz değişmez. CLI oturumu paylaşır, bu yüzden `intlayer push` en son seçilen ortamı kullanır. Production'a dönmek için `--env production` verin.

> Oturum, proje ve organizasyon silme dışında hesabınızla aynı haklara sahiptir.

### Hangi araçlar listelenir

Asistanınızın bağlamını küçük tutmak için sunucu yalnızca kullanabileceği araçları listeler:

- **Studio'ya bağlı değilken**: dokümantasyon, yerel CLI araçları ve yerel sunucuda `intlayer-login`.
- Oturum veya erişim anahtarıyla **bağlıyken**: ayrıca içerik, projeler, erişim anahtarları, analitik, veritabanı, feature flag'ler, `intlayer-push` ve `intlayer-pull`.

Liste, oturum açtıktan veya kapattıktan sonra güncellenir. İstemciniz yeni araçları göstermiyorsa MCP sunucusunu yeniden bağlayın.

Uzak sunucuda `intlayer-login` kullanılamaz. Oturum token'ını `Authorization: Bearer <session-token>` header'ı olarak gönderin veya bir erişim anahtarı kullanın. Bu durumda `intlayer-access-key-create` secret'ı sohbette döndürür.

## Platform yönetici araçları

Bu araçlar platform yöneticileri içindir, örneğin self-hosted bir kurulumda. Yalnızca yerel sunucuda, bir yönetici `intlayer-login` ile oturum açtıktan sonra listelenir. Bir yöneticinin erişim anahtarı da `user:admin` iznine sahipse çalışır.

| Araç                                  | Ne için kullanılır                                                                             |
| ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Hesapları en yeni kayıtlardan başlayarak listeler                                              |
| `intlayer-admin-user-deletion-impact` | Bir hesapla birlikte silinecek oturumları, çalışma alanlarını ve projeleri gösterir            |
| `intlayer-admin-user-sessions-revoke` | Bir hesabın tüm tarayıcı ve CLI oturumlarını kapatır                                           |
| `intlayer-admin-user-delete`          | Bir hesabı, oturumlarını ve başka kimsenin kullanmadığı çalışma alanlarını kalıcı olarak siler |

Oturumları kapatmak ve bir hesabı silmek için hesabın e-postası ve bir neden gerekir. Sunucu bunları, isteği yapan yöneticiyle birlikte kaydeder. Kendi hesabınız, diğer yöneticiler ve etkin aboneliği olan hesaplar bu yolla silinemez.

## Analitik araçları

Sunucu, "bu ay hangi locale'ler büyüdü?", "Fransız ziyaretçiler hangi sayfalara geliyor?" veya "geçen hafta dönüşümler neden düştü?" gibi soruları Intlayer Studio projenizin topladığı analitiklerle yanıtlar.

| Araç                                     | Ne için kullanılır                                                                                                    |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Kullanılabilir boyutları ve metrikleri, veri saklama süresini, locale'leri ve A/B deneylerini listeler                |
| `intlayer-analytics-run-report`          | Tarih, locale, sayfa… bazında sayfa görüntülemeleri, ziyaretçiler, giriş sayfaları, içerik gösterimleri ve dönüşümler |
| `intlayer-analytics-run-realtime-report` | Son 60 dakikadaki etkinlik                                                                                            |
| `intlayer-analytics-list-annotations`    | Bir değişikliği açıklayan tarihli olaylar: içerik düzenlemeleri, repository commit'leri, yeni locale'ler, deneyler    |
| `intlayer-analytics-page-flow`           | Bir sayfadan başlayan gezinme yolları                                                                                 |

Raporlar yalnızca toplu ve anonim veriler içerir. Tüm tarihler UTC'dir.

### Huniler

Bir huni, ziyaretleri sıralı adımlar boyunca izler; her adıma bir sayfa veya bir `track()` hedefi ile ulaşılır.

| Araç                      | Ne için kullanılır                                                      |
| ------------------------- | ----------------------------------------------------------------------- |
| `intlayer-funnel-list`    | Kayıtlı hunileri ve adımlarını listeler                                 |
| `intlayer-funnel-targets` | Bir adımda kullanılabilecek sayfaları ve `track()` hedeflerini listeler |
| `intlayer-funnel-report`  | Her adımın dönüşümü, medyan süresi ve çıkışları, dile ve ülkeye göre    |
| `intlayer-funnel-create`  | Dashboard'un **Analytics** sayfasında gösterilen bir huni kaydeder      |
| `intlayer-funnel-update`  | Bir huniyi yeniden adlandırır veya adımlarını değiştirir                |
| `intlayer-funnel-delete`  | Kayıtlı bir huniyi siler                                                |

Huni oluşturmak, değiştirmek ve silmek için **ANALYTICS : WRITE** hakkı gerekir.

### Kimlik doğrulama

Yerel sunucuda `intlayer-login` ile oturum açın. Kalıcı erişim için projenizin dashboard'unda bir erişim anahtarı oluşturun (**Project settings > Access keys**) ve **ANALYTICS : READ** hakkını etkinleştirin. Yalnızca asistanınızın ihtiyaç duyduğu hakları bırakın.

<Tabs>
  <Tab label="Yerel sunucu (stdio)" value="local-server">

Kimlik bilgilerini sunucunun ortam değişkenleri olarak ayarlayın:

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
  <Tab label="Uzak sunucu (Streamable HTTP)" value="remote-server">

Kimlik bilgilerini header olarak gönderin:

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

> Client secret'ınızı sohbete yapıştırmayın: sohbet geçmişinde saklanır.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="MCP server'ı kullanmak için Intlayer hesabı gerekir mi?">

Temel kullanım için hayır. Giriş yapmadan dokümantasyonda arama yapabilirsiniz; yerel server build ve content test gibi CLI araçlarını da çalıştırır. Studio ve analytics araçları `intlayer-login` veya bir access key gerektirir. `intlayer-fill` ile çeviri AI erişimi ister: kendi sağlayıcı API anahtarınız veya bir Intlayer hesabı.

</Question>

<Question title="AI asistanım Intlayer MCP server üzerinden uygulamamı çevirebilir mi?">

Evet, yerel server'da. `intlayer-fill` aracı eksik içeriği çevirir ve onu dictionary key'i, dosya, çıktı locale'i veya git değişiklikleriyle sınırlayabilirsiniz. Content dosyalarınıza yazar, bu yüzden sonrasında diff'i review edin. Neyin hâlâ eksik olduğunu görmek için asistandan `intlayer-content-test` çalıştırmasını isteyin. [fill komutuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) bakın.

</Question>

<Question title="Intlayer MCP server ile Agent Skills arasındaki fark nedir?">

MCP server, asistanınızın çağırabileceği araçları sunan çalışan bir process'tir: dokümantasyon araması, CLI komutları ve Studio işlemleri. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md) ise projenize kopyalanan ve framework'ünüz için Intlayer kodunun nasıl yazılacağını açıklayan talimat dosyalarıdır. Birlikte iyi çalışırlar.

</Question>

</FAQ>
