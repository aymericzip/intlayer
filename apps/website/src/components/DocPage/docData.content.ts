import {
  type DocKey,
  getDocMetadata as getDocMetadataCore,
} from '@intlayer/docs';
import { type Dictionary, localeRecord, t } from 'intlayer';

const getDocMetadata = (doc: DocKey) =>
  t(localeRecord(async ({ locale }) => await getDocMetadataCore(doc, locale)));

// Section order is hand-maintained: keep prettier-plugin-intlayer from sorting it
// prettier-ignore
const docDataContent: Dictionary = {
  key: 'doc-data',
  fill: false,
  content: {
    why: {
      title: t({
        en: 'Why Intlayer ?',
        'en-GB': 'Why Intlayer ?',
        fr: 'Pourquoi Intlayer ?',
        es: '¿Por qué Intlayer?',
        de: 'Warum Intlayer?',
        it: 'Perché Intlayer?',
        ja: 'なぜIntlayer？',
        ko: 'Intlayer의 이점',
        zh: '为什么Intlayer？',
        pt: 'Por que Intlayer?',
        hi: 'Intlayer का क्यों लाभ',
        ar: 'لماذا Intlayer؟',
        'he-IL': 'למה Intlayer?',
        uk: 'Чому Intlayer?',
        ru: 'Почему Intlayer?',
        tr: 'Neden Intlayer?',
        pl: 'Dlaczego Intlayer?',
        id: 'Mengapa Intlayer?',
        vi: 'Tại sao Intlayer?',
      }),
      default: getDocMetadata('./docs/en/interest_of_intlayer.md'),
    },
    'get-started': {
      title: t({
        en: 'Get Started',
        'en-GB': 'Get Started',
        fr: 'Commencer',
        es: 'Empezar',
        de: 'Anfangen',
        it: 'Iniziare',
        ja: '始める',
        ko: '시작하기',
        zh: '开始',
        pt: 'Começar',
        hi: 'शुरू करें',
        ar: 'ابدأ',
        'he-IL': 'תחילת העבודה',
        uk: 'Почати',
        ru: 'Начать',
        tr: 'Başla',
        pl: 'Zacząć',
        id: 'Mulai',
        vi: 'Bắt đầu',
      }),
      default: getDocMetadata('./docs/en/introduction.md'),
    },
    concept: {
      title: t({
        en: 'Concept',
        'en-GB': 'Concept',
        fr: 'Concept',
        es: 'Concepto',
        de: 'Konzept',
        it: 'Concetto',
        ja: 'コンセプト',
        ko: '개념',
        zh: '概念',
        pt: 'Conceito',
        hi: 'अवधारणा',
        ar: 'مفهوم',
        'he-IL': 'מושג',
        uk: 'Концепція',
        ru: 'Концепция',
        tr: 'Kavram',
        pl: 'Koncepcja',
        id: 'Konsep',
        vi: 'Khái niệm',
      }),
      subSections: {
        'how-works-intlayer': {
          title: t({
            en: 'How Intlayer Works',
            'en-GB': 'How Intlayer Works',
            fr: 'Comment Intlayer fonctionne',
            es: 'Cómo funciona Intlayer',
            de: 'Wie Intlayer funktioniert',
            it: 'Come funziona Intlayer',
            ja: 'Intlayerの仕組み',
            ko: 'Intlayer 작동 방식',
            zh: 'Intlayer如何工作',
            pt: 'Como o Intlayer funciona',
            hi: 'Intlayer कैसे काम करता है',
            ar: 'كيف يعمل Intlayer',
            'he-IL': 'איך Intlayer עובדת',
            uk: 'Як працює Intlayer',
            ru: 'Как работает Intlayer',
            tr: 'Intlayer Nasıl Çalışır',
            pl: 'Jak działa Intlayer',
            id: 'Bagaimana Intlayer bekerja',
            vi: 'Intlayer làm việc như thế nào',
          }),
          default: getDocMetadata('./docs/en/how_works_intlayer.md'),
        },
        compiler: {
          title: t({
            en: 'Compiler',
            'en-GB': 'Compiler',
            fr: 'Compilateur',
            es: 'Compilador',
            de: 'Compiler',
            it: 'Compilatore',
            ja: 'コンパイラー',
            ko: '컴파일러',
            zh: '编译器',
            pt: 'Compilador',
            hi: 'कंपाइलर',
            ar: 'محرر',
            'he-IL': 'קומפיילר',
            uk: 'Компілятор',
            ru: 'Компилятор',
            tr: 'Derleyici',
            pl: 'Kompilator',
            id: 'Kompilator',
            vi: 'Biên dịch',
          }),
          default: getDocMetadata('./docs/en/compiler.md'),
        },
        bundle_optimization: {
          title: t({
            en: 'Bundle Optimization',
            'en-GB': 'Bundle Optimization',
            fr: 'Optimisation de bundle',
            es: 'Optimización de bundle',
            de: 'Bundle-Optimierung',
            it: 'Ottimizzazione del bundle',
            ja: 'バンドル最適化',
            ko: '번들 최적화',
            zh: '打包优化',
            pt: 'Otimização de bundle',
            hi: 'बंडल ऑप्टिमाइज़ेशन',
            ar: 'تحسين الحزمة',
            'he-IL': 'אופטימיזציית Bundle',
            uk: 'Оптимізація пакета',
            ru: 'Оптимизация пакета',
            tr: 'Paket Optimizasyonu',
            pl: 'Optymalizacja pakietu',
            id: 'Optimasi paket',
            vi: 'Tối ưu hóa gói',
          }),
          default: getDocMetadata('./docs/en/bundle_optimization.md'),
        },
        load_optimization: {
          title: t({
            en: 'Load Optimization',
            'en-GB': 'Load Optimisation',
            fr: 'Optimisation du chargement',
            es: 'Optimización de carga',
            de: 'Lade-Optimierung',
            it: 'Ottimizzazione del caricamento',
            ja: '読み込みの最適化',
            ko: '로딩 최적화',
            zh: '加载优化',
            pt: 'Otimização de carregamento',
            hi: 'लोड ऑप्टिमाइज़ेशन',
            ar: 'تحسين التحميل',
            'he-IL': 'אופטימיזציית טעינה',
            uk: 'Оптимізація завантаження',
            ru: 'Оптимизация загрузки',
            tr: 'Yükleme Optimizasyonu',
            pl: 'Optymalizacja ładowania',
            id: 'Optimasi pemuatan',
            vi: 'Tối ưu hóa tải',
          }),
          default: getDocMetadata('./docs/en/load_optimization.md'),
        },
        routing: {
          title: t({
            en: 'Routing',
            'en-GB': 'Routing',
            fr: 'Routage',
            es: 'Enrutamiento',
            de: 'Routing',
            it: 'Routing',
            ja: 'ルーティング',
            ko: '라우팅',
            zh: '路由',
            pt: 'Roteamento',
            hi: 'रूटिंग',
            ar: 'التوجيه',
            'he-IL': 'ניתוב',
            uk: 'Маршрутизація',
            ru: 'Маршрутизация',
            tr: 'Yönlendirme',
            pl: 'Routing',
            id: 'Routing',
            vi: 'Định tuyến',
          }),
          subSections: {
            custom_url_rewrites: {
              title: t({
                en: 'Custom URL Rewrites',
                'en-GB': 'Custom URL Rewrites',
                fr: "Réécritures d'URL personnalisées",
                es: 'Reescrituras de URL personalizadas',
                de: 'Benutzerdefinierte URL-Rewrites',
                it: 'Riscritture URL personalizzate',
                ja: 'カスタムURLリライト',
                ko: '사용자 정의 URL 리라이트',
                zh: '自定义 URL 重写',
                pt: 'Reescritas de URL personalizadas',
                hi: 'कस्टम URL रीराइट',
                ar: 'إعادة كتابة URL مخصصة',
                'he-IL': 'שכתובי URL מותאמים',
                uk: 'Спеціальні перетворення URL-адрес',
                ru: 'Пользовательские правила перезаписи URL',
                tr: 'Özel URL Yeniden Yazımları',
                pl: 'Niestandardowe przepisywanie adresów URL',
                id: 'Penulisan Ulang URL Kustom',
                vi: 'Viết lại URL tùy chỉnh',
              }),
              default: getDocMetadata('./docs/en/custom_url_rewrites.md'),
            },
            'domains-i18n': {
              title: t({
                en: 'Domains i18n',
                'en-GB': 'Domains i18n',
                fr: 'Domaines i18n',
                es: 'Dominios i18n',
                de: 'Domänen i18n',
                it: 'Domini i18n',
                ja: 'ドメイン i18n',
                ko: '도메인 i18n',
                zh: '域名 i18n',
                pt: 'Domínios i18n',
                hi: 'डोमेन i18n',
                ar: 'تدويل النطاقات',
                'he-IL': 'דומיינים ב-i18n',
                uk: 'Домени i18n',
                ru: 'Домены i18n',
                tr: 'Alan Adları i18n',
                pl: 'Domeny i18n',
                id: 'Domain i18n',
                vi: 'Tên miền i18n',
              }),
              default: getDocMetadata('./docs/en/custom_domains.md'),
            },
          },
        },
        content: {
          title: t({
            en: 'Content Declaration',
            'en-GB': 'Content Declaration',
            fr: 'Déclaration de contenu',
            es: 'Declaración de contenido',
            de: 'Inhaltsdeklaration',
            it: 'Dichiarazione dei contenuti',
            ja: 'コンテンツ宣言',
            ko: '콘텐츠 선언',
            zh: '内容声明',
            pt: 'Declaração de conteúdo',
            hi: 'सामग्री घोषणा',
            ar: 'إعلان المحتوى',
            'he-IL': 'הצהרת תוכן',
            uk: 'Оголошення контенту',
            ru: 'Объявление контента',
            tr: 'İçerik Beyanı',
            pl: 'Deklaracja zawartości',
            id: 'Deklarasi konten',
            vi: 'Khai báo nội dung',
          }),
          default: getDocMetadata('./docs/en/dictionary/content_file.md'),
          subSections: {
            'per-locale-file': {
              title: t({
                en: 'Per Locale File',
                'en-GB': 'Per Locale File',
                fr: 'Fichier par locale',
                es: 'Archivo por locale',
                de: 'Datei pro Locale',
                it: 'File per locale',
                ja: 'ロケールごとのファイル',
                ko: '로케일별 파일',
                zh: '每个语言环境的文件',
                pt: 'Arquivo por locale',
                hi: 'प्रति लोकेल फ़ाइल',
                ar: 'ملف لكل لغة',
                'he-IL': 'קובץ לכל שפה',
                uk: 'Файл для кожної локалі',
                ru: 'Файл для каждой локали',
                tr: 'Yerel Dosya',
                pl: 'Plik dla każdej lokalizacji',
                id: 'File untuk setiap lokal',
                vi: 'File cho mỗi ngôn ngữ',
              }),
              default: getDocMetadata('./docs/en/per_locale_file.md'),
            },
            schema: {
              title: t({
                en: 'Schema Validation',
                'en-GB': 'Schema Validation',
                fr: 'Validation par schéma',
                es: 'Validación por esquema',
                de: 'Schema-Validierung',
                it: 'Validazione tramite schema',
                ja: 'スキーマ検証',
                ko: '스키마 검증',
                zh: '模式验证',
                pt: 'Validação por esquema',
                hi: 'स्कीमा सत्यापन',
                ar: 'التحقق عبر المخطط',
                'he-IL': 'אימות סכמה',
                uk: 'Валідація за схемою',
                ru: 'Валидация по схеме',
                tr: 'Şema Doğrulama',
                pl: 'Walidacja schematem',
                id: 'Validasi skema',
                vi: 'Xác thực bằng schema',
              }),
              default: getDocMetadata('./docs/en/dictionary/schema.md'),
            },
            'dynamic-dyctionary': {
              title: t({
                en: 'Dynamic Dictionary',
                'en-GB': 'Dynamic Dictionary',
                fr: 'Fichier par locale',
                es: 'Archivo por locale',
                de: 'Datei pro Locale',
                it: 'File per locale',
                ja: 'ロケールごとのファイル',
                ko: '로케일별 파일',
                zh: '每个语言环境的文件',
                pt: 'Arquivo por locale',
                hi: 'प्रति लोकेल फ़ाइल',
                ar: 'ملف لكل لغة',
                'he-IL': 'מילון דינמי',
                uk: 'Файл для кожної локалі',
                ru: 'Файл для каждой локали',
                tr: 'Yerel Dosya',
                pl: 'Plik dla każdej lokalizacji',
                id: 'File untuk setiap lokal',
                vi: 'File cho mỗi ngôn ngữ',
              }),
              default: getDocMetadata(
                './docs/en/dynamic_dictionaries/index.md'
              ),
              subSections: {
                collections: {
                  title: t({
                    en: 'Collections',
                    'en-GB': 'Collections',
                    fr: 'Collections',
                    es: 'Colecciones',
                    de: 'Sammlungen',
                    it: 'Collezioni',
                    ja: 'コレクション',
                    ko: '컬렉션',
                    zh: '集合',
                    pt: 'Coleções',
                    hi: 'संग्रह',
                    ar: 'المجموعات',
                    'he-IL': 'אוספים',
                    uk: 'Колекції',
                    ru: 'Коллекции',
                    tr: 'Koleksiyonlar',
                    pl: 'Kolekcje',
                    id: 'Koleksi',
                    vi: 'Bộ sưu tập',
                  }),
                  default: getDocMetadata(
                    './docs/en/dynamic_dictionaries/collections.md'
                  ),
                },
                variants: {
                  title: t({
                    en: 'Variants',
                    'en-GB': 'Variants',
                    fr: 'Variantes',
                    es: 'Variantes',
                    de: 'Varianten',
                    it: 'Varianti',
                    ja: 'バリアント',
                    ko: '변형',
                    zh: '变体',
                    pt: 'Variantes',
                    hi: 'वेरिएंट',
                    ar: 'المتغيرات',
                    'he-IL': 'גרסאות',
                    uk: 'Варіанти',
                    ru: 'Варианты',
                    tr: 'Varyantlar',
                    pl: 'Warianty',
                    id: 'Varian',
                    vi: 'Biến thể',
                  }),
                  default: getDocMetadata(
                    './docs/en/dynamic_dictionaries/variants.md'
                  ),
                },
              },
            },
          },
        },
      },
    },
    'api-reference': {
      title: t({
        en: 'API Reference',
        'en-GB': 'API Reference',
        fr: 'Référence API',
        es: 'Referencia de API',
        de: 'API-Referenz',
        it: 'Riferimento API',
        ja: 'APIリファレンス',
        ko: 'API 레퍼런스',
        zh: 'API 参考',
        pt: 'Referência da API',
        hi: 'API संदर्भ',
        ar: 'مرجع API',
        'he-IL': 'תיעוד API',
        uk: 'Довідник API',
        ru: 'Справочник API',
        tr: 'API Referansı',
        pl: 'Dokumentacja API',
        id: 'Referensi API',
        vi: 'Tham chiếu API',
      }),
      subSections: {
        configuration: {
          title: t({
            en: 'Configuration',
            'en-GB': 'Configuration',
            fr: 'Configuration',
            es: 'Configuración',
            de: 'Konfiguration',
            it: 'Configurazione',
            ja: '設定',
            ko: '구성',
            zh: '配置',
            pt: 'Configuração',
            hi: 'कॉन्फ़िगरेशन',
            ar: 'التكوين',
            'he-IL': 'תצורה',
            uk: 'Конфігурація',
            ru: 'Конфигурация',
            tr: 'Yapılandırma',
            pl: 'Konfiguracja',
            id: 'Konfigurasi',
            vi: 'Cấu hình',
          }),
          default: getDocMetadata('./docs/en/configuration.md'),
        },
        'content-rules': {
          title: t({
            en: 'Content rules',
            'en-GB': 'Content rules',
            fr: 'Règles de contenu',
            es: 'Reglas de contenido',
            de: 'Inhaltsregeln',
            it: 'Regole dei contenuti',
            ja: 'コンテンツルール',
            ko: '콘텐츠 규칙',
            zh: '内容规则',
            pt: 'Regras de conteúdo',
            hi: 'कंटेंट नियम',
            ar: 'قواعد المحتوى',
            'he-IL': 'כללי תוכן',
            uk: 'Правила контенту',
            ru: 'Правила контента',
            tr: 'İçerik kuralları',
            pl: 'Reguły treści',
            id: 'Aturan konten',
            vi: 'Quy tắc nội dung',
          }),
          default: getDocMetadata('./docs/en/content_rules.md'),
        },
        'content-functions': {
          title: t({
            en: 'Content Functions',
            'en-GB': 'Content Functions',
            fr: 'Fonctions de contenu',
            es: 'Funciones de contenido',
            de: 'Inhaltsfunktionen',
            it: 'Funzioni di contenuto',
            ja: 'コンテンツ関数',
            ko: '콘텐츠 함수',
            zh: '内容函数',
            pt: 'Funções de conteúdo',
            hi: 'सामग्री फ़ंक्शन',
            ar: 'دوال المحتوى',
            'he-IL': 'פונקציות תוכן',
            uk: 'Функції контенту',
            ru: 'Функции контента',
            tr: 'İçerik Fonksiyonları',
            pl: 'Funkcje zawartości',
            id: 'Fungsi konten',
            vi: 'Hàm nội dung',
          }),
          subSections: {
            translation: {
              title: t({
                en: 'Translation',
                'en-GB': 'Translation',
                fr: 'Traduction',
                es: 'Traducción',
                de: 'Übersetzung',
                it: 'Traduzione',
                ja: '翻訳',
                ko: '번역',
                zh: '翻译',
                pt: 'Tradução',
                hi: 'अनुवाद',
                ar: 'ترجمة',
                'he-IL': 'תרגום',
                uk: 'Переклад',
                ru: 'Перевод',
                tr: 'Çeviri',
                pl: 'Tłumaczenie',
                id: 'Terjemahan',
                vi: 'Dịch',
              }),
              default: getDocMetadata('./docs/en/dictionary/translation.md'),
            },
            plural: {
              title: t({
                en: 'Plural',
                'en-GB': 'Plural',
                fr: 'Pluriel',
                es: 'Plural',
                de: 'Plural',
                it: 'Plurale',
                ja: '複数形',
                ko: '복수형',
                zh: '复数',
                pt: 'Plural',
                hi: 'बहुवचन',
                ar: 'جمع',
                'he-IL': 'רבים',
                uk: 'Множина',
                ru: 'Множественное число',
                tr: 'Çoğul',
                pl: 'Liczba mnoga',
                id: 'Plural',
                vi: 'Số nhiều',
              }),
              default: getDocMetadata('./docs/en/dictionary/plurial.md'),
            },
            select: {
              title: t({
                en: 'Select',
                'en-GB': 'Select',
                fr: 'Sélection',
                es: 'Selección',
                de: 'Auswahl',
                it: 'Selezione',
                ja: '選択',
                ko: '선택',
                zh: '选择',
                pt: 'Seleção',
                hi: 'चयन',
                ar: 'اختيار',
                'he-IL': 'בחירה',
                uk: 'Вибір',
                ru: 'Выбор',
                tr: 'Seçim',
                pl: 'Wybór',
                id: 'Pilihan',
                vi: 'Lựa chọn',
              }),
              default: getDocMetadata('./docs/en/dictionary/select.md'),
            },
            enumeration: {
              title: t({
                en: 'Enumeration',
                'en-GB': 'Enumeration',
                fr: 'Énumération',
                es: 'Enumeración',
                de: 'Aufzählung',
                it: 'Enumerazione',
                ja: '列挙',
                ko: '열거',
                zh: '枚举',
                pt: 'Enumeração',
                hi: 'गणना',
                ar: 'تعداد',
                'he-IL': 'מנייה',
                uk: 'Перелік',
                ru: 'Перечисление',
                tr: 'Numaralandırma',
                pl: 'Wyliczenie',
                id: 'Penumeraan',
                vi: 'Liệt kê',
              }),
              default: getDocMetadata('./docs/en/dictionary/enumeration.md'),
            },
            condition: {
              title: t({
                en: 'Condition',
                'en-GB': 'Condition',
                fr: 'Condition',
                es: 'Condición',
                de: 'Bedingung',
                it: 'Condizione',
                ja: '条件',
                ko: '조건',
                zh: '条件',
                pt: 'Condição',
                hi: 'शर्त',
                ar: 'شرط',
                'he-IL': 'תנאי',
                uk: 'Умова',
                ru: 'Условие',
                tr: 'Koşul',
                pl: 'Warunek',
                id: 'Kondisi',
                vi: 'Điều kiện',
              }),
              default: getDocMetadata('./docs/en/dictionary/condition.md'),
            },
            gender: {
              title: t({
                en: 'Gender',
                'en-GB': 'Gender',
                fr: 'Genre',
                es: 'Género',
                de: 'Geschlecht',
                it: 'Genere',
                ja: '性別',
                ko: '성별',
                zh: '性别',
                pt: 'Gênero',
                hi: 'लिंग',
                ar: 'جنس',
                'he-IL': 'מגדר',
                uk: 'Рід',
                ru: 'Пол',
                tr: 'Cinsiyet',
                pl: 'Płeć',
                id: 'Jenis kelamin',
                vi: 'Giới tính',
              }),
              default: getDocMetadata('./docs/en/dictionary/gender.md'),
            },

            insertion: {
              title: t({
                en: 'Insertion',
                'en-GB': 'Insertion',
                fr: 'Insertion',
                es: 'Inserción',
                de: 'Einfügung',
                it: 'Inserimento',
                ja: '挿入',
                ko: '삽입',
                zh: '插入',
                pt: 'Inserção',
                hi: 'सम्मिलन',
                ar: 'إدراج',
                'he-IL': 'הוספה',
                uk: 'Вставка',
                ru: 'Вставка',
                tr: 'Ekleme',
                pl: 'Wstawienie',
                id: 'Penambahan',
                vi: 'Chèn',
              }),
              default: getDocMetadata('./docs/en/dictionary/insertion.md'),
            },
            file: {
              title: t({
                en: 'File',
                'en-GB': 'File',
                fr: 'Fichier',
                es: 'Archivo',
                de: 'Datei',
                it: 'File',
                ja: 'ファイル',
                ko: '파일',
                zh: '文件',
                pt: 'Arquivo',
                hi: 'फ़ाइल',
                ar: 'ملف',
                'he-IL': 'קובץ',
                uk: 'Файл',
                ru: 'Файл',
                tr: 'Dosya',
                pl: 'Plik',
                id: 'Berkas',
                vi: 'Tệp',
              }),
              default: getDocMetadata('./docs/en/dictionary/file.md'),
            },
            nesting: {
              title: t({
                en: 'Nesting',
                'en-GB': 'Nesting',
                fr: 'Imbrication',
                es: 'Anidación',
                de: 'Verschachtelung',
                it: 'Annidamento',
                ja: 'ネスティング',
                ko: '중첩',
                zh: '嵌套',
                pt: 'Aninhamento',
                hi: 'नेस्टिंग',
                ar: 'تداخل',
                'he-IL': 'קינון',
                uk: 'Вкладеність',
                ru: 'Вложенность',
                tr: 'İç İçe Geçme',
                pl: 'Zagnieżdżanie',
                id: 'Nesting',
                vi: 'Nesting',
              }),
              default: getDocMetadata('./docs/en/dictionary/nesting.md'),
            },
            markdown: {
              title: 'Markdown',
              default: getDocMetadata('./docs/en/dictionary/markdown.md'),
            },
            html: {
              title: 'HTML',
              default: getDocMetadata('./docs/en/dictionary/html.md'),
            },
            'function-fetching': {
              title: t({
                en: 'Function Fetching',
                'en-GB': 'Function Fetching',
                fr: 'Récupération de fonction',
                es: 'Obtención de función',
                de: 'Funktionsabruf',
                it: 'Recupero funzione',
                ja: '関数取得',
                ko: '함수 가져오기',
                zh: '函数获取',
                pt: 'Busca de função',
                hi: 'फ़ंक्शन फेचिंग',
                ar: 'جلب الوظيفة',
                'he-IL': 'שליפה באמצעות פונקציה',
                uk: 'Отримання функції',
                ru: 'Получение функции',
                tr: 'Fonksiyon Getirme',
                pl: 'Pobieranie funkcji',
                id: 'Pengambilan fungsi',
                vi: 'Lấy hàm',
              }),
              default: getDocMetadata(
                './docs/en/dictionary/function_fetching.md'
              ),
            },
          },
        },
        formatters: {
          title: t({
            en: 'Formatters',
            'en-GB': 'Formatters',
            fr: 'Formateurs',
            es: 'Formateadores',
            de: 'Formatierer',
            it: 'Formattatori',
            ja: 'フォーマッター',
            ko: '포매터',
            zh: '格式化器',
            pt: 'Formatadores',
            hi: 'फ़ॉर्मैटर',
            ar: 'المنسقات',
            'he-IL': 'מעצבים (Formatters)',
            uk: 'Форматувальники',
            ru: 'Форматтеры',
            tr: 'Biçimlendiriciler',
            pl: 'Formatery',
            id: 'Pemformat',
            vi: 'Bộ định dạng',
          }),
          default: getDocMetadata('./docs/en/formatters.md'),
        },
        cli: {
          title: 'CLI',
          default: getDocMetadata('./docs/en/cli/index.md'),
          subSections: {
            test: {
              title: 'Test',
              default: getDocMetadata('./docs/en/cli/test.md'),
            },
            fill: {
              title: 'Fill',
              default: getDocMetadata('./docs/en/cli/fill.md'),
            },
            build: {
              title: 'Build',
              default: getDocMetadata('./docs/en/cli/build.md'),
            },
            watch: {
              title: 'Watch',
              default: getDocMetadata('./docs/en/cli/watch.md'),
            },
            extract: {
              title: 'Extract',
              default: getDocMetadata('./docs/en/cli/extract.md'),
            },
            login: {
              title: 'Login',
              default: getDocMetadata('./docs/en/cli/login.md'),
            },
            push: {
              title: 'Push',
              default: getDocMetadata('./docs/en/cli/push.md'),
            },
            pull: {
              title: 'Pull',
              default: getDocMetadata('./docs/en/cli/pull.md'),
            },
            configuration: {
              title: 'Configuration',
              default: getDocMetadata('./docs/en/cli/configuration.md'),
            },
            list: {
              title: 'List',
              default: getDocMetadata('./docs/en/cli/list.md'),
            },
            version: {
              title: 'Version',
              default: getDocMetadata('./docs/en/cli/version.md'),
            },
            editor: {
              title: 'Editor',
              default: getDocMetadata('./docs/en/cli/editor.md'),
            },
            live: {
              title: 'Live',
              default: getDocMetadata('./docs/en/cli/live.md'),
            },
            'doc-review': {
              title: 'Doc Review',
              default: getDocMetadata('./docs/en/cli/doc-review.md'),
            },
            'doc-translate': {
              title: 'Doc Translate',
              default: getDocMetadata('./docs/en/cli/doc-translate.md'),
            },
            sdk: {
              title: 'SDK',
              default: getDocMetadata('./docs/en/cli/sdk.md'),
            },
            scan: {
              title: 'Scan',
              default: getDocMetadata('./docs/en/cli/scan.md'),
            },
            infra: {
              title: 'Infra',
              default: getDocMetadata('./docs/en/cli/infra.md'),
            },
            upgrade: {
              title: 'Upgrade',
              default: getDocMetadata('./docs/en/cli/upgrade.md'),
            },
          },
        },
      },
    },
    ecosystem: {
      title: t({
        en: 'Ecosystem',
        'en-GB': 'Ecosystem',
        fr: 'Écosystème',
        es: 'Ecosistema',
        de: 'Ökosystem',
        it: 'Ecosistema',
        ja: 'エコシステム',
        ko: '생태계',
        zh: '生态系统',
        pt: 'Ecossistema',
        hi: 'इकोसिस्टम',
        ar: 'المنظومة',
        'he-IL': 'אקוסיסטם',
        uk: 'Екосистема',
        ru: 'Экосистема',
        tr: 'Ekosistem',
        pl: 'Ekosystem',
        id: 'Ekosistem',
        vi: 'Hệ sinh thái',
      }),
      subSections: {
        package: {
          title: 'Packages',
          subSections: {
            intlayer: {
              title: 'intlayer',
              default: getDocMetadata('./docs/en/packages/intlayer/exports.md'),
              frameworks: ['all', 'js'],
              subSections: {
                getIntlayer: {
                  title: 'getIntlayer',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getIntlayer.md'
                  ),
                },
                getDictionary: {
                  title: 'getDictionary',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getDictionary.md'
                  ),
                },
                getTranslation: {
                  title: 'getTranslation',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getTranslation.md'
                  ),
                },
                getEnumeration: {
                  title: 'getEnumeration',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getEnumeration.md'
                  ),
                },
                getLocale: {
                  title: 'getLocale',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getLocale.md'
                  ),
                },
                getLocaleLang: {
                  title: 'getLocaleLang',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getLocaleLang.md'
                  ),
                },
                getLocaleName: {
                  title: 'getLocaleName',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getLocaleName.md'
                  ),
                },
                getHTMLTextDir: {
                  title: 'getHTMLTextDir',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getHTMLTextDir.md'
                  ),
                },
                getLocalizedUrl: {
                  title: 'getLocalizedUrl',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getLocalizedUrl.md'
                  ),
                },
                getLocalizedPath: {
                  title: 'getLocalizedPath',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getLocalizedPath.md'
                  ),
                },
                getCanonicalPath: {
                  title: 'getCanonicalPath',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getCanonicalPath.md'
                  ),
                },
                getMultilingualUrls: {
                  title: 'getMultilingualUrls',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getMultilingualUrls.md'
                  ),
                },
                getPathWithoutLocale: {
                  title: 'getPathWithoutLocale',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getPathWithoutLocale.md'
                  ),
                },
                getPrefix: {
                  title: 'getPrefix',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/getPrefix.md'
                  ),
                },
                comparePaths: {
                  title: 'comparePaths',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/comparePaths.md'
                  ),
                },
                validatePrefix: {
                  title: 'validatePrefix',
                  default: getDocMetadata(
                    './docs/en/packages/intlayer/validatePrefix.md'
                  ),
                },
              },
            },
            'react-intlayer': {
              title: 'react-intlayer',
              default: getDocMetadata(
                './docs/en/packages/react-intlayer/exports.md'
              ),
              frameworks: ['react'],
              subSections: {
                IntlayerProvider: {
                  title: 'IntlayerProvider',
                  default: getDocMetadata(
                    './docs/en/packages/react-intlayer/IntlayerProvider.md'
                  ),
                },
                MarkdownRenderer: {
                  title: 'MarkdownRenderer',
                  default: getDocMetadata(
                    './docs/en/packages/react-intlayer/MarkdownRenderer.md'
                  ),
                },
                t: {
                  title: 't',
                  default: getDocMetadata(
                    './docs/en/packages/react-intlayer/t.md'
                  ),
                },
                useDictionary: {
                  title: 'useDictionary',
                  default: getDocMetadata(
                    './docs/en/packages/react-intlayer/useDictionary.md'
                  ),
                },
                useI18n: {
                  title: 'useI18n',
                  default: getDocMetadata(
                    './docs/en/packages/react-intlayer/useI18n.md'
                  ),
                },
                useIntlayer: {
                  title: 'useIntlayer',
                  default: getDocMetadata(
                    './docs/en/packages/react-intlayer/useIntlayer.md'
                  ),
                },
                useLocale: {
                  title: 'useLocale',
                  default: getDocMetadata(
                    './docs/en/packages/react-intlayer/useLocale.md'
                  ),
                },
                usePathname: {
                  title: 'usePathname',
                  default: getDocMetadata(
                    './docs/en/packages/react-intlayer/usePathname.md'
                  ),
                },
                useRewriteURL: {
                  title: 'useRewriteURL',
                  default: getDocMetadata(
                    './docs/en/packages/react-intlayer/useRewriteURL.md'
                  ),
                },
              },
            },
            'next-intlayer': {
              title: 'next-intlayer',
              default: getDocMetadata(
                './docs/en/packages/next-intlayer/exports.md'
              ),
              frameworks: ['nextjs', 'react'],
              subSections: {
                intlayerMiddleware: {
                  title: 'intlayerMiddleware',
                  default: getDocMetadata(
                    './docs/en/packages/next-intlayer/intlayerMiddleware.md'
                  ),
                },
                t: {
                  title: 't',
                  default: getDocMetadata(
                    './docs/en/packages/next-intlayer/t.md'
                  ),
                },
                useDictionary: {
                  title: 'useDictionary',
                  default: getDocMetadata(
                    './docs/en/packages/next-intlayer/useDictionary.md'
                  ),
                },
                useIntlayer: {
                  title: 'useIntlayer',
                  default: getDocMetadata(
                    './docs/en/packages/next-intlayer/useIntlayer.md'
                  ),
                },
                useLocale: {
                  title: 'useLocale',
                  default: getDocMetadata(
                    './docs/en/packages/next-intlayer/useLocale.md'
                  ),
                },
                usePathname: {
                  title: 'usePathname',
                  default: getDocMetadata(
                    './docs/en/packages/next-intlayer/usePathname.md'
                  ),
                },
                useRewriteURL: {
                  title: 'useRewriteURL',
                  default: getDocMetadata(
                    './docs/en/packages/next-intlayer/useRewriteURL.md'
                  ),
                },
              },
            },
            'vue-intlayer': {
              title: 'vue-intlayer',
              default: getDocMetadata(
                './docs/en/packages/vue-intlayer/exports.md'
              ),
              frameworks: ['vue'],
              subSections: {
                usePathname: {
                  title: 'usePathname',
                  default: getDocMetadata(
                    './docs/en/packages/vue-intlayer/usePathname.md'
                  ),
                },
                useRewriteURL: {
                  title: 'useRewriteURL',
                  default: getDocMetadata(
                    './docs/en/packages/vue-intlayer/useRewriteURL.md'
                  ),
                },
              },
            },
            'nuxt-intlayer': {
              title: 'nuxt-intlayer',
              default: getDocMetadata(
                './docs/en/packages/nuxt-intlayer/exports.md'
              ),
              frameworks: ['nuxt', 'vue'],
            },
            'svelte-intlayer': {
              title: 'svelte-intlayer',
              default: getDocMetadata(
                './docs/en/packages/svelte-intlayer/exports.md'
              ),
              frameworks: ['svelte'],
              subSections: {
                usePathname: {
                  title: 'usePathname',
                  default: getDocMetadata(
                    './docs/en/packages/svelte-intlayer/usePathname.md'
                  ),
                },
                useRewriteURL: {
                  title: 'useRewriteURL',
                  default: getDocMetadata(
                    './docs/en/packages/svelte-intlayer/useRewriteURL.md'
                  ),
                },
              },
            },
            'solid-intlayer': {
              title: 'solid-intlayer',
              default: getDocMetadata(
                './docs/en/packages/solid-intlayer/exports.md'
              ),
              frameworks: ['solid'],
              subSections: {
                IntlayerProvider: {
                  title: 'IntlayerProvider',
                  default: getDocMetadata(
                    './docs/en/packages/solid-intlayer/IntlayerProvider.md'
                  ),
                },
                useIntlayer: {
                  title: 'useIntlayer',
                  default: getDocMetadata(
                    './docs/en/packages/solid-intlayer/useIntlayer.md'
                  ),
                },
                useLocale: {
                  title: 'useLocale',
                  default: getDocMetadata(
                    './docs/en/packages/solid-intlayer/useLocale.md'
                  ),
                },
                usePathname: {
                  title: 'usePathname',
                  default: getDocMetadata(
                    './docs/en/packages/solid-intlayer/usePathname.md'
                  ),
                },
                useRewriteURL: {
                  title: 'useRewriteURL',
                  default: getDocMetadata(
                    './docs/en/packages/solid-intlayer/useRewriteURL.md'
                  ),
                },
              },
            },
            'preact-intlayer': {
              title: 'preact-intlayer',
              default: getDocMetadata(
                './docs/en/packages/preact-intlayer/exports.md'
              ),
              frameworks: ['preact'],
              subSections: {
                usePathname: {
                  title: 'usePathname',
                  default: getDocMetadata(
                    './docs/en/packages/preact-intlayer/usePathname.md'
                  ),
                },
              },
            },
            'angular-intlayer': {
              title: 'angular-intlayer',
              default: getDocMetadata(
                './docs/en/packages/angular-intlayer/exports.md'
              ),
              frameworks: ['angular'],
              subSections: {
                usePathname: {
                  title: 'usePathname',
                  default: getDocMetadata(
                    './docs/en/packages/angular-intlayer/usePathname.md'
                  ),
                },
                useTrustedHTML: {
                  title: 'useTrustedHTML',
                  default: getDocMetadata(
                    './docs/en/packages/angular-intlayer/useTrustedHTML.md'
                  ),
                },
              },
            },
            'react-native-intlayer': {
              title: 'react-native-intlayer',
              default: getDocMetadata(
                './docs/en/packages/react-native-intlayer/exports.md'
              ),
              frameworks: ['react'],
            },
            'lynx-intlayer': {
              title: 'lynx-intlayer',
              default: getDocMetadata(
                './docs/en/packages/lynx-intlayer/exports.md'
              ),
              frameworks: ['lynx', 'react'],
            },
            'astro-intlayer': {
              title: 'astro-intlayer',
              default: getDocMetadata(
                './docs/en/packages/astro-intlayer/exports.md'
              ),
              frameworks: ['astro'],
              subSections: {
                intlayer: {
                  title: 'intlayer',
                  default: getDocMetadata(
                    './docs/en/packages/astro-intlayer/intlayer.md'
                  ),
                },
                onRequest: {
                  title: 'onRequest',
                  default: getDocMetadata(
                    './docs/en/packages/astro-intlayer/onRequest.md'
                  ),
                },
                useDictionary: {
                  title: 'useDictionary',
                  default: getDocMetadata(
                    './docs/en/packages/astro-intlayer/useDictionary.md'
                  ),
                },
                useIntlayer: {
                  title: 'useIntlayer',
                  default: getDocMetadata(
                    './docs/en/packages/astro-intlayer/useIntlayer.md'
                  ),
                },
                useLocale: {
                  title: 'useLocale',
                  default: getDocMetadata(
                    './docs/en/packages/astro-intlayer/useLocale.md'
                  ),
                },
              },
            },
            'remix-intlayer': {
              title: 'remix-intlayer',
              default: getDocMetadata(
                './docs/en/packages/remix-intlayer/exports.md'
              ),
              frameworks: ['remix', 'react'],
              subSections: {
                intlayerMiddleware: {
                  title: 'intlayer',
                  default: getDocMetadata(
                    './docs/en/packages/remix-intlayer/intlayerMiddleware.md'
                  ),
                },
                Intlayer: {
                  title: 'Intlayer',
                  default: getDocMetadata(
                    './docs/en/packages/remix-intlayer/Intlayer.md'
                  ),
                },
                useDictionary: {
                  title: 'useDictionary',
                  default: getDocMetadata(
                    './docs/en/packages/remix-intlayer/useDictionary.md'
                  ),
                },
                useIntlayer: {
                  title: 'useIntlayer',
                  default: getDocMetadata(
                    './docs/en/packages/remix-intlayer/useIntlayer.md'
                  ),
                },
                useLocale: {
                  title: 'useLocale',
                  default: getDocMetadata(
                    './docs/en/packages/remix-intlayer/useLocale.md'
                  ),
                },
              },
            },
            'vite-intlayer': {
              title: 'vite-intlayer',
              default: getDocMetadata(
                './docs/en/packages/vite-intlayer/exports.md'
              ),
              frameworks: ['vite'],
              subSections: {
                intlayer: {
                  title: 'intlayer',
                  default: getDocMetadata(
                    './docs/en/packages/vite-intlayer/intlayer.md'
                  ),
                },
                intlayerPrune: {
                  title: 'intlayerPrune',
                  default: getDocMetadata(
                    './docs/en/packages/vite-intlayer/intlayerPrune.md'
                  ),
                },
              },
            },
            'express-intlayer': {
              title: 'express-intlayer',
              default: getDocMetadata(
                './docs/en/packages/express-intlayer/exports.md'
              ),
              frameworks: ['express', 'node'],
              subSections: {
                intlayer: {
                  title: 'intlayer',
                  default: getDocMetadata(
                    './docs/en/packages/express-intlayer/intlayer.md'
                  ),
                },
                t: {
                  title: 't',
                  default: getDocMetadata(
                    './docs/en/packages/express-intlayer/t.md'
                  ),
                },
              },
            },
            'fastify-intlayer': {
              title: 'fastify-intlayer',
              default: getDocMetadata(
                './docs/en/packages/fastify-intlayer/exports.md'
              ),
              frameworks: ['fastify', 'node'],
              subSections: {
                intlayer: {
                  title: 'intlayer',
                  default: getDocMetadata(
                    './docs/en/packages/fastify-intlayer/intlayer.md'
                  ),
                },
              },
            },
            'elysia-intlayer': {
              title: 'elysia-intlayer',
              default: getDocMetadata(
                './docs/en/packages/elysia-intlayer/exports.md'
              ),
              frameworks: ['elysia', 'node'],
              subSections: {
                intlayer: {
                  title: 'intlayer',
                  default: getDocMetadata(
                    './docs/en/packages/elysia-intlayer/intlayer.md'
                  ),
                },
              },
            },
            'hono-intlayer': {
              title: 'hono-intlayer',
              default: getDocMetadata(
                './docs/en/packages/hono-intlayer/exports.md'
              ),
              frameworks: ['hono', 'node'],
              subSections: {
                intlayer: {
                  title: 'intlayer',
                  default: getDocMetadata(
                    './docs/en/packages/hono-intlayer/intlayer.md'
                  ),
                },
                t: {
                  title: 't',
                  default: getDocMetadata(
                    './docs/en/packages/hono-intlayer/t.md'
                  ),
                },
              },
            },
            'adonis-intlayer': {
              title: 'adonis-intlayer',
              default: getDocMetadata(
                './docs/en/packages/adonis-intlayer/exports.md'
              ),
              frameworks: ['adonis', 'node'],
              subSections: {
                intlayer: {
                  title: 'intlayer',
                  default: getDocMetadata(
                    './docs/en/packages/adonis-intlayer/intlayer.md'
                  ),
                },
                t: {
                  title: 't',
                  default: getDocMetadata(
                    './docs/en/packages/adonis-intlayer/t.md'
                  ),
                },
              },
            },
            '@intlayer/cli': {
              title: '@intlayer/cli',
              default: getDocMetadata(
                './docs/en/packages/@intlayer_cli/exports.md'
              ),
              frameworks: ['all', 'js'],
            },
            '@intlayer/babel': {
              title: '@intlayer/babel',
              default: getDocMetadata(
                './docs/en/packages/@intlayer_babel/export.md'
              ),
              frameworks: ['all', 'js'],
            },
          },
        },
        adapters: {
          deployed: false,
          title: t({
            en: 'Adapters',
            'en-GB': 'Adapters',
            fr: 'Adaptateurs',
            es: 'Adaptadores',
            de: 'Adapter',
            it: 'Adattatori',
            ja: 'アダプター',
            ko: '어댑터',
            zh: '适配器',
            pt: 'Adaptadores',
            hi: 'एडैप्टर',
            ar: 'المحولات',
            'he-IL': 'מתאמים',
            uk: 'Адаптери',
            ru: 'Адаптеры',
            tr: 'Adaptörler',
            pl: 'Adaptery',
            id: 'Adaptor',
            vi: 'Bộ chuyển đổi',
          }),
          default: getDocMetadata('./docs/en/compat/index.md'),
          subSections: {
            i18next: {
              title: 'i18next',
              default: getDocMetadata('./docs/en/compat/i18next.md'),
              frameworks: ['vanilla'],
            },
            'react-i18next': {
              title: 'react-i18next',
              default: getDocMetadata('./docs/en/compat/react-i18next.md'),
              frameworks: ['react'],
            },
            'next-i18next': {
              title: 'next-i18next',
              default: getDocMetadata('./docs/en/compat/next-i18next.md'),
              frameworks: ['nextjs', 'react'],
            },
            'next-intl': {
              title: 'next-intl',
              default: getDocMetadata('./docs/en/compat/next-intl.md'),
              frameworks: ['nextjs', 'react'],
            },
            'react-intl': {
              title: 'react-intl',
              default: getDocMetadata('./docs/en/compat/react-intl.md'),
              frameworks: ['react'],
            },
            lingui: {
              title: 'Lingui',
              default: getDocMetadata('./docs/en/compat/lingui.md'),
              frameworks: ['vanilla', 'nextjs', 'react', 'vue'],
            },
            'vue-i18n': {
              title: 'vue-i18n',
              default: getDocMetadata('./docs/en/compat/vue-i18n.md'),
              frameworks: ['vue'],
            },
            'nuxt-i18n': {
              title: '@nuxt/i18n',
              default: getDocMetadata('./docs/en/compat/nuxtjs-i18n.md'),
              frameworks: ['nuxt', 'vue'],
            },
            'ngx-translate': {
              title: 'ngx-translate',
              default: getDocMetadata('./docs/en/compat/ngx-translate.md'),
              frameworks: ['angular'],
            },
            'svelte-i18n': {
              title: 'svelte-i18n',
              default: getDocMetadata('./docs/en/compat/svelte-i18n.md'),
              frameworks: ['svelte'],
            },
          },
        },
        plugins: {
          title: 'Plugins',
          subSections: {
            syncJSON: {
              title: 'JSON',
              default: getDocMetadata('./docs/en/plugins/sync-json.md'),
            },
            syncPO: {
              title: 'gettext (.po)',
              default: getDocMetadata('./docs/en/plugins/sync-po.md'),
            },
          },
        },
        editor: {
          title: t({
            en: 'Visual Editor',
            'en-GB': 'Visual Editor',
            fr: 'Éditeur visuel',
            es: 'Editor visual',
            de: 'Visueller Editor',
            it: 'Editor visuale',
            ja: 'ビジュアルエディター',
            ko: '비주얼 편집기',
            zh: '可视化编辑器',
            pt: 'Editor visual',
            hi: 'विज़ुअल एडिटर',
            ar: 'المحرر المرئي',
            'he-IL': 'עורך ויזואלי',
            uk: 'Візуальний редактор',
            ru: 'Визуальный редактор',
            tr: 'Görsel Editör',
            pl: 'Edytor wizualny',
            id: 'Editor visual',
            vi: 'Editor visual',
          }),

          default: getDocMetadata('./docs/en/intlayer_visual_editor.md'),
        },
        studio: {
          title: 'Studio',
          default: getDocMetadata('./docs/en/intlayer_studio.md'),
          subSections: {
            navigation: {
              title: t({
                en: 'Navigation',
                'en-GB': 'Navigation',
                fr: 'Navigation',
                es: 'Navegación',
                de: 'Navigation',
                it: 'Navigazione',
                ja: 'ナビゲーション',
                ko: '탐색',
                zh: '导航',
                pt: 'Navegação',
                hi: 'नेविगेशन',
                ar: 'التنقل',
                'he-IL': 'ניווט',
                uk: 'Навігація',
                ru: 'Навигация',
                tr: 'Gezinme',
                pl: 'Nawigacja',
                id: 'Navigasi',
                vi: 'Điều hướng',
              }),
              default: getDocMetadata('./docs/en/studio/navigation.md'),
            },
            'access-keys': {
              title: t({
                en: 'Access keys',
                'en-GB': 'Access keys',
                fr: "Clés d'accès",
                es: 'Claves de acceso',
                de: 'Zugriffsschlüssel',
                it: 'Chiavi di accesso',
                ja: 'アクセスキー',
                ko: '액세스 키',
                zh: '访问密钥',
                pt: 'Chaves de acesso',
                hi: 'एक्सेस कुंजियाँ',
                ar: 'مفاتيح الوصول',
                'he-IL': 'מפתחות גישה',
                uk: 'Ключі доступу',
                ru: 'Ключи доступа',
                tr: 'Erişim anahtarları',
                pl: 'Klucze dostępu',
                id: 'Kunci akses',
                vi: 'Khóa truy cập',
              }),
              default: getDocMetadata('./docs/en/studio/access_keys.md'),
            },
            members: {
              title: t({
                en: 'Members and roles',
                'en-GB': 'Members and roles',
                fr: 'Membres et rôles',
                es: 'Miembros y roles',
                de: 'Mitglieder und Rollen',
                it: 'Membri e ruoli',
                ja: 'メンバーとロール',
                ko: '멤버 및 역할',
                zh: '成员和角色',
                pt: 'Membros e funções',
                hi: 'सदस्य और भूमिकाएँ',
                ar: 'الأعضاء والأدوار',
                'he-IL': 'חברים ותפקידים',
                uk: 'Учасники та ролі',
                ru: 'Участники и роли',
                tr: 'Üyeler ve roller',
                pl: 'Członkowie i role',
                id: 'Anggota dan peran',
                vi: 'Thành viên và vai trò',
              }),
              default: getDocMetadata('./docs/en/studio/members.md'),
            },
            projects: {
              title: t({
                en: 'Projects',
                'en-GB': 'Projects',
                fr: 'Projets',
                es: 'Proyectos',
                de: 'Projekte',
                it: 'Progetti',
                ja: 'プロジェクト',
                ko: '프로젝트',
                zh: '项目',
                pt: 'Projetos',
                hi: 'प्रोजेक्ट',
                ar: 'المشاريع',
                'he-IL': 'פרויקטים',
                uk: 'Проєкти',
                ru: 'Проекты',
                tr: 'Projeler',
                pl: 'Projekty',
                id: 'Proyek',
                vi: 'Dự án',
              }),
              default: getDocMetadata('./docs/en/studio/projects.md'),
            },
            content: {
              title: t({
                en: 'Content',
                'en-GB': 'Content',
                fr: 'Contenu',
                es: 'Contenido',
                de: 'Inhalte',
                it: 'Contenuti',
                ja: 'コンテンツ',
                ko: '콘텐츠',
                zh: '内容',
                pt: 'Conteúdo',
                hi: 'कंटेंट',
                ar: 'المحتوى',
                'he-IL': 'תוכן',
                uk: 'Контент',
                ru: 'Контент',
                tr: 'İçerik',
                pl: 'Treści',
                id: 'Konten',
                vi: 'Nội dung',
              }),
              default: getDocMetadata('./docs/en/studio/content.md'),
            },
            organization: {
              title: t({
                en: 'Organization',
                'en-GB': 'Organisation',
                fr: 'Organisation',
                es: 'Organización',
                de: 'Organisation',
                it: 'Organizzazione',
                ja: '組織',
                ko: '조직',
                zh: '组织',
                pt: 'Organização',
                hi: 'संगठन',
                ar: 'المؤسسة',
                'he-IL': 'ארגון',
                uk: 'Організація',
                ru: 'Организация',
                tr: 'Organizasyon',
                pl: 'Organizacja',
                id: 'Organisasi',
                vi: 'Tổ chức',
              }),
              default: getDocMetadata('./docs/en/studio/organization.md'),
            },
            account: {
              title: t({
                en: 'Account',
                'en-GB': 'Account',
                fr: 'Compte',
                es: 'Cuenta',
                de: 'Konto',
                it: 'Account',
                ja: 'アカウント',
                ko: '계정',
                zh: '账户',
                pt: 'Conta',
                hi: 'खाता',
                ar: 'الحساب',
                'he-IL': 'חשבון',
                uk: 'Обліковий запис',
                ru: 'Аккаунт',
                tr: 'Hesap',
                pl: 'Konto',
                id: 'Akun',
                vi: 'Tài khoản',
              }),
              default: getDocMetadata('./docs/en/studio/account.md'),
            },
            'self-hosting': {
              title: 'Self-hosting',
              default: getDocMetadata('./docs/en/self_hosting.md'),
            },
            analytics: {
              title: 'Analytics',
              default: getDocMetadata('./docs/en/analytics.md'),
            },
            'feature-flags': {
              title: 'Feature flags',
              default: getDocMetadata('./docs/en/feature_flags.md'),
            },
            'ab-testing': {
              title: 'A/B testing',
              default: getDocMetadata('./docs/en/ab_testing.md'),
            },
          },
        },
      },
    },
    guide: {
      title: t({
        en: 'Guide',
        'en-GB': 'Guide',
        fr: 'Guide',
        es: 'Guía',
        de: 'Anleitung',
        it: 'Guida',
        ja: 'ガイド',
        ko: '가이드',
        zh: '指南',
        pt: 'Guia',
        hi: 'गाइड',
        ar: 'دليل',
        'he-IL': 'מדריך',
        uk: 'Посібник',
        ru: 'Руководство',
        tr: 'Kılavuz',
        pl: 'Przewodnik',
        id: 'Panduan',
        vi: 'Hướng dẫn',
      }),
      subSections: {
        testing: {
          title: t({
            en: 'Testing',
            fr: 'Tests',
            es: 'Pruebas',
            'en-GB': 'Testing',
            de: 'Testen',
            it: 'Test',
            ja: 'テスト',
            ko: '테스트',
            zh: '测试',
            pt: 'Testes',
            hi: 'परीक्षण',
            ar: 'اختبار',
            'he-IL': 'בדיקות',
            uk: 'Тестування',
            ru: 'Тестирование',
            tr: 'Test',
            pl: 'Testowanie',
            id: 'Pengujian',
            vi: 'Kiểm tra',
          }),
          default: getDocMetadata('./docs/en/testing.md'),
        },
        'ci-cd': {
          title: t({
            en: 'CI/CD Integration',
            'en-GB': 'CI/CD Integration',
            fr: 'Intégration CI/CD',
            es: 'Integración CI/CD',
            de: 'CI/CD-Integration',
            it: 'Integrazione CI/CD',
            ja: 'CI/CD統合',
            ko: 'CI/CD 통합',
            zh: 'CI/CD集成',
            pt: 'Integração CI/CD',
            hi: 'CI/CD एकीकरण',
            ar: 'تكامل CI/CD',
            'he-IL': 'שילוב CI/CD',
            uk: 'Інтеграція CI/CD',
            ru: 'Интеграция CI/CD',
            tr: 'CI/CD Entegrasyonu',
            pl: 'Integracja CI/CD',
            id: 'Integrasi CI/CD',
            vi: 'Tích hợp CI/CD',
          }),
          default: getDocMetadata('./docs/en/CI_CD.md'),
        },
        'auto-fill': {
          title: t({
            en: 'Auto Fill',
            'en-GB': 'Auto Fill',
            fr: 'Remplissage automatique',
            es: 'Autocompletado',
            de: 'Automatisches Ausfüllen',
            it: 'Compilazione automatica',
            ja: '自動入力',
            ko: '자동 채우기',
            zh: '自动填充',
            pt: 'Preenchimento automático',
            hi: 'स्वतः भरण',
            ar: 'الملء التلقائي',
            'he-IL': 'מילוי אוטומטי',
            uk: 'Автозаповнення',
            ru: 'Автозаполнение',
            tr: 'Otomatik Doldurma',
            pl: 'Automatyczne wypełnianie',
            id: 'Pengisian otomatis',
            vi: 'Tự động điền',
          }),
          default: getDocMetadata('./docs/en/autoFill.md'),
        },
        migration: {
          title: t({
            en: 'Migration',
            'en-GB': 'Migration',
            fr: 'Migration',
            es: 'Migración',
            de: 'Migration',
            it: 'Migrazione',
            ja: '移行',
            ko: '마이그레이션',
            zh: '迁移',
            pt: 'Migração',
            hi: 'माइग्रेशन',
            ar: 'الترحيل',
            'he-IL': 'מיגרציה',
            uk: 'Міграція',
            ru: 'Миграция',
            tr: 'Geçiş',
            pl: 'Migracja',
            id: 'Migrasi',
            vi: 'Di chuyển',
          }),
          default: getDocMetadata('./docs/en/migration.md'),
          subSections: {
            i18next: {
              title: 'i18next',
              default: getDocMetadata(
                './docs/en/migration_from_i18next_to_intlayer.md'
              ),
              frameworks: ['vanilla'],
            },
            'react-i18next': {
              title: 'react-i18next',
              default: getDocMetadata(
                './docs/en/migration_from_react-i18next_to_intlayer.md'
              ),
              frameworks: ['react'],
            },
            'next-i18next': {
              title: 'next-i18next',
              default: getDocMetadata(
                './docs/en/migration_from_next-i18next_to_intlayer.md'
              ),
              frameworks: ['nextjs', 'react'],
            },
            'next-intl': {
              title: 'next-intl',
              default: getDocMetadata(
                './docs/en/migration_from_next-intl_to_intlayer.md'
              ),
              frameworks: ['nextjs', 'react'],
            },
            'vue-i18n': {
              title: 'vue-i18n',
              default: getDocMetadata(
                './docs/en/migration_from_vue-i18n_to_intlayer.md'
              ),
              frameworks: ['vue'],
            },
            'nuxt-i18n': {
              title: '@nuxtjs/i18n',
              default: getDocMetadata(
                './docs/en/migration_from_nuxtjs_i18n_to_intlayer.md'
              ),
              frameworks: ['nuxt', 'vue'],
            },
            'react-intl': {
              title: 'react-intl',
              default: getDocMetadata(
                './docs/en/migration_from_react-intl_to_intlayer.md'
              ),
              frameworks: ['react'],
            },
            lingui: {
              title: 'Lingui',
              default: getDocMetadata(
                './docs/en/migration_from_lingui_to_intlayer.md'
              ),
              frameworks: ['react'],
            },
            'svelte-i18n': {
              title: 'svelte-i18n',
              default: getDocMetadata(
                './docs/en/migration_from_svelte-i18n_to_intlayer.md'
              ),
              frameworks: ['svelte'],
            },
            'ngx-translate': {
              title: 'ngx-translate',
              default: getDocMetadata(
                './docs/en/migration_from_ngx-translate_to_intlayer.md'
              ),
              frameworks: ['angular'],
            },
          },
        },
      },
    },
    environment: {
      title: t({
        en: 'Environment',
        fr: 'Environnement',
        es: 'Entornos',
        'en-GB': 'Environment',
        de: 'Umwelt',
        ja: '環境',
        ko: '환경',
        zh: '环境',
        it: 'Ambiente',
        pt: 'Ambiente',
        hi: 'पर्यावरण',
        ar: 'بيئة',
        'he-IL': 'סביבה',
        uk: 'Середовище',
        ru: 'Окружающая среда',
        tr: 'Ortam',
        pl: 'Środowisko',
        id: 'Lingkungan',
        vi: 'Môi trường',
      }),
      subSections: {
        nextjs: {
          title: 'Next.js',
          default: getDocMetadata('./docs/en/intlayer_with_nextjs_16.md'),
          subSections: {
            15: {
              title: 'Next.js 15',
              default: getDocMetadata('./docs/en/intlayer_with_nextjs_15.md'),
              frameworks: ['nextjs', 'react'],
            },
            14: {
              title: t({
                en: 'Next.js 14 and App Router',
                fr: 'Next.js 14 et App Router',
                es: 'Next.js 14 y App Router',
                'en-GB': 'Next.js 14 and App Router',
                de: 'Next.js 14 und App Router',
                ja: 'Next.js 14とApp Router',
                ko: 'Next.js 14 및 앱 라우터',
                zh: 'Next.js 14和应用路由器',
                it: 'Next.js 14 e App Router',
                pt: 'Next.js 14 e App Router',
                hi: 'Next.js 14 और ऐप राउटर',
                ar: 'Next.js 14 وموجه التطبيق',
                'he-IL': 'Next.js 14 ו-App Router',
                uk: 'Next.js 14 та App Router',
                ru: 'Next.js 14 и App Router',
                tr: 'Next.js 14 ve Uygulama Yönlendirici',
                pl: 'Next.js 14 i App Router',
                id: 'Next.js 14 dan App Router',
                vi: 'Next.js 14 và App Router',
              }),
              default: getDocMetadata('./docs/en/intlayer_with_nextjs_14.md'),
              frameworks: ['nextjs', 'react'],
            },
            'next-with-Page-Router': {
              title: t({
                en: 'Next.js and Page Router',
                fr: 'Next.js et Page Router',
                es: 'Next.js y Page Router',
                'en-GB': 'Next.js and Page Router',
                de: 'Next.js und Page Router',
                ja: 'Next.jsとページルーター',
                ko: 'Next.js 및 페이지 라우터',
                zh: 'Next.js和页面路由器',
                it: 'Next.js e Page Router',
                pt: 'Next.js e Page Router',
                hi: 'Next.js और पेज राउटर',
                ar: 'Next.js وموجه الصفحة',
                'he-IL': 'Next.js ו-Page Router',
                uk: 'Next.js та Page Router',
                ru: 'Next.js и Page Router',
                tr: 'Next.js ve Sayfa Yönlendirici',
                pl: 'Next.js dan Page Router',
                id: 'Next.js dan Page Router',
                vi: 'Next.js và Page Router',
              }),
              default: getDocMetadata(
                './docs/en/intlayer_with_nextjs_page_router.md'
              ),
              frameworks: ['nextjs', 'react'],
            },
            vinext: {
              title: 'vinext',
              default: getDocMetadata('./docs/en/intlayer_with_vinext.md'),
              frameworks: ['nextjs', 'react', 'vite'],
            },
          },
          frameworks: ['nextjs', 'react'],
        },
        'tanstack-start': {
          title: 'Tanstack Start',
          default: getDocMetadata('./docs/en/intlayer_with_tanstack.md'),
          frameworks: ['tanstack', 'react', 'vite'],
          subSections: {
            'tanstack-start-solid': {
              title: 'Tanstack Start Solid',
              default: getDocMetadata(
                './docs/en/intlayer_with_tanstack+solid.md'
              ),
              frameworks: ['solid', 'tanstack', 'vite'],
            },
          },
        },

        astro: {
          title: 'Astro',
          default: getDocMetadata('./docs/en/intlayer_with_astro.md'),
          frameworks: ['astro', 'vite'],
          subSections: {
            'astro-and-react': {
              title: t({
                en: 'Astro and React',
                fr: 'Astro et React',
                es: 'Astro y React',
                'en-GB': 'Astro and React',
                de: 'Astro und React',
                ja: 'AstroおよびReact',
                ko: 'Astro 및 React',
                zh: 'Astro和React',
                it: 'Astro e React',
                pt: 'Astro e React',
                hi: 'Astro और React',
                ar: 'Astro و React',
                'he-IL': 'Astro ו-React',
                uk: 'Astro та React',
                ru: 'Astro и React',
                tr: 'Astro ve React',
                pl: 'Astro dan React',
                id: 'Astro dan React',
                vi: 'Astro và React',
              }),
              default: getDocMetadata('./docs/en/intlayer_with_astro_react.md'),
              frameworks: ['react', 'astro', 'vite'],
            },
            'astro-and-svelte': {
              title: t({
                en: 'Astro and Svelte',
                fr: 'Astro et Svelte',
                es: 'Astro y Svelte',
                'en-GB': 'Astro and Svelte',
                de: 'Astro und Svelte',
                ja: 'AstroおよびSvelte',
                ko: 'Astro 및 Svelte',
                zh: 'Astro和Svelte',
                it: 'Astro e Svelte',
                pt: 'Astro e Svelte',
                hi: 'Astro और Svelte',
                ar: 'Astro و Svelte',
                'he-IL': 'Astro ו-Svelte',
                uk: 'Astro та Svelte',
                ru: 'Astro и Svelte',
                tr: 'Astro ve Svelte',
                pl: 'Astro dan Svelte',
                id: 'Astro dan Svelte',
                vi: 'Astro và Svelte',
              }),
              default: getDocMetadata(
                './docs/en/intlayer_with_astro_svelte.md'
              ),
              frameworks: ['svelte', 'astro', 'vite'],
            },
            'astro-and-vue': {
              title: t({
                en: 'Astro and Vue',
                fr: 'Astro et Vue',
                es: 'Astro y Vue',
                'en-GB': 'Astro and Vue',
                de: 'Astro und Vue',
                ja: 'AstroおよびVue',
                ko: 'Astro 및 Vue',
                zh: 'Astro和Vue',
                it: 'Astro e Vue',
                pt: 'Astro e Vue',
                hi: 'Astro और Vue',
                ar: 'Astro و Vue',
                'he-IL': 'Astro ו-Vue',
                uk: 'Astro та Vue',
                ru: 'Astro и Vue',
                tr: 'Astro ve Vue',
                pl: 'Astro dan Vue',
                id: 'Astro dan Vue',
                vi: 'Astro và Vue',
              }),
              default: getDocMetadata('./docs/en/intlayer_with_astro_vue.md'),
              frameworks: ['vue', 'astro', 'vite'],
            },
            'astro-and-solid': {
              title: t({
                en: 'Astro and Solid',
                fr: 'Astro et Solid',
                es: 'Astro y Solid',
                'en-GB': 'Astro and Solid',
                de: 'Astro und Solid',
                ja: 'AstroおよびSolid',
                ko: 'Astro 및 Solid',
                zh: 'Astro和Solid',
                it: 'Astro e Solid',
                pt: 'Astro e Solid',
                hi: 'Astro और Solid',
                ar: 'Astro و Solid',
                'he-IL': 'Astro ו-Solid',
                uk: 'Astro та Solid',
                ru: 'Astro и Solid',
                tr: 'Astro ve Solid',
                pl: 'Astro dan Solid',
                id: 'Astro dan Solid',
                vi: 'Astro và Solid',
              }),
              default: getDocMetadata('./docs/en/intlayer_with_astro_solid.md'),
              frameworks: ['solid', 'astro', 'vite'],
            },
            'astro-and-preact': {
              title: t({
                en: 'Astro and Preact',
                fr: 'Astro et Preact',
                es: 'Astro y Preact',
                'en-GB': 'Astro and Preact',
                de: 'Astro und Preact',
                ja: 'AstroおよびPreact',
                ko: 'Astro 및 Preact',
                zh: 'Astro和Preact',
                it: 'Astro e Preact',
                pt: 'Astro e Preact',
                hi: 'Astro और Preact',
                ar: 'Astro و Preact',
                'he-IL': 'Astro ו-Preact',
                uk: 'Astro та Preact',
                ru: 'Astro и Preact',
                tr: 'Astro ve Preact',
                pl: 'Astro dan Preact',
                id: 'Astro dan Preact',
                vi: 'Astro và Preact',
              }),
              default: getDocMetadata(
                './docs/en/intlayer_with_astro_preact.md'
              ),
              frameworks: ['preact', 'astro', 'vite'],
            },
            'astro-and-lit': {
              title: t({
                en: 'Astro and Lit',
                fr: 'Astro et Lit',
                es: 'Astro y Lit',
                'en-GB': 'Astro and Lit',
                de: 'Astro und Lit',
                ja: 'AstroおよびLit',
                ko: 'Astro 및 Lit',
                zh: 'Astro和Lit',
                it: 'Astro e Lit',
                pt: 'Astro e Lit',
                hi: 'Astro और Lit',
                ar: 'Astro و Lit',
                'he-IL': 'Astro ו-Lit',
                uk: 'Astro та Lit',
                ru: 'Astro и Lit',
                tr: 'Astro ve Lit',
                pl: 'Astro dan Lit',
                id: 'Astro dan Lit',
                vi: 'Astro và Lit',
              }),
              default: getDocMetadata('./docs/en/intlayer_with_astro_lit.md'),
              frameworks: ['lit', 'astro', 'vite'],
            },
          },
        },

        'remix-3': {
          title: 'Remix 3',
          default: getDocMetadata('./docs/en/intlayer_with_remix_3.md'),
          frameworks: ['remix'],
        },

        'vite-and-react': {
          title: t({
            en: 'Vite and React',
            fr: 'Vite et React',
            es: 'Vite y React',
            'en-GB': 'Vite and React',
            de: 'Vite und React',
            ja: 'ViteおよびReact',
            ko: 'Vite 및 React',
            zh: 'Vite和React',
            it: 'Vite e React',
            pt: 'Vite e React',
            hi: 'Vite और React',
            ar: 'Vite و React',
            'he-IL': 'Vite ו-React',
            uk: 'Vite та React',
            ru: 'Vite и React',
            tr: 'Vite ve React',
            pl: 'Vite dan React',
            id: 'Vite dan React',
            vi: 'Vite và React',
          }),
          default: getDocMetadata('./docs/en/intlayer_with_vite+react.md'),
          frameworks: ['react', 'vite'],
          subSections: {
            'react-router-v7': {
              title: 'React Router v7',
              default: getDocMetadata(
                './docs/en/intlayer_with_react_router_v7.md'
              ),
              frameworks: ['react', 'vite'],
            },
          },
        },

        'vite-and-vue': {
          title: t({
            en: 'Vite and Vue',
            fr: 'Vite et Vue',
            es: 'Vite y Vue',
            'en-GB': 'Vite and Vue',
            de: 'Vite und Vue',
            ja: 'ViteおよびVue',
            ko: 'Vite 및 Vue',
            zh: 'Vite和Vue',
            it: 'Vite e Vue',
            pt: 'Vite e Vue',
            hi: 'Vite और Vue',
            ar: 'Vite و Vue',
            'he-IL': 'Vite ו-Vue',
            uk: 'Vite та Vue',
            ru: 'Vite и Vue',
            tr: 'Vite ve Vue',
            pl: 'Vite dan Vue',
            id: 'Vite dan Vue',
            vi: 'Vite và Vue',
          }),
          default: getDocMetadata('./docs/en/intlayer_with_vite+vue.md'),
          frameworks: ['vue', 'vite'],
          subSections: {
            'nuxt-and-vue': {
              title: t({
                en: 'Nuxt and Vue',
                fr: 'Nuxt et Vue',
                es: 'Nuxt y Vue',
                'en-GB': 'Nuxt and Vue',
                de: 'Nuxt und Vue',
                ja: 'NuxtおよびVue',
                ko: 'Nuxt 및 Vue',
                zh: 'Nuxt和Vue',
                it: 'Nuxt e Vue',
                pt: 'Nuxt e Vue',
                hi: 'Nuxt और Vue',
                ar: 'Nuxt و Vue',
                'he-IL': 'Nuxt ו-Vue',
                uk: 'Nuxt та Vue',
                ru: 'Nuxt и Vue',
                tr: 'Nuxt ve Vue',
                pl: 'Nuxt dan Vue',
                id: 'Nuxt dan Vue',
                vi: 'Nuxt và Vue',
              }),
              default: getDocMetadata('./docs/en/intlayer_with_nuxt.md'),
              frameworks: ['nuxt', 'vue', 'vite'],
            },
          },
        },

        'vite-and-solid': {
          title: t({
            en: 'Vite and Solid',
            fr: 'Vite et Solid',
            es: 'Vite y Solid',
            'en-GB': 'Vite and Solid',
            de: 'Vite und Solid',
            ja: 'ViteおよびSolid',
            ko: 'Vite 및 Solid',
            zh: 'Vite和Solid',
            it: 'Vite e Solid',
            pt: 'Vite e Solid',
            hi: 'Vite और Solid',
            ar: 'Vite و Solid',
            'he-IL': 'Vite ו-Solid',
            uk: 'Vite та Solid',
            ru: 'Vite и Solid',
            tr: 'Vite ve Solid',
            pl: 'Vite dan Solid',
            id: 'Vite dan Solid',
            vi: 'Vite và Solid',
          }),
          default: getDocMetadata('./docs/en/intlayer_with_vite+solid.md'),
          frameworks: ['solid', 'vite'],
          subSections: {
            'vite-and-solid-start': {
              title: 'Solid Start',
              default: getDocMetadata('./docs/en/intlayer_with_solid_start.md'),
              frameworks: ['solid', 'vite'],
            },
          },
        },
        'vite-and-svelte': {
          title: t({
            en: 'Vite and Svelte',
            fr: 'Vite et Svelte',
            es: 'Vite y Svelte',
            'en-GB': 'Vite and Svelte',
            de: 'Vite und Svelte',
            ja: 'ViteおよびSvelte',
            ko: 'Vite 및 Svelte',
            zh: 'Vite和Svelte',
            it: 'Vite e Svelte',
            pt: 'Vite e Svelte',
            hi: 'Vite और Svelte',
            ar: 'Vite و Svelte',
            'he-IL': 'Vite ו-Svelte',
            uk: 'Vite та Svelte',
            ru: 'Vite и Svelte',
            tr: 'Vite ve Svelte',
            pl: 'Vite dan Svelte',
            id: 'Vite dan Svelte',
            vi: 'Vite và Svelte',
          }),
          default: getDocMetadata('./docs/en/intlayer_with_vite+svelte.md'),
          subSections: {
            'vite-and-svelte-kit': {
              title: 'SvelteKit',
              default: getDocMetadata('./docs/en/intlayer_with_svelte_kit.md'),
              frameworks: ['svelte', 'vite'],
            },
          },
          frameworks: ['svelte', 'vite'],
        },

        'vite-and-preact': {
          title: t({
            en: 'Vite and Preact',
            fr: 'Vite et Preact',
            es: 'Vite y Preact',
            'en-GB': 'Vite and Preact',
            de: 'Vite und Preact',
            ja: 'ViteおよびPreact',
            ko: 'Vite 및 Preact',
            zh: 'Vite和Preact',
            it: 'Vite e Preact',
            pt: 'Vite e Preact',
            hi: 'Vite और Preact',
            ar: 'Vite و Preact',
            'he-IL': 'Vite ו-Preact',
            uk: 'Vite та Preact',
            ru: 'Vite и Preact',
            tr: 'Vite ve Preact',
            pl: 'Vite dan Preact',
            id: 'Vite dan Preact',
            vi: 'Vite và Preact',
          }),
          default: getDocMetadata('./docs/en/intlayer_with_vite+preact.md'),
          frameworks: ['preact', 'vite'],
        },
        'vite-and-vanilla-js': {
          title: t({
            en: 'Vite and Vanilla JS',
            fr: 'Vite et Vanilla JS',
            es: 'Vite y Vanilla JS',
            'en-GB': 'Vite and Vanilla JS',
            de: 'Vite und Vanilla JS',
            ja: 'ViteおよびVanilla JS',
            ko: 'Vite 및 Vanilla JS',
            zh: 'Vite和Vanilla JS',
            it: 'Vite e Vanilla JS',
            pt: 'Vite e Vanilla JS',
            hi: 'Vite और Vanilla JS',
            ar: 'Vite و Vanilla JS',
            'he-IL': 'Vite ו-Vanilla JS',
            uk: 'Vite та Vanilla JS',
            ru: 'Vite и Vanilla JS',
            tr: 'Vite ve Vanilla JS',
            pl: 'Vite dan Vanilla JS',
            id: 'Vite dan Vanilla JS',
            vi: 'Vite và Vanilla JS',
          }),
          default: getDocMetadata('./docs/en/intlayer_with_vite+vanilla.md'),
          frameworks: ['vanilla', 'vite'],
          subSections: {
            'vanilla-js': {
              title: t({
                en: 'Vanilla JS (no bundler)',
                'en-GB': 'Vanilla JS (no bundler)',
                fr: 'Vanilla JS (sans bundler)',
                es: 'Vanilla JS (sin bundler)',
                de: 'Vanilla JS (ohne Bundler)',
                ja: 'Vanilla JS (バンドラーなし)',
                ko: 'Vanilla JS (번들러 없음)',
                zh: 'Vanilla JS (无打包器)',
                it: 'Vanilla JS (senza bundler)',
                pt: 'Vanilla JS (sem bundler)',
                hi: 'Vanilla JS (बिना बंडलर के)',
                ar: 'Vanilla JS (بدون مجمع)',
                'he-IL': 'Vanilla JS (ללא bundler)',
                uk: 'Vanilla JS (без бандлера)',
                ru: 'Vanilla JS (без бандлера)',
                tr: 'Vanilla JS (paketleyici olmadan)',
                pl: 'Vanilla JS (bez bundlera)',
                id: 'Vanilla JS (tanpa bundler)',
                vi: 'Vanilla JS (không có bundler)',
              }),
              default: getDocMetadata('./docs/en/intlayer_with_vanilla.md'),
              frameworks: ['vanilla'],
            },
          },
        },
        'vite-and-lit': {
          title: t({
            en: 'Vite and Lit',
            fr: 'Vite et Lit',
            es: 'Vite y Lit',
            'en-GB': 'Vite and Lit',
            de: 'Vite und Lit',
            ja: 'ViteおよびLit',
            ko: 'Vite 및 Lit',
            zh: 'Vite和Lit',
            it: 'Vite e Lit',
            pt: 'Vite e Lit',
            hi: 'Vite और Lit',
            ar: 'Vite و Lit',
            'he-IL': 'Vite ו-Lit',
            uk: 'Vite та Lit',
            ru: 'Vite и Lit',
            tr: 'Vite ve Lit',
            pl: 'Vite dan Lit',
            id: 'Vite dan Lit',
            vi: 'Vite và Lit',
          }),
          default: getDocMetadata('./docs/en/intlayer_with_vite+lit.md'),
          frameworks: ['lit', 'vite'],
        },
        angular: {
          title: 'Angular 21',
          default: getDocMetadata('./docs/en/intlayer_with_angular_21.md'),
          subSections: {
            19: {
              title: 'Angular 19 (Webpack)',
              default: getDocMetadata('./docs/en/intlayer_with_angular_19.md'),
              frameworks: ['angular', 'webpack'],
            },
            analog: {
              title: 'Analog',
              default: getDocMetadata('./docs/en/intlayer_with_analog.md'),
              frameworks: ['angular', 'vite'],
            },
          },
          frameworks: ['angular', 'vite'],
        },

        'react-native-and-expo': {
          title: t({
            en: 'React Native and Expo',
            fr: 'React Native et Expo',
            es: 'React Native y Expo',
            'en-GB': 'React Native and Expo',
            de: 'React Native und Expo',
            ja: 'React NativeとExpo',
            ko: 'React Native 및 Expo',
            zh: 'React Native和Expo',
            it: 'React Native e Expo',
            pt: 'React Native e Expo',
            hi: 'React Native और Expo',
            ar: 'React Native و Expo',
            'he-IL': 'React Native ו-Expo',
            uk: 'React Native та Expo',
            ru: 'React Native и Expo',
            tr: 'React Native ve Expo',
            pl: 'React Native dan Expo',
            id: 'React Native dan Expo',
            vi: 'React Native và Expo',
          }),
          default: getDocMetadata(
            './docs/en/intlayer_with_react_native+expo.md'
          ),
          frameworks: ['react', 'react-native', 'expo'],
        },
        node: {
          title: 'Backend',
          subSections: {
            express: {
              title: 'Express.js',
              default: getDocMetadata('./docs/en/intlayer_with_express.md'),
              frameworks: ['express', 'node'],
            },
            nest: {
              title: 'NestJS',
              default: getDocMetadata('./docs/en/intlayer_with_nestjs.md'),
              frameworks: ['nest', 'node'],
            },
            fastify: {
              title: 'Fastify',
              default: getDocMetadata('./docs/en/intlayer_with_fastify.md'),
              frameworks: ['fastify', 'node'],
            },
            hono: {
              title: 'Hono',
              default: getDocMetadata('./docs/en/intlayer_with_hono.md'),
              frameworks: ['hono', 'node'],
            },
            adonis: {
              title: 'Adonis',
              default: getDocMetadata('./docs/en/intlayer_with_adonisjs.md'),
              frameworks: ['adonis', 'node'],
            },
            elysia: {
              title: 'Elysia',
              default: getDocMetadata('./docs/en/intlayer_with_elysia.md'),
              frameworks: ['elysia', 'node'],
            },
          },
        },

        other: {
          title: t({
            en: 'Other',
            fr: 'Autre',
            es: 'Otro',
            'en-GB': 'Other',
            de: 'Sonstige',
            ja: 'その他',
            ko: '기타',
            zh: '其他',
            it: 'Altro',
            pt: 'Outro',
            hi: 'अन्य',
            ar: 'أخرى',
            'he-IL': 'אחר',
            uk: 'Інше',
            ru: 'Другое',
            tr: 'Diğer',
            pl: 'Inne',
            id: 'Lainnya',
            vi: 'Khác',
          }),
          subSections: {
            'create-react-app': {
              title: 'React CRA',
              default: getDocMetadata(
                './docs/en/intlayer_with_create_react_app.md'
              ),
              frameworks: ['react', 'vite'],
            },
            'lynx-and-react': {
              title: t({
                en: 'Lynx and React',
                fr: 'Lynx et React',
                es: 'Lynx y React',
                'en-GB': 'Lynx and React',
                de: 'Lynx und React',
                ja: 'LynxおよびReact',
                ko: 'Lynx 및 React',
                zh: 'Lynx和React',
                it: 'Lynx e React',
                pt: 'Lynx e React',
                hi: 'Lynx और React',
                ar: 'Lynx و React',
                'he-IL': 'Lynx ו-React',
                uk: 'Lynx та React',
                ru: 'Lynx и React',
                tr: 'Lynx ve React',
                pl: 'Lynx dan React',
                id: 'Lynx dan React',
                vi: 'Lynx và React',
              }),
              default: getDocMetadata('./docs/en/intlayer_with_lynx+react.md'),
              frameworks: ['lynx', 'react'],
            },
            htmx: {
              title: 'htmx',
              default: getDocMetadata('./docs/en/intlayer_with_htmx.md'),
              frameworks: ['htmx'],
            },
          },
        },
      },
    },
    'dev-tools': {
      title: t({
        en: 'Dev tools',
        'en-GB': 'Dev tools',
        fr: 'Outils de développement',
        es: 'Herramientas de desarrollo',
        de: 'Entwicklertools',
        ja: '開発ツール',
        ko: '개발자 도구',
        zh: '开发者工具',
        it: 'Strumenti per sviluppatori',
        pt: 'Ferramentas de desenvolvedor',
        hi: 'डेवलपर टूल्स',
        ar: 'أدوات المطور',
        'he-IL': 'כלי פיתוח',
        uk: 'Інструменти розробника',
        ru: 'Инструменты разработчика',
        tr: 'Geliştirici araçları',
        pl: 'Narzędzia deweloperskie',
        id: 'Alat pengembang',
        vi: 'Công cụ phát triển',
      }),
      subSections: {
        eslint: {
          title: 'ESLint / OXLint',
          default: getDocMetadata('./docs/en/eslint.md'),
        },
        prettier: {
          default: getDocMetadata('./docs/en/prettier.md'),
          title: 'Prettier / Oxfmt',
        },
        'agent-skills': {
          title: 'Agent skills',
          default: getDocMetadata('./docs/en/agent_skills.md'),
        },
        'mcp-server': {
          title: t({
            en: 'MCP Server',
            fr: 'Serveur MCP',
            es: 'Servidor MCP',
            'en-GB': 'MCP Server',
            de: 'MCP-Server',
            ja: 'MCPサーバー',
            ko: 'MCP 서버',
            zh: 'MCP服务器',
            it: 'Server MCP',
            pt: 'Servidor MCP',
            hi: 'इंटलेयर MCP सर्वर',
            ar: 'خادم MCP',
            'he-IL': 'שרת MCP',
            uk: 'Сервер MCP',
            ru: 'Сервер MCP',
            tr: 'MCP Sunucusu',
            pl: 'Serwer MCP',
            id: 'Server MCP',
            vi: 'MCP Server',
          }),
          default: getDocMetadata('./docs/en/mcp_server.md'),
        },
        lsp: {
          title: 'Language Server Protocol',
          default: getDocMetadata('./docs/en/lsp.md'),
        },
        'vs-code-extension': {
          title: t({
            en: 'VS Code Extension',
            fr: 'Extension VS Code',
            es: 'Extensión VS Code',
            'en-GB': 'VS Code Extension',
            de: 'VS Code-Erweiterung',
            ja: 'VS Code拡張機能',
            ko: 'VS Code 확장 기능',
            zh: 'VS Code扩展',
            it: 'Estensione VS Code',
            pt: 'Extensão VS Code',
            ru: 'Расширение VS Code',
            ar: 'امتداد VS Code',
            'he-IL': 'תוסף VS Code',
            uk: 'Розширення VS Code',
            hi: 'VS Code एक्सटेंशन',
            tr: 'VS Code Uzantısı',
            pl: 'Rozszerzenie VS Code',
            id: 'Ekstensi VS Code',
            vi: 'Mở rộng VS Code',
          }),
          default: getDocMetadata('./docs/en/vs_code_extension.md'),
        },
        'chrome-extension': {
          title: t({
            en: 'Chrome & Firefox Extension',
            fr: 'Extension Chrome & Firefox',
            es: 'Extensión de Chrome y Firefox',
            'en-GB': 'Chrome & Firefox Extension',
            de: 'Chrome- & Firefox-Erweiterung',
            ja: 'Chrome & Firefox拡張機能',
            ko: 'Chrome & Firefox 확장 프로그램',
            zh: 'Chrome与Firefox扩展',
            it: 'Estensione Chrome & Firefox',
            pt: 'Extensão do Chrome e Firefox',
            ru: 'Расширение Chrome и Firefox',
            ar: 'إضافة Chrome و Firefox',
            'he-IL': 'תוסף Chrome ו-Firefox',
            uk: 'Розширення Chrome і Firefox',
            hi: 'Chrome और Firefox एक्सटेंशन',
            tr: 'Chrome ve Firefox Uzantısı',
            pl: 'Rozszerzenie Chrome i Firefox',
            id: 'Ekstensi Chrome & Firefox',
            vi: 'Tiện ích Chrome & Firefox',
          }),
          default: getDocMetadata('./docs/en/chrome_extension.md'),
        },
        'github-app': {
          title: 'GitHub App',
          default: getDocMetadata('./docs/en/github_app.md'),
        },
      },
    },
    releases: {
      title: t({
        en: 'Releases',
        'en-GB': 'Releases',
        fr: 'Versions',
        es: 'Versiones',
        de: 'Versionen',
        it: 'Versioni',
        ja: 'リリース',
        ko: '릴리스',
        zh: '发布',
        pt: 'Versões',
        hi: 'रिलीज',
        ar: 'إصدارات',
        'he-IL': 'גרסאות',
        uk: 'Релізи',
        ru: 'Релизы',
        tr: 'Sürümler',
        pl: 'Wersje',
        id: 'Rilis',
        vi: 'Phiên bản',
      }),
      subSections: {
        v10: {
          title: 'v10',
          default: getDocMetadata('./docs/en/releases/v10.md'),
        },
        v9: {
          title: 'v9',
          default: getDocMetadata('./docs/en/releases/v9.md'),
        },
        v8: {
          title: 'v8',
          default: getDocMetadata('./docs/en/releases/v8.md'),
        },
        v7: {
          title: 'v7',
          default: getDocMetadata('./docs/en/releases/v7.md'),
        },
        v6: {
          title: 'v6',
          default: getDocMetadata('./docs/en/releases/v6.md'),
        },
      },
    },
    benchmark: {
      title: t({
        en: 'Benchmark',
        'en-GB': 'Benchmark',
        fr: 'Benchmark',
        es: 'Benchmark',
        de: 'Benchmark',
        it: 'Benchmark',
        ja: 'ベンチマーク',
        ko: '벤치마크',
        zh: '基准测试',
        pt: 'Benchmark',
        hi: 'बेंचमार्क',
        ar: 'مؤشر أداء',
        'he-IL': "בנצ'מרק",
        uk: 'Бенчмарк',
        ru: 'Бенчмарк',
        tr: 'Karşılaştırma',
        pl: 'Benchmark',
        id: 'Benchmark',
        vi: 'Benchmark',
      }),
      default: getDocMetadata('./docs/en/benchmark/index.md'),
      subSections: {
        nextjs: {
          title: 'Next.js',
          default: getDocMetadata('./docs/en/benchmark/nextjs.md'),
          frameworks: ['nextjs', 'react'],
        },
        tanstack: {
          title: 'TanStack',
          default: getDocMetadata('./docs/en/benchmark/tanstack.md'),
          frameworks: ['tanstack', 'react'],
        },
        vue: {
          title: 'Vue',
          default: getDocMetadata('./docs/en/benchmark/vue.md'),
          frameworks: ['vue'],
        },
        solid: {
          title: 'Solid',
          default: getDocMetadata('./docs/en/benchmark/solid.md'),
          frameworks: ['solid'],
        },
        svelte: {
          title: 'Svelte',
          default: getDocMetadata('./docs/en/benchmark/svelte.md'),
          frameworks: ['svelte'],
        },
      },
    },
  },
} satisfies Dictionary;

export default docDataContent;
