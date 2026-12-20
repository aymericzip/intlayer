import { type Dictionary, t } from 'intlayer';

const dashboardContent = {
  key: 'dashboard-page',
  content: {
    metadata: {
      description: t({
        en: 'Access Intlayer Studio to manage your projects, translations, and content. Your central hub for internationalization management.',
        ar: 'قم بالوصول إلى Intlayer Studio لإدارة مشاريعك وترجماتك ومحتواك. مركزك المركزي لإدارة التدويل (i18n).',
        de: 'Greifen Sie auf Intlayer Studio zu, um Ihre Projekte, Übersetzungen und Inhalte zu verwalten. Ihr zentraler Knotenpunkt für das Internationalisierungsmanagement.',
        'en-GB':
          'Access Intlayer Studio to manage your projects, translations, and content. Your central hub for internationalisation management.',
        es: 'Accede a Intlayer Studio para gestionar tus proyectos, traducciones y contenido. Tu centro neurálgico para la gestión de la internacionalización.',
        fr: 'Accédez à Intlayer Studio pour gérer vos projets, vos traductions et votre contenu. Votre centre névralgique pour la gestion de l’internationalisation.',
        'he-IL':
          'גשו ל־Intlayer Studio כדי לנהל את הפרויקטים, התרגומים והתוכן שלכם. המרכז שלכם לניהול בינאום.',
        hi: 'अपने प्रोजेक्ट, अनुवाद और सामग्री प्रबंधित करने के लिए Intlayer Studio तक पहुंचें। अंतर्राष्ट्रीयकरण प्रबंधन के लिए आपका केंद्रीय केंद्र।',
        id: 'Akses Intlayer Studio untuk mengelola proyek, terjemahan, dan konten Anda. Pusat utama Anda untuk manajemen internasionalisasi.',
        it: 'Accedi a Intlayer Studio per gestire i tuoi progetti, le traduzioni e i contenuti. Il tuo hub centrale per la gestione dell’internazionalizzazione.',
        ja: 'Intlayer Studioにアクセスして、プロジェクト、翻訳、およびコンテンツを管理します。国際化管理の中心的なハブです。',
        ko: 'Intlayer Studio에 액세스하여 프로젝트, 번역 및 콘텐츠를 관리하세요. 국제화 관리를 위한 중앙 허브입니다.',
        pl: 'Uzyskaj dostęp do Intlayer Studio, aby zarządzać swoimi projektami, tłumaczeniami i treściami. Twoje centralne centrum zarządzania internacjonalizacją.',
        pt: 'Acesse o Intlayer Studio para gerenciar seus projetos, traduções e conteúdo. Seu hub central para gerenciamento de internacionalização.',
        ru: 'Получите доступ к Intlayer Studio для управления своими проектами, переводами и контентом. Ваш центральный узел для управления интернационализацией.',
        tr: 'Projelerinizi, çevirilerinizi ve içeriğinizi yönetmek için Intlayer Studio’ya erişin. Uluslararasılaştırma yönetimi için merkezi merkeziniz.',
        uk: 'Отримайте доступ до Intlayer Studio для керування своїми проєктами, перекладами та вмістом. Ваш центральний хаб для управління інтернаціоналізацією.',
        vi: 'Truy cập Intlayer Studio để quản lý các dự án, bản dịch và nội dung của bạn. Trung tâm quản lý quốc tế hóa của bạn.',
        zh: '访问 Intlayer Studio 以管理您的项目、翻译和内容。 国际化管理的中心枢纽。',
      }),
      keywords: t({
        en: ['Dashboard', 'Intlayer', 'Studio', 'i18n', 'Project Management'],
        ar: [
          'لوحة القيادة',
          'Intlayer',
          'نظام إدارة المحتوى',
          'تدويل',
          'إدارة المشاريع',
        ],
        de: ['Dashboard', 'Intlayer', 'Studio', 'i18n', 'Projektmanagement'],
        'en-GB': [
          'Dashboard',
          'Intlayer',
          'Studio',
          'i18n',
          'Project Management',
        ],
        es: [
          'Panel de control',
          'Intlayer',
          'Studio',
          'i18n',
          'Gestión de proyectos',
        ],
        fr: [
          'Tableau de bord',
          'Intlayer',
          'Studio',
          'i18n',
          'Gestion de projet',
        ],
        'he-IL': ['לוח בקרה', 'Intlayer', 'Studio', 'i18n', 'ניהול פרויקטים'],
        hi: ['डैशबोर्ड', 'Intlayer', 'Studio', 'i18n', 'प्रोजेक्ट प्रबंधन'],
        id: ['Dashboard', 'Intlayer', 'Studio', 'i18n', 'Manajemen Proyek'],
        it: ['Cruscotto', 'Intlayer', 'Studio', 'i18n', 'Gestione progetti'],
        ja: [
          'ダッシュボード',
          'Intlayer',
          'Studio',
          'i18n',
          'プロジェクト管理',
        ],
        ko: ['대시보드', 'Intlayer', 'Studio', 'i18n', '프로젝트 관리'],
        pl: ['Panel', 'Intlayer', 'Studio', 'i18n', 'Zarządzanie projektami'],
        pt: [
          'Painel',
          'Intlayer',
          'Studio',
          'i18n',
          'Gerenciamento de projetos',
        ],
        ru: [
          'Панель управления',
          'Intlayer',
          'Studio',
          'i18n',
          'Управление проектами',
        ],
        tr: ['Dashboard', 'Intlayer', 'Studio', 'i18n', 'Proje Yönetimi'],
        uk: [
          'Панель керування',
          'Intlayer',
          'Studio',
          'i18n',
          'Управління проєктами',
        ],
        vi: ['Bảng điều khiển', 'Intlayer', 'Studio', 'i18n', 'Quản lý dự án'],
        zh: ['仪表板', 'Intlayer', 'Studio', 'i18n', '项目管理'],
      }),
      title: 'Intlayer Studio',
    },
    title: 'Intlayer Studio',
  },
  title: 'Dashboard page',
  description:
    'Content declaration for the dashboard page of the application. It serves as the main control panel for users to access key Studio features and data.',
  tags: ['dashboard', 'cms page'],
} satisfies Dictionary;

export default dashboardContent;
