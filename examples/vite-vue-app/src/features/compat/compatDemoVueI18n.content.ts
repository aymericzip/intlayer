import { type Dictionary, t } from 'intlayer';

/**
 * Messages in the vue-i18n syntax: `{name}` placeholders, plural forms split
 * by `|` and `{product}` filled by a slot of `<i18n-t>`. `format: 'vue-i18n'`
 * converts them to Intlayer nodes at build time.
 */
const compatDemoVueI18nContent = {
  key: 'compat-demo-vue-i18n',
  format: 'vue-i18n',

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
    // The zero form, then one form per CLDR category of the language, in the
    // order one, two, few, many, other: `pluralRules.ts` picks the form
    clicks: t({
      en: 'No clicks yet | {count} click | {count} clicks',
      fr: 'Aucun clic pour l’instant | {count} clic | {count} clics',
      es: 'Todavía no hay clics | {count} clic | {count} clics',
      ru: 'Пока нет кликов | {count} клик | {count} клика | {count} кликов | {count} клика',
      ja: 'まだクリックはありません | {count} 回クリック',
      ko: '아직 클릭이 없습니다 | 클릭 {count}회',
      zh: '还没有点击 | {count} 次点击',
      ar: 'لا نقرات بعد | نقرة واحدة | نقرتان | {count} نقرات | {count} نقرة | {count} نقرة',
      it: 'Ancora nessun clic | {count} clic | {count} clic',
      'en-GB': 'No clicks yet | {count} click | {count} clicks',
      pt: 'Nenhum clique ainda | {count} clique | {count} cliques',
      hi: 'अभी तक कोई क्लिक नहीं | {count} क्लिक | {count} क्लिक',
      tr: 'Henüz tıklama yok | {count} tıklama | {count} tıklama',
      pl: 'Jeszcze nie ma kliknięć | {count} kliknięcie | {count} kliknięcia | {count} kliknięć | {count} kliknięcia',
      id: 'Belum ada klik | {count} klik',
      vi: 'Chưa có lượt nhấp nào | {count} lượt nhấp',
      uk: 'Поки немає кліків | {count} клік | {count} кліки | {count} кліків | {count} кліка',
      'he-IL': 'עדיין אין לחיצות | לחיצה אחת | שתי לחיצות | {count} לחיצות',
      de: 'Noch keine Klicks | {count} Klick | {count} Klicks',
    }),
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

export default compatDemoVueI18nContent;
