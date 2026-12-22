import { type Dictionary, t } from 'intlayer';

/** Tested arm of the `cta-copy` experiment, served when the flag is `urgent`. */
const experimentCtaUrgentContent = {
  key: 'experiment-cta',
  variant: 'urgent',

  content: {
    headline: t({
      en: 'Only 3 spots left this month',
      fr: 'Plus que 3 places ce mois-ci',
      es: 'Solo quedan 3 plazas este mes',
      ru: 'В этом месяце осталось всего 3 места',
      ja: '今月の残りはあと 3 枠',
      ko: '이번 달 남은 자리 3개',
      zh: '本月仅剩 3 个名额',
      ar: 'بقيت 3 أماكن فقط هذا الشهر',
      it: 'Solo 3 posti rimasti questo mese',
      'en-GB': 'Only 3 spots left this month',
      pt: 'Só restam 3 vagas este mês',
      hi: 'इस महीने सिर्फ़ 3 जगहें बची हैं',
      tr: 'Bu ay yalnızca 3 yer kaldı',
      pl: 'W tym miesiącu zostały tylko 3 miejsca',
      id: 'Hanya tersisa 3 tempat bulan ini',
      vi: 'Chỉ còn 3 chỗ trong tháng này',
      uk: 'Цього місяця лишилося лише 3 місця',
      'he-IL': 'נשארו רק 3 מקומות החודש',
      de: 'Nur noch 3 Plätze diesen Monat',
    }),
    label: t({
      en: 'Claim your spot now',
      fr: 'Réservez votre place maintenant',
      es: 'Reserva tu plaza ahora',
      ru: 'Займите место сейчас',
      ja: '今すぐ申し込む',
      ko: '지금 자리 확보하기',
      zh: '立即抢占名额',
      ar: 'احجز مكانك الآن',
      it: 'Prenota subito il tuo posto',
      'en-GB': 'Claim your spot now',
      pt: 'Garanta sua vaga agora',
      hi: 'अभी अपनी जगह पक्की करें',
      tr: 'Yerini hemen ayırt',
      pl: 'Zajmij miejsce teraz',
      id: 'Amankan tempat Anda sekarang',
      vi: 'Giữ chỗ ngay',
      uk: 'Займіть місце зараз',
      'he-IL': 'שריינו מקום עכשיו',
      de: 'Sichere dir jetzt deinen Platz',
    }),
  },
} satisfies Dictionary;

export default experimentCtaUrgentContent;
