import { type Dictionary, t } from 'intlayer';

/** Object variant: resolved when the whole `{ id, category }` object matches. */
const productHeadphonesContent = {
  key: 'product',
  variant: { id: 'headphones', category: 'audio' },

  content: {
    name: t({
      en: 'Studio headphones',
      fr: 'Casque studio',
      es: 'Auriculares de estudio',
      ru: 'Студийные наушники',
      ja: 'スタジオヘッドホン',
      ko: '스튜디오 헤드폰',
      zh: '录音室耳机',
      ar: 'سماعات استوديو',
      it: 'Cuffie da studio',
      'en-GB': 'Studio headphones',
      pt: 'Fones de estúdio',
      hi: 'स्टूडियो हेडफ़ोन',
      tr: 'Stüdyo kulaklığı',
      pl: 'Słuchawki studyjne',
      id: 'Headphone studio',
      vi: 'Tai nghe phòng thu',
      uk: 'Студійні навушники',
      'he-IL': 'אוזניות אולפן',
      de: 'Studio-Kopfhörer',
    }),
    pitch: t({
      en: 'Noise cancelling, 40 hours of battery.',
      fr: 'Réduction de bruit, 40 heures d’autonomie.',
      es: 'Cancelación de ruido, 40 horas de batería.',
      ru: 'Шумоподавление, 40 часов работы от батареи.',
      ja: 'ノイズキャンセリング、バッテリー 40 時間。',
      ko: '노이즈 캔슬링, 배터리 40시간.',
      zh: '主动降噪，40 小时续航。',
      ar: 'إلغاء الضوضاء، وبطارية تدوم 40 ساعة.',
      it: 'Cancellazione del rumore, 40 ore di batteria.',
      'en-GB': 'Noise cancelling, 40 hours of battery.',
      pt: 'Cancelamento de ruído, 40 horas de bateria.',
      hi: 'नॉइज़ कैंसलिंग, 40 घंटे की बैटरी।',
      tr: 'Gürültü engelleme, 40 saat pil.',
      pl: 'Redukcja szumów, 40 godzin na baterii.',
      id: 'Peredam bising, baterai 40 jam.',
      vi: 'Chống ồn, pin 40 giờ.',
      uk: 'Шумозаглушення, 40 годин роботи від батареї.',
      'he-IL': 'סינון רעשים, 40 שעות סוללה.',
      de: 'Geräuschunterdrückung, 40 Stunden Akku.',
    }),
    price: 249,
  },
} satisfies Dictionary;

export default productHeadphonesContent;
