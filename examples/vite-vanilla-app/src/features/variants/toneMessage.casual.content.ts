import { type Dictionary, t } from 'intlayer';

/** `casual` variant of `tone-message`, picked by the client's ambient variant (`setVariant`). */
const toneMessageCasualContent = {
  key: 'tone-message',
  variant: 'casual',

  content: {
    greeting: t({
      en: 'Hey! Your report is done 🎉',
      fr: 'Salut ! Ton rapport est prêt 🎉',
      es: '¡Hola! Tu informe está listo 🎉',
      ru: 'Привет! Отчёт готов 🎉',
      ja: 'やあ！レポートができたよ 🎉',
      ko: '안녕! 보고서가 완성됐어 🎉',
      zh: '嘿！你的报告好了 🎉',
      ar: 'مرحبًا! تقريرك جاهز 🎉',
      it: 'Ehi! Il tuo report è pronto 🎉',
      'en-GB': 'Hey! Your report is done 🎉',
      pt: 'Oi! Seu relatório está pronto 🎉',
      hi: 'अरे! तुम्हारी रिपोर्ट तैयार है 🎉',
      tr: 'Selam! Raporun hazır 🎉',
      pl: 'Hej! Twój raport jest gotowy 🎉',
      id: 'Hai! Laporanmu sudah jadi 🎉',
      vi: 'Này! Báo cáo của bạn xong rồi 🎉',
      uk: 'Привіт! Звіт готовий 🎉',
      'he-IL': 'היי! הדוח שלך מוכן 🎉',
      de: 'Hey! Dein Bericht ist fertig 🎉',
    }),
    action: t({
      en: 'Check it out',
      fr: 'Jette un œil',
      es: 'Échale un vistazo',
      ru: 'Посмотреть',
      ja: '見てみる',
      ko: '확인하기',
      zh: '去看看',
      ar: 'ألقِ نظرة',
      it: 'Dagli un’occhiata',
      'en-GB': 'Check it out',
      pt: 'Dar uma olhada',
      hi: 'देखो',
      tr: 'Göz at',
      pl: 'Zobacz',
      id: 'Lihat',
      vi: 'Xem thử',
      uk: 'Переглянути',
      'he-IL': 'תציץ',
      de: 'Schau ihn dir an',
    }),
  },
} satisfies Dictionary;

export default toneMessageCasualContent;
