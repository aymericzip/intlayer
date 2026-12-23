import { type Dictionary, t } from 'intlayer';

/** Control arm of the `cta-copy` experiment: the default entry. */
const experimentCtaContent = {
  key: 'experiment-cta',

  content: {
    headline: t({
      en: 'Ship your translations faster',
      fr: 'Livrez vos traductions plus vite',
      es: 'Publica tus traducciones más rápido',
      ru: 'Выпускайте переводы быстрее',
      ja: '翻訳をもっと速くリリース',
      ko: '번역을 더 빠르게 출시하세요',
      zh: '更快发布你的翻译',
      ar: 'انشر ترجماتك أسرع',
      it: 'Pubblica le tue traduzioni più in fretta',
      'en-GB': 'Ship your translations faster',
      pt: 'Publique suas traduções mais rápido',
      hi: 'अपने अनुवाद तेज़ी से रिलीज़ करें',
      tr: 'Çevirilerinizi daha hızlı yayınlayın',
      pl: 'Wydawaj tłumaczenia szybciej',
      id: 'Rilis terjemahan Anda lebih cepat',
      vi: 'Phát hành bản dịch nhanh hơn',
      uk: 'Випускайте переклади швидше',
      'he-IL': 'שחררו את התרגומים שלכם מהר יותר',
      de: 'Liefere deine Übersetzungen schneller aus',
    }),
    label: t({
      en: 'Start your free trial',
      fr: 'Démarrer l’essai gratuit',
      es: 'Empieza la prueba gratis',
      ru: 'Начать бесплатный пробный период',
      ja: '無料トライアルを始める',
      ko: '무료 체험 시작',
      zh: '开始免费试用',
      ar: 'ابدأ تجربتك المجانية',
      it: 'Inizia la prova gratuita',
      'en-GB': 'Start your free trial',
      pt: 'Comece seu teste grátis',
      hi: 'अपना फ़्री ट्रायल शुरू करें',
      tr: 'Ücretsiz denemeni başlat',
      pl: 'Rozpocznij darmowy okres próbny',
      id: 'Mulai uji coba gratis',
      vi: 'Bắt đầu dùng thử miễn phí',
      uk: 'Почати безкоштовний пробний період',
      'he-IL': 'התחילו תקופת ניסיון חינם',
      de: 'Kostenlose Testphase starten',
    }),
  },
} satisfies Dictionary;

export default experimentCtaContent;
