import { type Dictionary, t } from 'intlayer';

const analyticsMetadataContent = {
  key: 'analytics-metadata',
  title: 'Analytics landing metadata',
  description:
    'SEO title, description and keywords of the analytics landing page.',
  tags: ['metadata', 'seo', 'analytics'],
  content: {
    title: t({
      en: 'Analytics for multilingual apps | Intlayer',
      fr: 'Analytique pour les applications multilingues | Intlayer',
      es: 'Analítica para aplicaciones multilingües | Intlayer',
      de: 'Analytics für mehrsprachige Apps | Intlayer',
      it: 'Analisi per app multilingue | Intlayer',
      pt: 'Análise para aplicativos multilíngues | Intlayer',
      ru: 'Аналитика для многоязычных приложений | Intlayer',
      uk: 'Аналітика для багатомовних застосунків | Intlayer',
      pl: 'Analityka dla aplikacji wielojęzycznych | Intlayer',
      tr: 'Çok dilli uygulamalar için analitik | Intlayer',
      id: 'Analitik untuk aplikasi multibahasa | Intlayer',
      vi: 'Phân tích cho ứng dụng đa ngôn ngữ | Intlayer',
      ja: '多言語アプリのためのアクセス解析 | Intlayer',
      ko: '다국어 앱을 위한 분석 | Intlayer',
      zh: '面向多语言应用的分析 | Intlayer',
      ar: 'تحليلات للتطبيقات متعددة اللغات | Intlayer',
      'he-IL': 'אנליטיקה לאפליקציות רב־לשוניות | Intlayer',
      hi: 'बहुभाषी ऐप्स के लिए एनालिटिक्स | Intlayer',
      'en-GB': 'Analytics for multilingual apps | Intlayer',
    }),
    description: t({
      en: 'Discover where your users come from, trace their journeys, and decide which markets and languages to invest in with Intlayer Analytics.',
      fr: 'Découvrez d’où viennent vos utilisateurs, suivez leurs parcours et choisissez les marchés et les langues à privilégier avec Intlayer Analytics.',
      es: 'Descubre de dónde vienen tus usuarios, sigue sus recorridos y decide en qué mercados e idiomas invertir con Intlayer Analytics.',
      de: 'Erfahre, woher deine Nutzer kommen, verfolge ihre Wege und entscheide mit Intlayer Analytics, in welche Märkte und Sprachen du investierst.',
      it: 'Scopri da dove arrivano gli utenti, segui i loro percorsi e scegli in quali mercati e lingue investire con Intlayer Analytics.',
      pt: 'Descubra de onde vêm seus usuários, acompanhe seus percursos e decida em quais mercados e idiomas investir com Intlayer Analytics.',
      ru: 'Узнайте, откуда приходят пользователи, изучайте их пути и выбирайте рынки и языки для инвестиций с Intlayer Analytics.',
      uk: 'Дізнайтеся, звідки приходять користувачі, відстежуйте їхні шляхи та обирайте ринки й мови для інвестицій з Intlayer Analytics.',
      pl: 'Dowiedz się, skąd pochodzą użytkownicy, śledź ich ścieżki i wybierz rynki oraz języki, w które warto inwestować, z Intlayer Analytics.',
      tr: 'Intlayer Analytics ile kullanıcılarınızın nereden geldiğini keşfedin, yolculuklarını izleyin ve yatırım yapacağınız pazarları ve dilleri seçin.',
      id: 'Temukan asal pengguna, telusuri perjalanan mereka, dan tentukan pasar serta bahasa yang perlu diprioritaskan dengan Intlayer Analytics.',
      vi: 'Khám phá người dùng đến từ đâu, theo dõi hành trình của họ và chọn thị trường cùng ngôn ngữ để đầu tư với Intlayer Analytics.',
      ja: 'Intlayer Analyticsでユーザーがどこから来たかを把握し、行動経路を追跡して、投資すべき市場と言語を見つけましょう。',
      ko: 'Intlayer Analytics로 사용자가 어디에서 오는지 파악하고 이동 경로를 추적하여 투자할 시장과 언어를 결정하세요.',
      zh: '使用 Intlayer Analytics 了解用户来自哪里，追踪用户旅程，确定值得投入的市场和语言。',
      ar: 'اكتشف من أين يأتي مستخدموك، وتتبع رحلاتهم، وحدد الأسواق واللغات التي تستثمر فيها باستخدام Intlayer Analytics.',
      'he-IL':
        'גלו מאין מגיעים המשתמשים, עקבו אחר המסעות שלהם ובחרו באילו שווקים ושפות להשקיע עם Intlayer Analytics.',
      hi: 'Intlayer Analytics से जानें कि उपयोगकर्ता कहाँ से आते हैं, उनकी यात्रा का पता लगाएँ और तय करें कि किन बाज़ारों और भाषाओं में निवेश करना है।',
      'en-GB':
        'Discover where your users come from, trace their journeys, and decide which markets and languages to invest in with Intlayer Analytics.',
    }),
    keywords: [
      'Multilingual analytics',
      'i18n analytics',
      'Localization analytics',
      'Content analytics',
      'Open source analytics',
      'Self-hosted analytics',
      'useTracker',
    ],
  },
} satisfies Dictionary;

export default analyticsMetadataContent;
