import { type Dictionary, t } from 'intlayer';

const studioMetadata = {
  key: 'studio-metadata',
  content: {
    description: t({
      en: 'Edit translations in the multilingual CMS, manage database records and track site traffic in Intlayer Studio.',
      ar: 'استخدم نظام إدارة المحتوى متعدد اللغات في Intlayer Studio لتعديل الترجمات وإدارة سجلات قاعدة البيانات ومتابعة كيفية استخدام الزوار لموقعك.',
      de: 'Bearbeiten Sie Übersetzungen im mehrsprachigen CMS von Intlayer Studio, verwalten Sie Datenbankeinträge und analysieren Sie die Nutzung Ihrer Website.',
      'en-GB':
        'Edit translations in the multilingual CMS, manage database records and track site traffic in Intlayer Studio.',
      es: 'Usa el CMS multilingüe de Intlayer Studio para editar traducciones, gestionar registros de la base de datos y analizar las visitas a tu sitio.',
      fr: 'Modifiez vos traductions dans le CMS multilingue d’Intlayer Studio, gérez les données de vos tables et suivez la fréquentation de votre site.',
      'he-IL':
        'במערכת ניהול התוכן הרב־לשונית של Intlayer Studio אפשר לערוך תרגומים, לנהל רשומות במסד הנתונים ולראות איך המבקרים משתמשים באתר.',
      hi: 'Intlayer Studio के बहुभाषी CMS में अनुवाद संपादित करें, डेटाबेस रिकॉर्ड प्रबंधित करें और देखें कि लोग आपकी साइट का उपयोग कैसे करते हैं।',
      id: 'Edit terjemahan di CMS multibahasa Intlayer Studio, kelola data di tabel, dan lihat cara pengunjung menggunakan situs Anda.',
      it: 'Modifica le traduzioni nel CMS multilingue di Intlayer Studio, gestisci i record del database e analizza le visite al tuo sito.',
      ja: 'Intlayer Studio の多言語 CMS で翻訳を編集し、データベースのレコードを管理して、サイトの利用状況を確認できます。',
      ko: 'Intlayer Studio의 다국어 CMS에서 번역을 편집하고 데이터베이스 레코드를 관리하며 방문자가 사이트를 어떻게 이용하는지 확인하세요.',
      pl: 'Edytuj tłumaczenia w wielojęzycznym systemie CMS w Intlayer Studio, zarządzaj rekordami w bazie danych i analizuj ruch na stronie.',
      pt: 'Edite traduções no CMS multilíngue do Intlayer Studio, gerencie registros do banco de dados e acompanhe as visitas ao seu site.',
      ru: 'Редактируйте переводы в многоязычной CMS в Intlayer Studio, управляйте записями базы данных и анализируйте посещаемость сайта.',
      tr: 'Intlayer Studio’nun çok dilli içerik yönetim sistemiyle çevirileri düzenleyin, veritabanı kayıtlarını yönetin ve sitenizin trafiğini takip edin.',
      uk: 'Редагуйте переклади в багатомовній CMS в Intlayer Studio, керуйте записами бази даних і аналізуйте відвідуваність сайту.',
      vi: 'Chỉnh sửa bản dịch trong CMS đa ngôn ngữ của Intlayer Studio, quản lý bản ghi cơ sở dữ liệu và theo dõi lưu lượng truy cập trang web.',
      zh: '在 Intlayer Studio 的多语言 CMS 中编辑翻译，管理数据库记录，并查看网站访问情况。',
    }),
    keywords: [
      'Intlayer Studio',
      'multilingual CMS',
      'i18n',
      'translation management',
      'database',
      'analytics',
      'feature flags',
    ],
    title: t({
      en: 'Intlayer Studio | Translations, databases and analytics',
      ar: 'Intlayer Studio | الترجمات وقواعد البيانات والتحليلات',
      de: 'Intlayer Studio | Übersetzungen, Datenbanken und Analysen',
      'en-GB': 'Intlayer Studio | Translations, databases and analytics',
      es: 'Intlayer Studio | Traducciones, bases de datos y análisis',
      fr: 'Intlayer Studio | Traductions, bases de données et analytique',
      'he-IL': 'Intlayer Studio | תרגומים, מסדי נתונים וניתוח נתונים',
      hi: 'Intlayer Studio | अनुवाद, डेटाबेस और विश्लेषण',
      id: 'Intlayer Studio | Terjemahan, basis data, dan analitik',
      it: 'Intlayer Studio | Traduzioni, database e analisi',
      ja: 'Intlayer Studio | 翻訳、データベース、分析',
      ko: 'Intlayer Studio | 번역, 데이터베이스 및 분석',
      pl: 'Intlayer Studio | Tłumaczenia, bazy danych i analityka',
      pt: 'Intlayer Studio | Traduções, bancos de dados e análises',
      ru: 'Intlayer Studio | Переводы, базы данных и аналитика',
      tr: 'Intlayer Studio | Çeviriler, veritabanları ve analizler',
      uk: 'Intlayer Studio | Переклади, бази даних і аналітика',
      vi: 'Intlayer Studio | Bản dịch, cơ sở dữ liệu và phân tích',
      zh: 'Intlayer Studio | 翻译、数据库与分析',
    }),
  },
  title: 'Intlayer Studio landing page metadata',
  tags: ['studio', 'metadata'],
} satisfies Dictionary;

export default studioMetadata;
