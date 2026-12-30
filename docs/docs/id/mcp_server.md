---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "Server MCP Intlayer untuk asisten AI"
description: "Hubungkan server MCP Intlayer ke Cursor, VS Code, atau Claude Desktop agar asisten AI Anda membaca dokumentasi dan membantu menyiapkan Intlayer."
keywords:
  - Server MCP
  - Manajemen Server
  - Optimasi
  - Intlayer
  - Dokumentasi
  - Pengaturan
  - Fitur
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Tool Studio hanya ditampilkan setelah terhubung ke Intlayer Studio. Menambahkan tool admin platform"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Menambahkan tool login sesi, access key, dan push konfigurasi"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Menambahkan tool analitik dan autentikasi access key pada server jarak jauh"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Menambahkan pengaturan ChatGPT. Menambahkan pengaturan Claude Desktop. Menambahkan transport Streamable HTTP dan server jarak jauh"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Intlayer MCP Server

**Intlayer MCP (Model Context Protocol) Server** menyediakan bantuan IDE bertenaga AI yang disesuaikan untuk ekosistem Intlayer.

## Setup melalui CLI Intlayer (disarankan)

Intlayer menyediakan perintah CLI untuk secara otomatis mengonfigurasi server MCP di proyek Anda.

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

Perintah ini akan:

1. Menanyakan platform apa yang Anda gunakan (Cursor, VS Code, Claude Code, dll.).
2. Menanyakan metode transportasi apa yang ingin Anda gunakan (Server lokal (stdio) atau Server jarak jauh (Streamable HTTP)).
3. Memperbarui file konfigurasi Anda (mis. `.cursor/mcp.json`, `.vscode/mcp.json`, atau `.mcp.json` untuk Claude Code).

## Di mana saya bisa menggunakannya?

- Pada lingkungan pengembang modern seperti **Cursor**, **VS Code**, dan IDE apa pun yang mendukung protokol MCP.
- Pada asisten AI favorit Anda seperti **Claude Desktop**, **Gemini**, **ChatGPT**, dll.

## Mengapa Menggunakan Intlayer MCP Server?

Dengan mengaktifkan Intlayer MCP Server di IDE Anda, Anda membuka:

- **Dokumentasi yang Sadar Konteks**  
  Server MCP memuat dan menampilkan dokumentasi Intlayer. Untuk mempercepat pengaturan Anda, migrasi Anda, dll.  
  Ini memastikan bahwa saran kode, opsi perintah, dan penjelasan selalu terbaru dan relevan.

- **Integrasi CLI Cerdas**  
  Akses dan jalankan perintah Intlayer CLI langsung dari antarmuka IDE Anda. Dengan menggunakan server MCP, Anda dapat membiarkan asisten AI Anda menjalankan perintah seperti `intlayer dictionaries build` untuk memperbarui kamus Anda, atau `intlayer dictionaries fill` untuk mengisi terjemahan yang hilang.

> Lihat daftar lengkap perintah dan opsi di [dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md).

- **Akses Studio dan Analitik**
  Setelah masuk, asisten Anda dapat menyiapkan proyek Intlayer Studio Anda, mengelola dictionary-nya, dan menganalisis audiensnya: trafik per locale dan halaman, paparan konten, konversi, dan A/B test.

## Server lokal (stdio) vs Server jarak jauh (Streamable HTTP)

Server MCP dapat digunakan dengan dua cara:

- Server lokal (stdio)
- Server jarak jauh (Streamable HTTP)

### Server lokal (stdio) (direkomendasikan)

Intlayer menyediakan paket NPM yang dapat diinstal secara lokal di mesin Anda. Paket ini dapat diinstal di IDE favorit Anda, seperti VS Code, Cursor, serta aplikasi asisten lokal Anda, seperti ChatGPT, Claude Desktop, dll.

Server ini adalah cara yang direkomendasikan untuk menggunakan server MCP. Karena server ini mengintegrasikan semua fitur dari server MCP, termasuk alat CLI.

### Server jarak jauh (Streamable HTTP)

