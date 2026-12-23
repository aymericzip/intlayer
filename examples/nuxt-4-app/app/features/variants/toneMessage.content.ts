import { type Dictionary, t } from 'intlayer';

/** Default (formal) entry of `tone-message`, read when no variant applies. */
const toneMessageFormalContent = {
  key: 'tone-message',

  content: {
    greeting: t({
      en: 'Good afternoon. Your report is ready for review.',
      fr: 'Bonjour. Votre rapport est prêt à être consulté.',
      es: 'Buenas tardes. Su informe está listo para revisión.',
      ru: 'Добрый день. Ваш отчёт готов к проверке.',
      ja: 'こんにちは。レポートの確認準備が整いました。',
      ko: '안녕하세요. 보고서 검토 준비가 완료되었습니다.',
      zh: '下午好。您的报告已可供审阅。',
      ar: 'مساء الخير. تقريركم جاهز للمراجعة.',
      it: 'Buon pomeriggio. Il suo report è pronto per la revisione.',
      'en-GB': 'Good afternoon. Your report is ready for review.',
      pt: 'Boa tarde. Seu relatório está pronto para revisão.',
      hi: 'नमस्कार। आपकी रिपोर्ट समीक्षा के लिए तैयार है।',
      tr: 'İyi günler. Raporunuz incelemeye hazır.',
      pl: 'Dzień dobry. Pana/Pani raport jest gotowy do przeglądu.',
      id: 'Selamat siang. Laporan Anda siap ditinjau.',
      vi: 'Chào buổi chiều. Báo cáo của quý vị đã sẵn sàng để xem xét.',
      uk: 'Добрий день. Ваш звіт готовий до перевірки.',
      'he-IL': 'צהריים טובים. הדוח שלכם מוכן לבדיקה.',
      de: 'Guten Tag. Ihr Bericht ist zur Prüfung bereit.',
    }),
    action: t({
      en: 'View the report',
      fr: 'Consulter le rapport',
      es: 'Ver el informe',
      ru: 'Открыть отчёт',
      ja: 'レポートを表示',
      ko: '보고서 보기',
      zh: '查看报告',
      ar: 'عرض التقرير',
      it: 'Visualizza il report',
      'en-GB': 'View the report',
      pt: 'Ver o relatório',
      hi: 'रिपोर्ट देखें',
      tr: 'Raporu görüntüle',
      pl: 'Zobacz raport',
      id: 'Lihat laporan',
      vi: 'Xem báo cáo',
      uk: 'Відкрити звіт',
      'he-IL': 'צפייה בדוח',
      de: 'Bericht ansehen',
    }),
  },
} satisfies Dictionary;

export default toneMessageFormalContent;
