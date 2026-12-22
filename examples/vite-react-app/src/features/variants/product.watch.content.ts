import { type Dictionary, t } from 'intlayer';

/** Object variant: resolved when the whole `{ id, category }` object matches. */
const productWatchContent = {
  key: 'product',
  variant: { id: 'watch', category: 'wearables' },

  content: {
    name: t({
      en: 'Running watch',
      fr: 'Montre de course',
      es: 'Reloj para correr',
      ru: 'Часы для бега',
      ja: 'ランニングウォッチ',
      ko: '러닝 워치',
      zh: '跑步手表',
      ar: 'ساعة جري',
      it: 'Orologio da corsa',
      'en-GB': 'Running watch',
      pt: 'Relógio de corrida',
      hi: 'रनिंग वॉच',
      tr: 'Koşu saati',
      pl: 'Zegarek do biegania',
      id: 'Jam lari',
      vi: 'Đồng hồ chạy bộ',
      uk: 'Годинник для бігу',
      'he-IL': 'שעון ריצה',
      de: 'Laufuhr',
    }),
    pitch: t({
      en: 'GPS, heart rate and a week between charges.',
      fr: 'GPS, cardio et une semaine entre deux charges.',
      es: 'GPS, ritmo cardíaco y una semana entre cargas.',
      ru: 'GPS, пульс и неделя без подзарядки.',
      ja: 'GPS、心拍数、1 回の充電で 1 週間。',
      ko: 'GPS, 심박수, 충전 한 번에 일주일.',
      zh: 'GPS、心率，充一次电用一周。',
      ar: 'GPS ونبض القلب وأسبوع بين كل شحنتين.',
      it: 'GPS, frequenza cardiaca e una settimana tra una ricarica e l’altra.',
      'en-GB': 'GPS, heart rate and a week between charges.',
      pt: 'GPS, frequência cardíaca e uma semana entre as cargas.',
      hi: 'GPS, हृदय गति और एक चार्ज में एक हफ़्ता।',
      tr: 'GPS, nabız ve şarjlar arasında bir hafta.',
      pl: 'GPS, tętno i tydzień między ładowaniami.',
      id: 'GPS, detak jantung, dan seminggu sekali isi daya.',
      vi: 'GPS, nhịp tim và một tuần mỗi lần sạc.',
      uk: 'GPS, пульс і тиждень без підзарядки.',
      'he-IL': 'GPS, דופק ושבוע בין טעינה לטעינה.',
      de: 'GPS, Herzfrequenz und eine Woche zwischen zwei Ladungen.',
    }),
    price: 329,
  },
} satisfies Dictionary;

export default productWatchContent;
