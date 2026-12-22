import { type Dictionary, t } from 'intlayer';

const metadataContent = {
  key: 'locale-metadata',
  content: {
    description: t({
      en: 'Manage translations and databases, and track project analytics in Intlayer Studio.',
      ar: 'أدِر الترجمات وقواعد البيانات وتابع تحليلات مشاريعك في Intlayer Studio.',
      de: 'Verwalten Sie Übersetzungen und Datenbanken und verfolgen Sie Ihre Projektstatistiken in Intlayer Studio.',
      'en-GB':
        'Manage translations and databases, and track project analytics in Intlayer Studio.',
      es: 'Gestiona traducciones y bases de datos y consulta las estadísticas de tus proyectos en Intlayer Studio.',
      fr: 'Gérez vos traductions et vos bases de données et consultez les statistiques de vos projets dans Intlayer Studio.',
      'he-IL':
        'נהלו תרגומים ומסדי נתונים ועקבו אחר נתוני השימוש בפרויקטים שלכם ב־Intlayer Studio.',
      hi: 'Intlayer Studio में अनुवाद और डेटाबेस प्रबंधित करें और अपने प्रोजेक्ट के आँकड़े देखें।',
      id: 'Kelola terjemahan dan basis data serta pantau analitik proyek di Intlayer Studio.',
      it: 'Gestisci traduzioni e database e consulta le statistiche dei tuoi progetti in Intlayer Studio.',
      ja: 'Intlayer Studio で翻訳とデータベースを管理し、プロジェクトの分析データを確認できます。',
      ko: 'Intlayer Studio에서 번역과 데이터베이스를 관리하고 프로젝트 분석 데이터를 확인하세요.',
      pl: 'Zarządzaj tłumaczeniami i bazami danych oraz śledź statystyki projektów w Intlayer Studio.',
      pt: 'Gerencie traduções e bancos de dados e acompanhe as estatísticas dos seus projetos no Intlayer Studio.',
      ru: 'Управляйте переводами и базами данных и отслеживайте статистику проектов в Intlayer Studio.',
      tr: 'Intlayer Studio’da çevirileri ve veritabanlarını yönetin, proje istatistiklerini takip edin.',
      uk: 'Керуйте перекладами й базами даних і відстежуйте статистику проєктів в Intlayer Studio.',
      vi: 'Quản lý bản dịch, cơ sở dữ liệu và theo dõi số liệu phân tích dự án trong Intlayer Studio.',
      zh: '在 Intlayer Studio 中管理翻译和数据库，查看项目分析数据。',
    }),
    keywords: ['Intlayer Studio', 'i18n', 'Studio', 'Database', 'Analytics'],
    title: 'Intlayer Studio',
  },
  title: 'Intlayer Studio metadata',
  description: 'Default page title and description for Intlayer Studio.',
  tags: ['metadata', 'studio'],
} satisfies Dictionary;

export default metadataContent;
