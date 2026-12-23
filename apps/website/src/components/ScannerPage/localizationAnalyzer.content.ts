import { type Dictionary, t } from 'intlayer';

const localizationAnalyzerContent = {
  key: 'localization-analyzer',
  content: {
    loginToAuditFullSite: t({
      en: 'Log in to Audit Full Site',
      ar: 'سجّل الدخول لتدقيق الموقع بالكامل',
      de: 'Melden Sie sich an, um die gesamte Website zu prüfen',
      'en-GB': 'Log in to Audit Full Site',
      es: 'Inicie sesión para auditar todo el sitio',
      fr: 'Connectez-vous pour auditer tout le site',
      'he-IL': 'התחברו כדי לבצע ביקורת לאתר המלא',
      hi: 'पूरी साइट का ऑडिट करने के लिए लॉग इन करें',
      id: 'Masuk untuk mengaudit seluruh situs',
      it: "Accedi per verificare l'intero sito",
      ja: 'サイト全体を監査するにはログインしてください',
      ko: '전체 사이트 감시를 위해 로그인하세요',
      pl: 'Zaloguj się, aby audytować całą stronę',
      pt: 'Faça login para auditar o site completo',
      ru: 'Войдите, чтобы проверить весь сайт',
      tr: 'Tüm siteyi denetlemek için giriş yapın',
      uk: 'Увійдіть, щоб провести аудит всього сайту',
      vi: 'Đăng nhập để kiểm tra toàn bộ trang web',
      zh: '请登录以审核整个网站',
    }),
  },

  title: 'Localization Analyzer texts',
  description:
    'Localized labels, steps and error messages for the LocalizationAnalyzer component.',
  tags: ['localization', 'analyzer', 'score', 'i18n'],
} satisfies Dictionary;

export default localizationAnalyzerContent;
