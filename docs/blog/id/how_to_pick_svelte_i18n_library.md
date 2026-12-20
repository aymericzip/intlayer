---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "i18n Svelte dan SvelteKit: Library Terbaik di 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale dan Intlayer dibandingkan untuk Svelte 5 dan SvelteKit: ukuran bundle, kebocoran, tipe key, dan SSR, dengan data benchmark."
keywords:
  - library i18n svelte terbaik
  - svelte i18n
  - sveltekit i18n
  - internasionalisasi svelte
  - lokalisasi svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - perbandingan library i18n svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# Library i18n Svelte terbaik untuk SvelteKit dan Vite: cara memilih di 2027

Svelte tidak menyediakan apa pun untuk i18n. Tidak ada `$t`, tidak ada primitif locale, tidak ada format pesan. Setiap opsi adalah pilihan pihak ketiga, dan ekosistem Svelte adalah tempat i18n compile-time berkembang paling jauh, sehingga kandidat-kandidatnya lebih berbeda satu sama lain dibandingkan di React atau Vue.

Panduan ini membahas Vite + Svelte dan SvelteKit. Angka-angkanya berasal dari [benchmark Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md) yang dijalankan pada 5 Desember 2026: aplikasi Vite + Svelte yang sama, 10 halaman dan 10 locale, dibangun dengan setiap library.

- [Benchmark Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md)

## Jawaban singkat

Pilihan default ini mencakup sebagian besar proyek.

- **Anda menjalankan Vite SPA dengan `svelte-i18n` dan semuanya berjalan baik**: pertahankan. Ini opsi dengan dokumentasi terlengkap dan membaca ICU. Namun, setiap katalog locale dikirim utuh: di benchmark, 90% teks terjemahan di sebuah halaman milik halaman lain.
- **Anda memakai SvelteKit**: pilih library yang menyimpan locale per request, bukan di store tingkat modul. Paraglide dan Intlayer menanganinya. Dengan `svelte-i18n` Anda merangkainya sendiri (lihat bagian SvelteKit di bawah).
- **Terjemahan Anda datang sebagai ICU dari TMS atau agensi**: `svelte-i18n`, atau Tolgee jika Anda ingin pengeditan in-context. Keduanya membaca ICU secara native.
- **Anda ingin runtime terkecil dan menerima file yang di-generate di repo**: Paraglide. Library-nya 1.8 KB, tetapi setiap locale dari sebuah pesan ikut dikirim bersama halaman.
- **Anda ingin key bertipe dan JavaScript paling sedikit per halaman, tanpa file yang di-generate di repo**: Intlayer. Dalam mode dynamic, Intlayer menambahkan 11.2 KB per halaman dibandingkan aplikasi tanpa i18n, angka terendah di antara semuanya.

## Daftar Isi

<TOC/>

## Enam pertanyaan yang harus dijawab sebelum membandingkan library

1. **Vite SPA atau SvelteKit?** Di SPA, store tingkat modul tidak masalah. Di SvelteKit, store itu dibagikan ke seluruh request di server, yang mengubah daftar kandidat (lihat bagian SvelteKit).
2. **Siapa yang menulis terjemahan?** Developer, TMS, agensi yang mengirim string ICU, atau pipeline AI. `svelte-i18n` dan Tolgee memakai ICU. Paraglide dan `typesafe-i18n` memakai sintaks mereka sendiri. Sesuaikan dengan vendor Anda.
3. **Berapa banyak locale dan halaman?** Dua locale dan lima halaman bisa mengirim semuanya. Sepuluh locale dan empat puluh route tidak bisa, dan perbedaan antara katalog runtime dan pesan yang dikompilasi menjadi biaya utama.
4. **Apakah Anda membutuhkan tipe pada key?** `$_("cart.totl")` adalah kegagalan runtime di `svelte-i18n`. Library compile-time menjadikannya error tipe secara bawaan.
5. **Store Svelte 4 atau rune Svelte 5?** Rune mengubah sintaks state locale, bukan masalah berbagi state-nya. Tetapi `$state` di file `.ts` dikompilasi menjadi variabel biasa, jadi runtime library harus mendukung rune jika Anda memakai Svelte 5.
6. **Bisakah Anda menerima file yang di-generate di repo?** Paraglide dan `typesafe-i18n` sama-sama men-generate JavaScript atau TypeScript ke dalam source tree Anda. Sebagian tim tidak masalah, tim lain mengalami konflik merge di setiap branch paralel.

