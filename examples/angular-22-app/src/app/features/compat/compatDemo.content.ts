import { type Dictionary, t } from 'intlayer';

/**
 * Messages in ICU MessageFormat, the syntax ngx-translate reads with
 * `ngx-translate-messageformat-compiler`: `{name}` and `{count, plural, …}`.
 * `format: 'icu'` converts them to Intlayer nodes at build time, so no
 * message parser ships in the bundle.
 */
const compatDemoContent = {
  key: 'compat-demo',
  format: 'icu',

  content: {
    greeting: t({
      en: 'Hello {name}, welcome back.',
      fr: 'Bonjour {name}, ravi de vous revoir.',
      es: 'Hola {name}, qué bueno verte de nuevo.',
      ru: 'Привет, {name}, с возвращением.',
      ja: '{name} さん、おかえりなさい。',
      ko: '{name} 님, 다시 오신 걸 환영합니다.',
      zh: '{name}，欢迎回来。',
      ar: 'مرحبًا {name}، أهلًا بعودتك.',
      it: 'Ciao {name}, che piacere rivederti.',
      'en-GB': 'Hello {name}, welcome back.',
      pt: 'Olá {name}, que bom ver você de novo.',
      hi: 'नमस्ते {name}, फिर से स्वागत है।',
      tr: 'Merhaba {name}, tekrar hoş geldin.',
      pl: 'Cześć {name}, miło cię znowu widzieć.',
      id: 'Halo {name}, selamat datang kembali.',
      vi: 'Xin chào {name}, mừng bạn quay lại.',
      uk: 'Привіт, {name}, з поверненням.',
      'he-IL': 'שלום {name}, טוב לראות אותך שוב.',
      de: 'Hallo {name}, schön, dass du wieder da bist.',
    }),
    // One branch per CLDR category of the language, `=0` for none
    clicks: t({
      en: '{count, plural, =0 {No clicks yet} one {# click} other {# clicks}}',
      fr: '{count, plural, =0 {Aucun clic pour l’instant} one {# clic} other {# clics}}',
      es: '{count, plural, =0 {Todavía no hay clics} one {# clic} other {# clics}}',
      ru: '{count, plural, =0 {Пока нет кликов} one {# клик} few {# клика} many {# кликов} other {# клика}}',
      ja: '{count, plural, =0 {まだクリックはありません} other {# 回クリック}}',
      ko: '{count, plural, =0 {아직 클릭이 없습니다} other {클릭 #회}}',
      zh: '{count, plural, =0 {还没有点击} other {# 次点击}}',
      ar: '{count, plural, =0 {لا نقرات بعد} one {نقرة واحدة} two {نقرتان} few {# نقرات} many {# نقرة} other {# نقرة}}',
      it: '{count, plural, =0 {Ancora nessun clic} one {# clic} other {# clic}}',
      'en-GB':
        '{count, plural, =0 {No clicks yet} one {# click} other {# clicks}}',
      pt: '{count, plural, =0 {Nenhum clique ainda} one {# clique} other {# cliques}}',
      hi: '{count, plural, =0 {अभी तक कोई क्लिक नहीं} one {# क्लिक} other {# क्लिक}}',
      tr: '{count, plural, =0 {Henüz tıklama yok} one {# tıklama} other {# tıklama}}',
      pl: '{count, plural, =0 {Jeszcze nie ma kliknięć} one {# kliknięcie} few {# kliknięcia} many {# kliknięć} other {# kliknięcia}}',
      id: '{count, plural, =0 {Belum ada klik} other {# klik}}',
      vi: '{count, plural, =0 {Chưa có lượt nhấp nào} other {# lượt nhấp}}',
      uk: '{count, plural, =0 {Поки немає кліків} one {# клік} few {# кліки} many {# кліків} other {# кліка}}',
      'he-IL':
        '{count, plural, =0 {עדיין אין לחיצות} one {לחיצה אחת} two {שתי לחיצות} other {# לחיצות}}',
      de: '{count, plural, =0 {Noch keine Klicks} one {# Klick} other {# Klicks}}',
    }),
    // `{product}` is a slot: `translateSlots` puts a template in its place
    rich: t({
      en: 'Your code stays the same, {product} serves the messages.',
      fr: 'Votre code ne change pas, {product} fournit les messages.',
      es: 'Tu código no cambia, {product} sirve los mensajes.',
      ru: 'Код остаётся прежним, сообщения отдаёт {product}.',
      ja: 'コードはそのまま、メッセージは {product} が提供します。',
      ko: '코드는 그대로, 메시지는 {product}가 제공합니다.',
      zh: '代码保持不变，消息由 {product} 提供。',
      ar: 'يبقى الكود كما هو، و{product} يقدّم الرسائل.',
      it: 'Il codice resta lo stesso, i messaggi li fornisce {product}.',
      'en-GB': 'Your code stays the same, {product} serves the messages.',
      pt: 'Seu código continua igual, o {product} fornece as mensagens.',
      hi: 'आपका कोड वैसा ही रहता है, संदेश {product} देता है।',
      tr: 'Kodunuz aynı kalır, mesajları {product} sunar.',
      pl: 'Kod się nie zmienia, wiadomości dostarcza {product}.',
      id: 'Kode Anda tetap sama, {product} yang menyajikan pesannya.',
      vi: 'Code giữ nguyên, {product} cung cấp các thông điệp.',
      uk: 'Код лишається тим самим, повідомлення віддає {product}.',
      'he-IL': 'הקוד נשאר כמו שהוא, {product} מספק את ההודעות.',
      de: 'Dein Code bleibt gleich, die Texte liefert {product}.',
    }),
  },
} satisfies Dictionary;

export default compatDemoContent;
