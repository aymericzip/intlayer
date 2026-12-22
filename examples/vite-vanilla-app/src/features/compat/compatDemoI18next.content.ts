import { type Dictionary, t } from 'intlayer';

/**
 * Resources of one locale, as in an i18next JSON file: `{{name}}`
 * placeholders and one `clicks_<category>` key per plural form the language
 * uses (`Intl.PluralRules`), plus `clicks_zero` for a count of 0, and a
 * `$t(brand)` nesting.
 */
type DemoResources = {
  greeting: string;
  clicks_zero: string;
  clicks_one?: string;
  clicks_two?: string;
  clicks_few?: string;
  clicks_many?: string;
  clicks_other: string;
  rich: string;
  /** Reused by `$t(brand)`. */
  brand: string;
  poweredBy: string;
};

/**
 * The same messages in the i18next syntax, read by `i18next.getFixedT()`. One object
 * per locale, like `locales/<locale>/translation.json`. `format: 'i18next'`
 * converts them to Intlayer nodes at build time.
 */
const compatDemoI18nextContent = {
  key: 'compat-demo-i18next',
  format: 'i18next',

  content: t<DemoResources>({
    en: {
      greeting: 'Hello {{name}}, welcome back.',
      clicks_zero: 'No clicks yet',
      clicks_one: '{{count}} click',
      clicks_other: '{{count}} clicks',
      rich: 'Your code stays the same, <bold>Intlayer</bold> serves the messages.',
      brand: 'Intlayer',
      poweredBy: 'Messages served by $t(brand)',
    },
    fr: {
      greeting: 'Bonjour {{name}}, ravi de vous revoir.',
      clicks_zero: 'Aucun clic pour l’instant',
      clicks_one: '{{count}} clic',
      clicks_other: '{{count}} clics',
      rich: 'Votre code ne change pas, <bold>Intlayer</bold> fournit les messages.',
      brand: 'Intlayer',
      poweredBy: 'Messages fournis par $t(brand)',
    },
    es: {
      greeting: 'Hola {{name}}, qué bueno verte de nuevo.',
      clicks_zero: 'Todavía no hay clics',
      clicks_one: '{{count}} clic',
      clicks_other: '{{count}} clics',
      rich: 'Tu código no cambia, <bold>Intlayer</bold> sirve los mensajes.',
      brand: 'Intlayer',
      poweredBy: 'Mensajes servidos por $t(brand)',
    },
    ru: {
      greeting: 'Привет, {{name}}, с возвращением.',
      clicks_zero: 'Пока нет кликов',
      clicks_one: '{{count}} клик',
      clicks_few: '{{count}} клика',
      clicks_many: '{{count}} кликов',
      clicks_other: '{{count}} клика',
      rich: 'Код остаётся прежним, сообщения отдаёт <bold>Intlayer</bold>.',
      brand: 'Intlayer',
      poweredBy: 'Сообщения отдаёт $t(brand)',
    },
    ja: {
      greeting: '{{name}} さん、おかえりなさい。',
      clicks_zero: 'まだクリックはありません',
      clicks_other: '{{count}} 回クリック',
      rich: 'コードはそのまま、メッセージは <bold>Intlayer</bold> が提供します。',
      brand: 'Intlayer',
      poweredBy: 'メッセージの提供元: $t(brand)',
    },
    ko: {
      greeting: '{{name}} 님, 다시 오신 걸 환영합니다.',
      clicks_zero: '아직 클릭이 없습니다',
      clicks_other: '클릭 {{count}}회',
      rich: '코드는 그대로, 메시지는 <bold>Intlayer</bold>가 제공합니다.',
      brand: 'Intlayer',
      poweredBy: '메시지 제공: $t(brand)',
    },
    zh: {
      greeting: '{{name}}，欢迎回来。',
      clicks_zero: '还没有点击',
      clicks_other: '{{count}} 次点击',
      rich: '代码保持不变，消息由 <bold>Intlayer</bold> 提供。',
      brand: 'Intlayer',
      poweredBy: '消息由 $t(brand) 提供',
    },
    ar: {
      greeting: 'مرحبًا {{name}}، أهلًا بعودتك.',
      clicks_zero: 'لا نقرات بعد',
      clicks_one: 'نقرة واحدة',
      clicks_two: 'نقرتان',
      clicks_few: '{{count}} نقرات',
      clicks_many: '{{count}} نقرة',
      clicks_other: '{{count}} نقرة',
      rich: 'يبقى الكود كما هو، و<bold>Intlayer</bold> يقدّم الرسائل.',
      brand: 'Intlayer',
      poweredBy: 'الرسائل يقدّمها $t(brand)',
    },
    it: {
      greeting: 'Ciao {{name}}, che piacere rivederti.',
      clicks_zero: 'Ancora nessun clic',
      clicks_one: '{{count}} clic',
      clicks_other: '{{count}} clic',
      rich: 'Il codice resta lo stesso, i messaggi li fornisce <bold>Intlayer</bold>.',
      brand: 'Intlayer',
      poweredBy: 'Messaggi forniti da $t(brand)',
    },
    'en-GB': {
      greeting: 'Hello {{name}}, welcome back.',
      clicks_zero: 'No clicks yet',
      clicks_one: '{{count}} click',
      clicks_other: '{{count}} clicks',
      rich: 'Your code stays the same, <bold>Intlayer</bold> serves the messages.',
      brand: 'Intlayer',
      poweredBy: 'Messages served by $t(brand)',
    },
    pt: {
      greeting: 'Olá {{name}}, que bom ver você de novo.',
      clicks_zero: 'Nenhum clique ainda',
      clicks_one: '{{count}} clique',
      clicks_other: '{{count}} cliques',
      rich: 'Seu código continua igual, o <bold>Intlayer</bold> fornece as mensagens.',
      brand: 'Intlayer',
      poweredBy: 'Mensagens fornecidas pelo $t(brand)',
    },
    hi: {
      greeting: 'नमस्ते {{name}}, फिर से स्वागत है।',
      clicks_zero: 'अभी तक कोई क्लिक नहीं',
      clicks_one: '{{count}} क्लिक',
      clicks_other: '{{count}} क्लिक',
      rich: 'आपका कोड वैसा ही रहता है, संदेश <bold>Intlayer</bold> देता है।',
      brand: 'Intlayer',
      poweredBy: 'संदेश $t(brand) देता है',
    },
    tr: {
      greeting: 'Merhaba {{name}}, tekrar hoş geldin.',
      clicks_zero: 'Henüz tıklama yok',
      clicks_one: '{{count}} tıklama',
      clicks_other: '{{count}} tıklama',
      rich: 'Kodunuz aynı kalır, mesajları <bold>Intlayer</bold> sunar.',
      brand: 'Intlayer',
      poweredBy: 'Mesajları $t(brand) sunar',
    },
    pl: {
      greeting: 'Cześć {{name}}, miło cię znowu widzieć.',
      clicks_zero: 'Jeszcze nie ma kliknięć',
      clicks_one: '{{count}} kliknięcie',
      clicks_few: '{{count}} kliknięcia',
      clicks_many: '{{count}} kliknięć',
      clicks_other: '{{count}} kliknięcia',
      rich: 'Kod się nie zmienia, wiadomości dostarcza <bold>Intlayer</bold>.',
      brand: 'Intlayer',
      poweredBy: 'Wiadomości dostarcza $t(brand)',
    },
    id: {
      greeting: 'Halo {{name}}, selamat datang kembali.',
      clicks_zero: 'Belum ada klik',
      clicks_other: '{{count}} klik',
      rich: 'Kode Anda tetap sama, <bold>Intlayer</bold> yang menyajikan pesannya.',
      brand: 'Intlayer',
      poweredBy: 'Pesan disajikan oleh $t(brand)',
    },
    vi: {
      greeting: 'Xin chào {{name}}, mừng bạn quay lại.',
      clicks_zero: 'Chưa có lượt nhấp nào',
      clicks_other: '{{count}} lượt nhấp',
      rich: 'Code giữ nguyên, <bold>Intlayer</bold> cung cấp các thông điệp.',
      brand: 'Intlayer',
      poweredBy: 'Thông điệp do $t(brand) cung cấp',
    },
    uk: {
      greeting: 'Привіт, {{name}}, з поверненням.',
      clicks_zero: 'Поки немає кліків',
      clicks_one: '{{count}} клік',
      clicks_few: '{{count}} кліки',
      clicks_many: '{{count}} кліків',
      clicks_other: '{{count}} кліка',
      rich: 'Код лишається тим самим, повідомлення віддає <bold>Intlayer</bold>.',
      brand: 'Intlayer',
      poweredBy: 'Повідомлення віддає $t(brand)',
    },
    'he-IL': {
      greeting: 'שלום {{name}}, טוב לראות אותך שוב.',
      clicks_zero: 'עדיין אין לחיצות',
      clicks_one: 'לחיצה אחת',
      clicks_two: 'שתי לחיצות',
      clicks_other: '{{count}} לחיצות',
      rich: 'הקוד נשאר כמו שהוא, <bold>Intlayer</bold> מספק את ההודעות.',
      brand: 'Intlayer',
      poweredBy: 'ההודעות מגיעות מ-$t(brand)',
    },
    de: {
      greeting: 'Hallo {{name}}, schön, dass du wieder da bist.',
      clicks_zero: 'Noch keine Klicks',
      clicks_one: '{{count}} Klick',
      clicks_other: '{{count}} Klicks',
      rich: 'Dein Code bleibt gleich, die Texte liefert <bold>Intlayer</bold>.',
      brand: 'Intlayer',
      poweredBy: 'Texte geliefert von $t(brand)',
    },
  }),
} satisfies Dictionary;

export default compatDemoI18nextContent;