Tuliskan jawabannya. Semua yang dibahas di bawah merujuk kembali ke jawaban tersebut.

## Lanskapnya dalam satu gambar

i18n di Svelte hadir lebih lambat daripada di React atau Vue, dan langsung melompat ke gelombang compile-time.

![Sejarah library i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dictionary runtime (2019 hingga 2020): svelte-i18n, sveltekit-i18n">

Katalog JSON, ICU di-parse di browser melalui `intl-messageformat`, locale di store tingkat modul (`$locale`, `$_`). Paling banyak diadopsi, terdokumentasi dengan baik, integrasi SSR Anda tangani sendiri.

</Accordion>
<Accordion header="Tipe yang di-generate (2020 hingga 2022): typesafe-i18n">

Sebuah generator memantau katalog Anda dan menghasilkan accessor bertipe (`$LL.cart.total()`). Modelnya solid, file yang di-generate ada di repo, dan repository-nya tidak banyak bergerak belakangan ini.

</Accordion>
<Accordion header="Compiler dan konten yang dikolokasi (2022 hingga 2026): Paraglide, wuchale, Intlayer">

Paraglide mengompilasi setiap pesan menjadi fungsi yang diekspor sehingga bundler melakukan tree-shaking pada apa yang tidak pernah dipanggil sebuah route. `wuchale` mengekstrak string dari markup saat build. Intlayer mendeklarasikan konten per komponen dan men-generate tipe serta dictionary per komponen.

</Accordion>
</AccordionGroup>

[Sejarah i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md) membahas setiap gelombang secara detail.

- [Sejarah i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Keputusan paling penting: di mana konten disimpan dan kapan dimuat

Dua pilihan struktural menjelaskan sebagian besar perbedaan bundle antar setup:

- **Konten terpusat atau terlingkup.** Satu `locales/en.json` untuk seluruh aplikasi, atau satu deklarasi per komponen.
- **Import statis atau dinamis.** Semuanya saat startup, atau locale aktif (dan idealnya route aktif) diambil sesuai kebutuhan.

Grafik ini memperkirakan payload untuk aplikasi teoretis dengan 1 hingga 10 halaman, diterjemahkan ke 1 hingga 10 locale, dengan sekitar 30 KB teks per halaman.

![Kebocoran konten teoretis berdasarkan arsitektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Secara default, `svelte-i18n` berada di kiri atas: `register("fr", () => import("./fr.json"))` memberi Anda dynamic loading per locale, tetapi katalog sebuah locale adalah satu objek, dan memuatnya berarti memuat teks semua halaman. Paraglide mengambil jalan sebaliknya: setiap pesan adalah export tersendiri, sehingga tree-shaking menghilangkan sumbu halaman, tetapi tidak ada pemuatan per locale. Intlayer menangani sumbu halaman melalui deklarasi per komponen dan sumbu locale melalui dynamic import.

Jika jawaban Anda untuk pertanyaan 3 adalah "banyak halaman", beri bobot lebih pada bagian ini daripada preferensi API apa pun. Artikel [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md) membahas sisi pemeliharaan dari kompromi yang sama.

- [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md)

## Para kandidat

![Ekosistem library i18n Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Library           | Model konten                      | Tipe key                          | Format pesan                   | Ukuran library (gzip) |
| :---------------- | :-------------------------------- | :-------------------------------- | :----------------------------- | :-------------------- |
| `svelte-i18n`     | Katalog JSON per locale           | Tidak (union ditulis manual)      | ICU                            | 16.6 KB               |
| `@tolgee/svelte`  | Terpusat, pengeditan in-context   | Tidak                             | ICU                            | 13.0 KB               |
| `svelte-intlayer` | `.content.ts` di samping komponen | Di-generate, aktif secara default | Intlayer (+ ICU lewat adapter) | 3.8 KB                |
| Paraglide         | Fungsi pesan yang di-generate     | Di-generate                       | Milik sendiri                  | 1.8 KB                |
| `wuchale`         | Diekstrak dari markup saat build  | Tidak perlu (tanpa key)           | Milik sendiri                  | Tidak diukur          |
| `typesafe-i18n`   | Modul TS yang di-generate         | Di-generate                       | Milik sendiri                  | Tidak di-benchmark    |

Ukuran library adalah store ditambah accessor di komponen kosong, setelah bundling dan minifikasi. Angka ini sendiri tidak banyak berarti: runtime Paraglide kecil karena kodenya di-generate ke repo Anda. Yang diunduh pengguna adalah library ditambah konten halaman, yang diukur oleh tabel berikutnya.

### Apa yang sebenarnya dikirim sebuah halaman

Aplikasi yang sama, diukur per halaman. Aplikasi tanpa i18n berbobot 31.5 KB JavaScript (gzip). "JS tambahan" adalah hasil terbaik yang dicapai setiap library dari empat strategi pemuatan. Kolom kebocoran memakai dynamic loading tanpa namespace, atau satu-satunya mode yang didukung library tersebut.

| Library          | JS tambahan per halaman (strategi terbaik) | Konten halaman lain | Konten locale lain         |
| :--------------- | :----------------------------------------- | :------------------ | :------------------------- |
| Intlayer         | +11.2 KB                                   | 58.7%               | 19.3%                      |
| `@tolgee/svelte` | +17.5 KB                                   | 90.0%               | 0%                         |
| `svelte-i18n`    | +24.4 KB                                   | 90.0%               | 23.1%                      |
| Paraglide        | +29.4 KB                                   | 63.1%               | 50.0% (tanpa mode dynamic) |
| `wuchale`        | +46.8 KB                                   | 89.8%               | Tidak diukur               |

Versi: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n`, dan `wuchale` hanya punya hasil parsial di beberapa mode. [Hasil mentah](https://github.com/intlayer-org/benchmark-i18n/tree/main) mencakup setiap halaman dan locale.

- [Hasil mentah](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Baca kolom halaman lain dengan membandingkannya terhadap batas bawah: aplikasi tanpa i18n sudah mendapat 61.6%, karena Vite SPA ini mem-bundle markup semua halaman menjadi satu. Intlayer dan Paraglide tetap di batas itu, jadi keduanya hampir tidak menambahkan apa pun dari halaman lain. Library berbasis katalog naik ke 90%. Di sumbu locale, Tolgee satu-satunya yang 0%, dan Paraglide mengirim setiap locale dari setiap pesan.

Tabel ini tidak memasukkan biaya alur kerja. Paraglide men-generate kode ke repo Anda, yang berarti ada langkah regenerasi sebelum setiap commit dan konflik merge pada file yang di-generate. Intlayer membutuhkan plugin bundler (`vite-intlayer`), sehingga tidak bisa berjalan di setup tanpa build.

## i18n SvelteKit: satu locale per request

Di Vite SPA, store tingkat modul sudah benar: satu tab, satu pengguna, satu locale. Di SvelteKit, modul yang sama berjalan di server untuk setiap pengunjung, sehingga locale yang diatur selama satu request dibaca oleh request berikutnya, dan request B di-render dalam bahasa request A. Bug ini hanya muncul saat ada traffic bersamaan, itulah sebabnya ia cenderung lolos sampai production.

Yang dilakukan setiap kandidat terhadap masalah ini:

- **`svelte-i18n`**: store-nya tingkat modul. Anda membaca locale di `hooks.server.ts`, meneruskannya lewat `locals` dan `load`, lalu melakukan `setContext` sendiri.
- **Paraglide**: menyediakan integrasi SvelteKit yang menangani routing, dan membaca locale di setiap pemanggilan pesan alih-alih dari store bersama.
- **Intlayer**: segmen route opsional `[[locale=locale]]`, deteksi locale dari header dan cookie di `hooks.server.ts`, dan `setupIntlayer(data.locale)` di root layout, yang menaruh locale di context. [Panduan SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_svelte_kit.md) membahas setiap file.

- [Panduan SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_svelte_kit.md)

Tentukan dua hal soal routing sebelum memilih library: apakah locale default memakai prefix (`/en/about` atau `/about`), dan dari mana request pertama membaca locale (URL, cookie, atau `Accept-Language`). Keduanya lebih berpengaruh pada SEO daripada library itu sendiri.

## Aktivitas commit

Commit menunjukkan seberapa banyak pekerjaan yang masuk ke setiap proyek. Monorepo menghitung setiap package yang dirilisnya, jadi baca angka ini sebagai tanda aktivitas, bukan kualitas.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## Unduhan npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Unduhan mengukur inersia. Library yang dirilis bertahun-tahun lalu masih di-install oleh setiap proyek yang memilihnya dulu dan oleh setiap run CI, dan asisten AI menyarankan library yang paling sering mereka lihat saat training, yang menambah unduhan lagi.

## Cocokkan jawaban Anda dengan library

<AccordionGroup>
<Accordion header="Vite SPA, tim kecil, sedikit locale">

`svelte-i18n`. Ini opsi dengan dokumentasi terlengkap, `$_` mudah dibaca di markup, dan `register` ditambah `waitLocale()` menangani lazy loading per locale. Tahan render pertama dengan `isLoading`, atau key mentah akan sempat tampil. Jika aplikasi mungkin nanti membutuhkan server, taruh locale di context Svelte sejak hari pertama alih-alih mengandalkan module store; tidak ada biayanya sekarang dan menghindarkan bug yang hanya muncul di production nanti.

</Accordion>
<Accordion header="Terjemahan datang dari TMS atau agensi yang mengirim ICU">

`svelte-i18n` mendukung ICU secara native melalui `intl-messageformat`, sehingga bisa langsung terhubung ke sebagian besar vendor. Tolgee juga membaca ICU. Paraglide dan `typesafe-i18n` memakai sintaks sendiri dan membutuhkan konversi. Intlayer membaca ICU melalui adapter `svelte-i18n`-nya, yang mempertahankan katalog Anda apa adanya. Format `.content.ts` miliknya sendiri memakai sintaks plural tersendiri, jadi pipeline ICU sebaiknya melewati adapter.

</Accordion>
<Accordion header="Type safety tidak bisa ditawar">

Apa pun selain setup `svelte-i18n` polos, di mana satu-satunya pengetikan adalah union yang ditulis manual dan langsung tidak sinkron dengan JSON. `typesafe-i18n`, Paraglide, dan Intlayer semuanya men-generate tipe dari konten. Periksa aktivitas repository `typesafe-i18n` sebelum mempercayakan codebase padanya. Artikel [mendeteksi terjemahan yang hilang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/detecting_missing_translations.md) membandingkan apa yang ditangkap masing-masing saat build.

- [Mendeteksi terjemahan yang hilang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/detecting_missing_translations.md)

</Accordion>
<Accordion header="Anda tidak ingin file yang di-generate di repo">

Ini mengeliminasi Paraglide dan `typesafe-i18n`. `svelte-i18n` dan Intlayer menyimpan output-nya di `node_modules` atau direktori build; dengan Intlayer, file `.content.ts` adalah source yang ditulis manual, sedangkan dictionary dan tipe yang dikompilasi berada di `.intlayer/` dan di-ignore.

</Accordion>
<Accordion header="Terjemahan akan dihasilkan oleh AI">

Kalau begitu, JSON terpusat tidak lagi punya konsumen yang membenarkannya. Konten yang dikolokasi ditambah CLI yang mengisi locale yang hilang adalah jalan yang lebih pendek. Command `fill` Intlayer berjalan dengan API key Anda sendiri (OpenAI, Anthropic, Mistral, Gemini) atau model lokal, dan hanya menerjemahkan yang berubah. Tolgee menjual terjemahan AI yang di-hosting, dan README Paraglide kini mengarahkan ke General Translation untuk pekerjaan yang sama.

</Accordion>
</AccordionGroup>

## Kelemahan setiap library

- **`svelte-i18n`**: runtime terberat di antara semuanya, tanpa tipe key, tanpa pemecahan per halaman, dan store tingkat modul yang bocor antar request di SvelteKit kecuali Anda merangkai context sendiri.
- **Tolgee**: tanpa tipe key, tanpa pemecahan per halaman (90% konten halaman lain), pengeditan in-context adalah nilai jualnya.
- **`typesafe-i18n`**: proses watcher, file yang di-generate di repo, dan repository yang tidak banyak bergerak belakangan ini.
- **Paraglide**: file yang di-generate di-commit ke repo dan di-generate ulang sebelum setiap push, konflik merge di branch paralel, setiap locale dari sebuah pesan ikut terkirim, dan locale di-resolve di setiap pemanggilan alih-alih dibaca dari store. Sejak November 2026, proyek ini milik General Translation.
- **`wuchale`**: ide ekstraksi yang menarik, tetapi masih awal. Hanya hasil parsial di benchmark Svelte, masalah reaktivitas di benchmark React, dan dokumentasi yang tipis.
- **Intlayer**: plugin build wajib, ekosistem lebih kecil, ICU hanya lewat adapter, dan konten yang memang tersebar di seluruh codebase, sehingga mengekspor satu JSON untuk penerjemah membutuhkan tooling. Dalam mode dynamic, benchmark masih menemukan 19.3% konten dari locale lain di sebuah halaman.

## Seperti apa setiap opsi di dalam kode

Komponen yang sama, ringkasan keranjang dengan judul dan bentuk jamak, ditulis dengan setiap kandidat. Bandingkan lokasi konten, cara locale disimpan, dan apa yang diketahui type checker.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Prancis">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU melalui `intl-messageformat`, locale di store tingkat modul. `$_` menerima string apa pun; satu-satunya pengetikan adalah union yang Anda tulis manual.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Prancis">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Setiap pesan adalah fungsi bertipe yang di-generate, dan di-tree-shake jika tidak pernah dipanggil. Folder `paraglide/` di-generate ke repo Anda, dan locale dibaca per pemanggilan alih-alih dari store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inggris">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Prancis">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Accessor bertipe yang di-generate oleh proses watcher. Modelnya solid; file yang di-generate berada di repo dan proyeknya sepi belakangan ini.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ id: "Keranjang Anda", en: "Your cart", fr: "Votre panier" }),
    items: t({
      id: plural({ one: "{{count}} item", other: "{{count}} item" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Semua locale dalam satu file di samping komponen. `useIntlayer` mengembalikan readable store, jadi `$content` adalah auto-subscription yang sudah Anda kenal, dan locale disimpan di context (aman untuk SSR) alih-alih singleton modul.

  </Tab>
</Tabs>

Sudah memakai `svelte-i18n`? [Adapter compat `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md) membuat alias package di tingkat bundler sehingga `$_`, `$date`, `$number`, dan key flat Anda tetap berfungsi sementara Intlayer menyajikan kontennya.

- [Adapter compat `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md)

## Sebelum Anda memutuskan

**Periksa aktivitas repository.**

Commit, waktu respons issue, dan apakah rilis minor terakhir terjadi tahun ini. Desain yang solid tanpa maintainer adalah migrasi yang tinggal menunggu waktu.

**Jangan memilih berdasarkan unduhan npm.**

Library yang paling banyak di-install adalah yang rilis lebih dulu, bukan yang paling cocok untuk codebase Svelte di 2027. Unduhan mengukur sejarah, bukan kecocokan.

![Tier list library i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Tanyakan siapa yang membiayai maintainer, dan apa yang mereka jual.**

Dua kandidat Svelte mengarah ke perusahaan yang menjual jasa terjemahan:

- Paraglide: bergabung dengan General Translation pada 16 November 2026, dan README-nya kini merekomendasikan GT untuk menerjemahkan file pesan.
- Tolgee: library-nya adalah pintu masuk ke platform Tolgee sendiri.

Maintainer butuh pendanaan, dan sponsorship adalah cara sebagian besar open source bertahan. Tetap saja, hal itu membentuk roadmap: perusahaan yang menagih per kata yang di-hosting atau per kata yang diproses tidak punya banyak alasan untuk membuat terjemahan gratis di dalam toolchain Anda. Intlayer tidak menagih per kata. `intlayer fill` memanggil model dengan key Anda sendiri, dan [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md) tidak punya batas seat, kata, atau proyek.

- [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/self_hosting.md)

**Apakah siap untuk AI agent?**

Agent masih kesulitan dengan i18n: mereka melupakan locale, mengarang key, dan mencampur sintaks pesan. Apakah library menyediakan [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md) atau [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md) agar agent bisa menampilkan, mengisi, dan menguji konten? Dan apakah pemuatan konten dioptimalkan secara default, atau harus ada yang meninjau namespace dan lazy import setiap kuartal?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)
- [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)

**Deteksi konten yang tidak terpakai.**

Katalog hanya terus bertambah. Build Intlayer membuang field yang tidak terpakai dan mencatatnya di log (`build.purge`). Paraglide mencapainya lewat arsitektur, karena fungsi pesan yang tidak dipanggil akan di-tree-shake. Opsi lainnya menyerahkan pembersihan kepada Anda.

**Developer experience.**

Waktu hingga string terjemahan pertama, dukungan editor ([ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md) dengan hover dan go-to-definition), [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) yang mengeluarkan string hard-coded dari komponen Anda, dan cara bagi non-developer untuk mengedit konten ([editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)) tanpa pull request.

- [Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah svelte-i18n masih menjadi pilihan default yang tepat di 2027?">

Untuk Vite SPA dengan katalog kecil, ya. Ini opsi dengan dokumentasi terlengkap dan kompatibilitas ICU penting bagi banyak tim. Di SvelteKit atau setelah melewati beberapa puluh halaman, biayanya (tanpa tipe, tanpa pembatasan konten, store bersama) mulai menumpuk.

</Question>

<Question title="Library i18n Svelte mana yang aman untuk SSR SvelteKit?">

Yang menyimpan locale per request: Paraglide me-resolve-nya di setiap pemanggilan, Intlayer menyimpannya di context Svelte. `svelte-i18n` juga bisa, setelah Anda meneruskan locale lewat `locals`, `load`, dan `setContext` sendiri.

</Question>

<Question title="Apakah tree-shaking Paraglide benar-benar berfungsi?">

Untuk halaman, ya: di benchmark, Paraglide hampir tidak menambahkan apa pun dari halaman lain. Ia tidak memecah per locale, jadi setiap locale dari sebuah pesan ikut dikirim bersama halaman. Periksa keduanya di stack Anda sendiri.

</Question>

<Question title="Apakah pilihan library memengaruhi SEO?">

Secara tidak langsung. Crawler memperhatikan routing, `hreflang`, `<html lang>`, dan apakah teks ada di HTML yang di-render di server. Lihat [panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md).

- [Panduan hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Lebih lanjut

- [Benchmark i18n Svelte: ukuran bundle, kebocoran, dan waktu pergantian locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md)
- [Adapter compat `svelte-i18n` drop-in](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md)
- [Sejarah i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)
- [i18n compiler vs deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)
- [i18n per komponen vs terpusat](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/per-component_vs_centralized_i18n.md)
- [Cara kerja optimasi bundle saat build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
- [Setup i18n di aplikasi Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+svelte.md)
- [Aplikasi SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_svelte_kit.md)

Panduan yang sama untuk

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/how_to_pick_solid_i18n_library.md)
