import { type Dictionary, insert, t } from 'intlayer';

const pushDictionariesButtonContent = {
  key: 'push-dictionaries-button',
  content: {
    label: insert(
      t({
        en: 'Push the {{count}} dictionaries to Intlayer Studio',
        'en-GB': 'Push the {{count}} dictionaries to Intlayer Studio',
        fr: 'Envoyer les {{count}} dictionnaires vers Intlayer Studio',
        es: 'Enviar los {{count}} diccionarios a Intlayer Studio',
        de: 'Die {{count}} Wörterbücher an Intlayer Studio senden',
        it: 'Invia i {{count}} dizionari a Intlayer Studio',
        pt: 'Enviar os {{count}} dicionários para o Intlayer Studio',
        ru: 'Отправить {{count}} словарей в Intlayer Studio',
        ja: '{{count}} 件の辞書を Intlayer Studio にプッシュ',
        ko: '{{count}}개의 사전을 Intlayer Studio에 푸시',
        zh: '将 {{count}} 个字典推送到 Intlayer Studio',
        ar: 'إرسال {{count}} قواميس إلى Intlayer Studio',
        'he-IL': 'דחיפת {{count}} המילונים ל-Intlayer Studio',
        hi: '{{count}} शब्दकोशों को Intlayer Studio पर भेजें',
        tr: '{{count}} sözlüğü Intlayer Studio’ya gönder',
      })
    ),
    missingCount: insert(
      t({
        en: '{{count}} not in Intlayer Studio yet',
        'en-GB': '{{count}} not in Intlayer Studio yet',
        fr: '{{count}} absents d’Intlayer Studio',
        es: '{{count}} aún no están en Intlayer Studio',
        de: '{{count}} noch nicht in Intlayer Studio',
        it: '{{count}} non ancora in Intlayer Studio',
        pt: '{{count}} ainda não estão no Intlayer Studio',
        ru: 'Ещё нет в Intlayer Studio: {{count}}',
        ja: 'Intlayer Studio 未登録: {{count}} 件',
        ko: 'Intlayer Studio에 아직 없음: {{count}}개',
        zh: '{{count}} 个尚未在 Intlayer Studio 中',
        ar: '{{count}} غير موجودة في Intlayer Studio بعد',
        'he-IL': '{{count}} עדיין לא ב-Intlayer Studio',
        hi: '{{count}} अभी Intlayer Studio में नहीं हैं',
        tr: '{{count}} henüz Intlayer Studio’da yok',
      })
    ),
    awaitingLogin: t({
      en: 'Sign in to Intlayer Studio in the opened tab, the push starts right after.',
      'en-GB':
        'Sign in to Intlayer Studio in the opened tab, the push starts right after.',
      fr: 'Connectez-vous à Intlayer Studio dans l’onglet ouvert, l’envoi démarre juste après.',
      es: 'Inicia sesión en Intlayer Studio en la pestaña abierta, el envío empieza justo después.',
      de: 'Melden Sie sich im geöffneten Tab bei Intlayer Studio an, danach startet das Senden.',
      it: 'Accedi a Intlayer Studio nella scheda aperta, l’invio parte subito dopo.',
      pt: 'Entre no Intlayer Studio na aba aberta, o envio começa logo em seguida.',
      ru: 'Войдите в Intlayer Studio в открывшейся вкладке, отправка начнётся сразу после.',
      ja: '開いたタブで Intlayer Studio にサインインすると、すぐにプッシュが始まります。',
      ko: '열린 탭에서 Intlayer Studio에 로그인하면 바로 푸시가 시작됩니다.',
      zh: '请在打开的标签页中登录 Intlayer Studio，随后将立即开始推送。',
      ar: 'سجّل الدخول إلى Intlayer Studio في التبويب المفتوح، ويبدأ الإرسال مباشرة بعد ذلك.',
      'he-IL':
        'התחברו ל-Intlayer Studio בכרטיסייה שנפתחה, והדחיפה תתחיל מיד לאחר מכן.',
      hi: 'खुले टैब में Intlayer Studio में साइन इन करें, उसके तुरंत बाद भेजना शुरू होगा।',
      tr: 'Açılan sekmede Intlayer Studio’ya giriş yapın, gönderim hemen ardından başlar.',
    }),
  },
} satisfies Dictionary;

export default pushDictionariesButtonContent;