Intlayer meng-host-nya di https://mcp.intlayer.org dengan transport Streamable HTTP. Server ini publik, gratis, dan tidak memerlukan autentikasi.

Server ini tidak memiliki tool CLI, autocomplete AI, dll. Tanpa kredensial, hanya tool dokumentasi yang berfungsi. Kirim access key untuk juga memakai tool Studio dan analitik, lihat [Tool analitik](#tool-analitik).

> Karena biaya hosting server, ketersediaan server jarak jauh tidak dapat dijamin. Kami membatasi jumlah koneksi simultan. Kami merekomendasikan menggunakan metode transport server lokal (stdio) untuk pengalaman yang paling andal.

## Setup via Intlayer VS Code extension

1. Buka Command Palette (Ctrl+Shift+P atau Cmd+Shift+P).
2. Ketik `Intlayer: Setup MCP`
3. Pilih platform yang Anda gunakan (mis. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, dll.).
4. Pilih MCP yang akan diinstal (stdio, Streamable HTTP)
5. Tekan Enter.

## Penyiapan manual

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Pengaturan di Cursor

Ikuti [dokumentasi resmi](https://docs.cursor.com/context/mcp) untuk mengonfigurasi server MCP di Cursor.

Di root proyek Anda, tambahkan file konfigurasi `.cursor/mcp.json` berikut:

#### Server lokal (stdio) (direkomendasikan)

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

#### Server jarak jauh (Streamable HTTP)

Arahkan klien MCP Anda ke layanan yang di-host:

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

Dengan `@latest`, `npx` mengambil versi terbaru yang dipublikasikan setiap kali dijalankan, bukan memakai salinan cache.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Pengaturan di VS Code

Ikuti [dokumentasi resmi](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) untuk mengonfigurasi server MCP di VS Code.

Untuk menggunakan Server Intlayer MCP dengan VS Code, Anda perlu mengonfigurasinya di pengaturan workspace atau pengguna Anda.

#### Server lokal (stdio) (direkomendasikan)

Buat file `.vscode/mcp.json` di root proyek Anda:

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

#### Server jarak jauh (Streamable HTTP)

Arahkan klien MCP Anda ke layanan yang di-host:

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

### Pengaturan di ChatGPT

#### Server jarak jauh (Streamable HTTP)

Ikuti [dokumentasi resmi](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) untuk mengonfigurasi server MCP di ChatGPT.

1. Buka [dashboard prompt](https://platform.openai.com/prompts)
2. Klik `+ Create`
3. Klik `Tools (Create or +)`
4. Pilih `MCP Server`
5. Klik `Add new`
6. Isi bidang berikut:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Klik `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Pengaturan di Claude Desktop

Ikuti [dokumentasi resmi](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) untuk mengonfigurasi server MCP di Claude Desktop.

Lokasi file konfigurasi:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Server lokal (stdio) (direkomendasikan)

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

#### Server jarak jauh (Streamable HTTP)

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

### Set Up in Claude Code (CLI)

Ikuti [dokumentasi resmi](https://modelcontextprotocol.io/quickstart/user) untuk mengonfigurasi server MCP di Claude Code.

#### Server lokal (stdio) (direkomendasikan)

Untuk menghubungkan server Intlayer MCP ke Claude Code menggunakan stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Server Jarak Jauh (Streamable HTTP)

Untuk menghubungkan server Intlayer MCP ke Claude Code menggunakan Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Menggunakan MCP Server melalui CLI

Anda juga dapat menjalankan server MCP Intlayer langsung dari command line untuk pengujian, debugging, atau integrasi dengan alat lain.

```bash
# Instal secara global
npm install -g @intlayer/mcp

# Atau gunakan langsung dengan npx (direkomendasikan)
npx @intlayer/mcp
```

## Menyiapkan Intlayer Studio dari asisten Anda

Pada server lokal, asisten Anda dapat masuk atas nama Anda dan menghubungkan aplikasi Anda ke Intlayer Studio. Contohnya, minta:

> Masukkan saya ke Intlayer Studio, buat proyek untuk aplikasi ini, hubungkan, lalu publikasikan konfigurasi dan kontennya.

| Tool                                             | Kegunaan                                                                               |
| ------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `intlayer-login`                                 | Masuk lewat browser. Sesi berlaku 2 jam dan dibagikan dengan CLI                       |
| `intlayer-session-get`                           | Menampilkan pengguna yang masuk serta organisasi, proyek, dan environment yang dipilih |
| `intlayer-organization-select`                   | Bekerja di organisasi lain                                                             |
| `intlayer-cms-project-create`, `-select`         | Membuat atau memilih proyek                                                            |
| `intlayer-cms-environment-create`, `-select`     | Membuat atau memilih environment                                                       |
| `intlayer-access-key-create`, `-list`, `-delete` | Mengelola access key proyek                                                            |
| `intlayer-config-push`                           | Memublikasikan konfigurasi lokal: locale, editor, feature flag                         |
| `intlayer-push`                                  | Memublikasikan konten lokal                                                            |
| `intlayer-logout`                                | Menghapus sesi dari mesin Anda                                                         |

`intlayer-access-key-create` menulis `INTLAYER_CLIENT_ID` dan `INTLAYER_CLIENT_SECRET` ke file environment aplikasi Anda, menambahkan file itu ke `.gitignore`, dan mengaktifkan kredensial di `intlayer.config`. Secret tidak ditampilkan dalam percakapan. Secara default, key dapat membaca dan menulis konten, konfigurasi, dan feature flag, tetapi tidak dapat menghapusnya.

Organisasi, proyek, dan environment yang dipilih dengan cara ini hanya berlaku untuk sesi: dashboard Anda tidak berubah. CLI berbagi sesi tersebut, sehingga `intlayer push` memakai environment yang terakhir dipilih. Berikan `--env production` untuk kembali ke produksi.

> Sesi memiliki hak yang sama dengan akun Anda, kecuali menghapus proyek dan organisasi.

### Tool mana yang ditampilkan

Agar konteks asisten Anda tetap kecil, server hanya menampilkan tool yang dapat digunakannya:

- **Tidak terhubung ke Studio**: dokumentasi, tool CLI lokal, dan `intlayer-login` pada server lokal.
- **Terhubung** dengan sesi atau access key: juga konten, proyek, access key, analitik, database, feature flag, `intlayer-push`, dan `intlayer-pull`.

Daftar diperbarui setelah Anda masuk atau keluar. Jika client Anda tidak menampilkan tool baru, hubungkan ulang server MCP.

Pada server jarak jauh, `intlayer-login` tidak tersedia. Kirim token sesi sebagai header `Authorization: Bearer <session-token>`, atau gunakan access key. `intlayer-access-key-create` lalu mengembalikan secret di dalam percakapan.

## Tool admin platform

Tool ini ditujukan untuk admin platform, misalnya pada instance self-hosted. Tool ini hanya ditampilkan pada server lokal, setelah admin masuk dengan `intlayer-login`. Access key milik admin juga dapat digunakan jika memiliki izin `user:admin`.

| Tool                                  | Kegunaan                                                                               |
| ------------------------------------- | -------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Menampilkan daftar akun, pendaftaran terbaru lebih dulu                                |
| `intlayer-admin-user-deletion-impact` | Melihat sesi, workspace, dan proyek yang dihapus bersama sebuah akun                   |
| `intlayer-admin-user-sessions-revoke` | Mengeluarkan akun dari semua browser dan CLI                                           |
| `intlayer-admin-user-delete`          | Menghapus permanen sebuah akun, sesinya, dan workspace yang tidak digunakan orang lain |

Menutup sesi dan menghapus akun memerlukan email akun dan alasan. Server mencatatnya bersama admin yang memintanya. Akun Anda sendiri, admin lain, dan akun dengan langganan aktif tidak dapat dihapus dengan cara ini.

## Tool analitik

Server menjawab pertanyaan seperti "locale mana yang tumbuh bulan ini?", "halaman mana yang dikunjungi pertama oleh pengunjung Prancis?" atau "mengapa konversi turun minggu lalu?" menggunakan analitik yang dikumpulkan proyek Intlayer Studio Anda.

| Tool                                     | Kegunaan                                                                                                 |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Menampilkan dimensi dan metrik yang tersedia, retensi data, locale, dan eksperimen A/B                   |
| `intlayer-analytics-run-report`          | Page view, pengunjung, landing page, paparan konten, dan konversi per tanggal, locale, halaman…          |
| `intlayer-analytics-run-realtime-report` | Aktivitas 60 menit terakhir                                                                              |
| `intlayer-analytics-list-annotations`    | Peristiwa bertanggal yang menjelaskan perubahan: edit konten, commit repository, locale baru, eksperimen |
| `intlayer-analytics-page-flow`           | Jalur navigasi dari sebuah halaman                                                                       |

Laporan hanya berisi data agregat dan anonim. Semua tanggal dalam UTC.

### Funnel

Funnel mengikuti kunjungan melalui langkah-langkah berurutan, masing-masing dicapai lewat sebuah halaman atau tujuan `track()`.

| Tool                      | Kegunaan                                                                         |
| ------------------------- | -------------------------------------------------------------------------------- |
| `intlayer-funnel-list`    | Menampilkan funnel tersimpan beserta langkahnya                                  |
| `intlayer-funnel-targets` | Menampilkan halaman dan tujuan `track()` yang bisa dipakai sebuah langkah        |
| `intlayer-funnel-report`  | Konversi, waktu median, dan titik keluar tiap langkah, menurut bahasa dan negara |
| `intlayer-funnel-create`  | Menyimpan funnel, yang tampil di halaman **Analytics** dashboard                 |
| `intlayer-funnel-update`  | Mengganti nama funnel atau mengganti langkah-langkahnya                          |
| `intlayer-funnel-delete`  | Menghapus funnel tersimpan                                                       |

Membuat, mengubah, dan menghapus funnel memerlukan hak **ANALYTICS : WRITE**.

### Autentikasi

Pada server lokal, masuk dengan `intlayer-login`. Untuk akses jangka panjang, buat access key di dashboard proyek Anda (**Project settings > Access keys**) dan aktifkan hak **ANALYTICS : READ**. Sisakan hanya hak yang dibutuhkan asisten Anda.

<Tabs>
  <Tab label="Server lokal (stdio)" value="local-server">

Atur kredensial sebagai environment variable server:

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
  <Tab label="Server jarak jauh (Streamable HTTP)" value="remote-server">

Kirim kredensial sebagai header:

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

> Hindari menempelkan client secret Anda di chat: secret akan tersimpan di riwayat percakapan.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah saya perlu akun Intlayer untuk memakai MCP server?">

Untuk fitur dasar tidak. Tanpa sign in, Anda bisa mencari di dokumentasi, dan server lokal juga menjalankan tool CLI seperti build dan content test. Tool Studio dan analytics memerlukan `intlayer-login` atau access key. Menerjemahkan dengan `intlayer-fill` memerlukan akses AI, baik API key provider Anda sendiri maupun akun Intlayer.

</Question>

<Question title="Bisakah AI assistant saya menerjemahkan aplikasi lewat Intlayer MCP server?">

Bisa, di server lokal. Tool `intlayer-fill` menerjemahkan konten yang belum ada, dan Anda bisa membatasinya berdasarkan dictionary key, file, output locale, atau perubahan git. Tool ini menulis ke content file Anda, jadi review diff-nya setelah itu. Minta assistant menjalankan `intlayer-content-test` untuk melihat apa yang masih kurang. Lihat [command fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md).

</Question>

<Question title="Apa perbedaan antara Intlayer MCP server dan Agent Skills?">

MCP server adalah proses yang berjalan dan menyediakan tool yang bisa dipanggil assistant Anda: pencarian dokumentasi, command CLI, dan aksi Studio. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md) adalah file instruksi yang disalin ke proyek Anda, menjelaskan cara menulis kode Intlayer untuk framework Anda. Keduanya saling melengkapi.

</Question>

</FAQ>
