import { type Dictionary, insert, plural, t } from 'intlayer';

const deleteProjectModalContent = {
  key: 'delete-project-modal',
  content: {
    confirmButton: {
      text: t({
        en: 'Delete',
        ar: 'حذف',
        de: 'Löschen',
        'en-GB': 'Delete',
        es: 'Eliminar',
        fr: 'Supprimer',
        'he-IL': 'מחיקה',
        hi: 'हटाएं',
        id: 'Hapus',
        it: 'Elimina',
        ja: '削除',
        ko: '삭제',
        pl: 'Usuń',
        pt: 'Excluir',
        ru: 'Удалить',
        tr: 'Sil',
        uk: 'Видалити',
        vi: 'Xóa',
        zh: '删除',
      }),
    },

    description: t({
      en: 'This cannot be undone. The environments, access keys, settings and analytics of the project are deleted too.',
      ar: 'لا يمكن التراجع عن ذلك. تُحذف أيضًا بيئات المشروع ومفاتيح الوصول والإعدادات والتحليلات.',
      de: 'Dies kann nicht rückgängig gemacht werden. Auch die Umgebungen, Zugriffsschlüssel, Einstellungen und Analysen des Projekts werden gelöscht.',
      'en-GB':
        'This cannot be undone. The environments, access keys, settings and analytics of the project are deleted too.',
      es: 'Esta acción no se puede deshacer. También se eliminan los entornos, las claves de acceso, la configuración y las analíticas del proyecto.',
      fr: 'Cette action est irréversible. Les environnements, les clés d’accès, les paramètres et les statistiques du projet sont aussi supprimés.',
      'he-IL':
        'לא ניתן לבטל פעולה זו. גם הסביבות, מפתחות הגישה, ההגדרות והניתוחים של הפרויקט נמחקים.',
      hi: 'इसे पूर्ववत नहीं किया जा सकता। प्रोजेक्ट के एनवायरनमेंट, एक्सेस कुंजियाँ, सेटिंग्स और एनालिटिक्स भी हटा दिए जाते हैं।',
      id: 'Tindakan ini tidak dapat dibatalkan. Environment, kunci akses, pengaturan, dan analitik proyek juga dihapus.',
      it: 'L’operazione è irreversibile. Vengono eliminati anche gli ambienti, le chiavi di accesso, le impostazioni e le statistiche del progetto.',
      ja: 'この操作は元に戻せません。プロジェクトの環境、アクセスキー、設定、アナリティクスも削除されます。',
      ko: '되돌릴 수 없습니다. 프로젝트의 환경, 액세스 키, 설정, 분석 데이터도 삭제됩니다.',
      pl: 'Tej operacji nie można cofnąć. Usunięte zostaną także środowiska, klucze dostępu, ustawienia i statystyki projektu.',
      pt: 'Esta ação não pode ser desfeita. Os ambientes, as chaves de acesso, as configurações e as análises do projeto também são excluídos.',
      ru: 'Это действие нельзя отменить. Среды, ключи доступа, настройки и аналитика проекта также будут удалены.',
      tr: 'Bu işlem geri alınamaz. Projenin ortamları, erişim anahtarları, ayarları ve analizleri de silinir.',
      uk: 'Цю дію не можна скасувати. Середовища, ключі доступу, налаштування та аналітику проєкту також буде видалено.',
      vi: 'Không thể hoàn tác thao tác này. Môi trường, khóa truy cập, cài đặt và dữ liệu phân tích của dự án cũng bị xóa.',
      zh: '此操作无法撤销。项目的环境、访问密钥、设置和分析数据也会被删除。',
    }),

    impactIntro: t({
      en: 'By deleting this project, you will also delete, in all its environments:',
      ar: 'بحذف هذا المشروع، ستحذف أيضًا، في جميع بيئاته:',
      de: 'Mit diesem Projekt löschen Sie auch, in allen Umgebungen:',
      'en-GB':
        'By deleting this project, you will also delete, in all its environments:',
      es: 'Al eliminar este proyecto, también eliminará, en todos sus entornos:',
      fr: 'En supprimant ce projet, vous supprimerez aussi, dans tous ses environnements :',
      'he-IL': 'במחיקת הפרויקט הזה תמחקו גם, בכל הסביבות שלו:',
      hi: 'इस प्रोजेक्ट को हटाने पर, इसके सभी एनवायरनमेंट से ये भी हट जाएंगे:',
      id: 'Dengan menghapus proyek ini, Anda juga menghapus, di semua environment:',
      it: 'Eliminando questo progetto, eliminerai anche, in tutti i suoi ambienti:',
      ja: 'このプロジェクトを削除すると、すべての環境で次のものも削除されます：',
      ko: '이 프로젝트를 삭제하면 모든 환경에서 다음 항목도 삭제됩니다:',
      pl: 'Usuwając ten projekt, usuniesz także, we wszystkich jego środowiskach:',
      pt: 'Ao excluir este projeto, você também excluirá, em todos os seus ambientes:',
      ru: 'Вместе с этим проектом во всех его средах будут удалены:',
      tr: 'Bu projeyi sildiğinizde, tüm ortamlarında şunlar da silinir:',
      uk: 'Разом із цим проєктом у всіх його середовищах буде видалено:',
      vi: 'Khi xóa dự án này, bạn cũng sẽ xóa, trong mọi môi trường:',
      zh: '删除此项目时，还会删除其所有环境中的以下内容：',
    }),

    impact: {
      dictionaryCount: t({
        en: plural({
          one: '{{count}} dictionary',
          other: '{{count}} dictionaries',
        }),
        ar: plural({
          one: 'قاموس واحد',
          two: 'قاموسان',
          few: '{{count}} قواميس',
          other: '{{count}} قاموسًا',
        }),
        de: plural({
          one: '{{count}} Wörterbuch',
          other: '{{count}} Wörterbücher',
        }),
        'en-GB': plural({
          one: '{{count}} dictionary',
          other: '{{count}} dictionaries',
        }),
        es: plural({
          one: '{{count}} diccionario',
          other: '{{count}} diccionarios',
        }),
        fr: plural({
          one: '{{count}} dictionnaire',
          other: '{{count}} dictionnaires',
        }),
        'he-IL': plural({ one: 'מילון אחד', other: '{{count}} מילונים' }),
        hi: plural({ other: '{{count}} शब्दकोश' }),
        id: plural({ other: '{{count}} kamus' }),
        it: plural({
          one: '{{count}} dizionario',
          other: '{{count}} dizionari',
        }),
        ja: plural({ other: '{{count}} 件の辞書' }),
        ko: plural({ other: '사전 {{count}}개' }),
        pl: plural({
          one: '{{count}} słownik',
          few: '{{count}} słowniki',
          many: '{{count}} słowników',
          other: '{{count}} słownika',
        }),
        pt: plural({
          one: '{{count}} dicionário',
          other: '{{count}} dicionários',
        }),
        ru: plural({
          one: '{{count}} словарь',
          few: '{{count}} словаря',
          many: '{{count}} словарей',
          other: '{{count}} словаря',
        }),
        tr: plural({ other: '{{count}} sözlük' }),
        uk: plural({
          one: '{{count}} словник',
          few: '{{count}} словники',
          many: '{{count}} словників',
          other: '{{count}} словника',
        }),
        vi: plural({ other: '{{count}} từ điển' }),
        zh: plural({ other: '{{count}} 个字典' }),
      }),
      tagCount: t({
        en: plural({ one: '{{count}} tag', other: '{{count}} tags' }),
        ar: plural({
          one: 'وسم واحد',
          two: 'وسمان',
          few: '{{count}} وسوم',
          other: '{{count}} وسمًا',
        }),
        de: plural({ one: '{{count}} Tag', other: '{{count}} Tags' }),
        'en-GB': plural({ one: '{{count}} tag', other: '{{count}} tags' }),
        es: plural({ one: '{{count}} etiqueta', other: '{{count}} etiquetas' }),
        fr: plural({ one: '{{count}} tag', other: '{{count}} tags' }),
        'he-IL': plural({ one: 'תגית אחת', other: '{{count}} תגיות' }),
        hi: plural({ other: '{{count}} टैग' }),
        id: plural({ other: '{{count}} tag' }),
        it: plural({ one: '{{count}} tag', other: '{{count}} tag' }),
        ja: plural({ other: '{{count}} 件のタグ' }),
        ko: plural({ other: '태그 {{count}}개' }),
        pl: plural({
          one: '{{count}} tag',
          few: '{{count}} tagi',
          many: '{{count}} tagów',
          other: '{{count}} tagu',
        }),
        pt: plural({ one: '{{count}} tag', other: '{{count}} tags' }),
        ru: plural({
          one: '{{count}} тег',
          few: '{{count}} тега',
          many: '{{count}} тегов',
          other: '{{count}} тега',
        }),
        tr: plural({ other: '{{count}} etiket' }),
        uk: plural({
          one: '{{count}} тег',
          few: '{{count}} теги',
          many: '{{count}} тегів',
          other: '{{count}} тегу',
        }),
        vi: plural({ other: '{{count}} thẻ' }),
        zh: plural({ other: '{{count}} 个标签' }),
      }),
      assetCount: t({
        en: plural({ one: '{{count}} asset', other: '{{count}} assets' }),
        ar: plural({
          one: 'ملف واحد',
          two: 'ملفان',
          few: '{{count}} ملفات',
          other: '{{count}} ملفًا',
        }),
        de: plural({ one: '{{count}} Asset', other: '{{count}} Assets' }),
        'en-GB': plural({ one: '{{count}} asset', other: '{{count}} assets' }),
        es: plural({ one: '{{count}} archivo', other: '{{count}} archivos' }),
        fr: plural({ one: '{{count}} fichier', other: '{{count}} fichiers' }),
        'he-IL': plural({ one: 'קובץ אחד', other: '{{count}} קבצים' }),
        hi: plural({ other: '{{count}} एसेट' }),
        id: plural({ other: '{{count}} aset' }),
        it: plural({ one: '{{count}} file', other: '{{count}} file' }),
        ja: plural({ other: '{{count}} 件のアセット' }),
        ko: plural({ other: '에셋 {{count}}개' }),
        pl: plural({
          one: '{{count}} zasób',
          few: '{{count}} zasoby',
          many: '{{count}} zasobów',
          other: '{{count}} zasobu',
        }),
        pt: plural({ one: '{{count}} arquivo', other: '{{count}} arquivos' }),
        ru: plural({
          one: '{{count}} файл',
          few: '{{count}} файла',
          many: '{{count}} файлов',
          other: '{{count}} файла',
        }),
        tr: plural({ other: '{{count}} dosya' }),
        uk: plural({
          one: '{{count}} файл',
          few: '{{count}} файли',
          many: '{{count}} файлів',
          other: '{{count}} файлу',
        }),
        vi: plural({ other: '{{count}} tệp' }),
        zh: plural({ other: '{{count}} 个资源文件' }),
      }),
      databaseTableCount: t({
        en: plural({
          one: '{{count}} database table',
          other: '{{count}} database tables',
        }),
        ar: plural({
          one: 'جدول قاعدة بيانات واحد',
          two: 'جدولا قاعدة بيانات',
          few: '{{count}} جداول قاعدة بيانات',
          other: '{{count}} جدول قاعدة بيانات',
        }),
        de: plural({
          one: '{{count}} Datenbanktabelle',
          other: '{{count}} Datenbanktabellen',
        }),
        'en-GB': plural({
          one: '{{count}} database table',
          other: '{{count}} database tables',
        }),
        es: plural({
          one: '{{count}} tabla de base de datos',
          other: '{{count}} tablas de base de datos',
        }),
        fr: plural({
          one: '{{count}} table de base de données',
          other: '{{count}} tables de base de données',
        }),
        'he-IL': plural({
          one: 'טבלת מסד נתונים אחת',
          other: '{{count}} טבלאות מסד נתונים',
        }),
        hi: plural({ other: '{{count}} डेटाबेस तालिकाएँ' }),
        id: plural({ other: '{{count}} tabel database' }),
        it: plural({
          one: '{{count}} tabella del database',
          other: '{{count}} tabelle del database',
        }),
        ja: plural({ other: '{{count}} 件のデータベーステーブル' }),
        ko: plural({ other: '데이터베이스 테이블 {{count}}개' }),
        pl: plural({
          one: '{{count}} tabela bazy danych',
          few: '{{count}} tabele bazy danych',
          many: '{{count}} tabel bazy danych',
          other: '{{count}} tabeli bazy danych',
        }),
        pt: plural({
          one: '{{count}} tabela do banco de dados',
          other: '{{count}} tabelas do banco de dados',
        }),
        ru: plural({
          one: '{{count}} таблица базы данных',
          few: '{{count}} таблицы базы данных',
          many: '{{count}} таблиц базы данных',
          other: '{{count}} таблицы базы данных',
        }),
        tr: plural({ other: '{{count}} veritabanı tablosu' }),
        uk: plural({
          one: '{{count}} таблиця бази даних',
          few: '{{count}} таблиці бази даних',
          many: '{{count}} таблиць бази даних',
          other: '{{count}} таблиці бази даних',
        }),
        vi: plural({ other: '{{count}} bảng cơ sở dữ liệu' }),
        zh: plural({ other: '{{count}} 个数据库表' }),
      }),
      databaseRecordCount: t({
        en: plural({
          one: '{{count}} database record',
          other: '{{count}} database records',
        }),
        ar: plural({
          one: 'سجل قاعدة بيانات واحد',
          two: 'سجلا قاعدة بيانات',
          few: '{{count}} سجلات قاعدة بيانات',
          other: '{{count}} سجل قاعدة بيانات',
        }),
        de: plural({
          one: '{{count}} Datensatz',
          other: '{{count}} Datensätze',
        }),
        'en-GB': plural({
          one: '{{count}} database record',
          other: '{{count}} database records',
        }),
        es: plural({
          one: '{{count}} registro de base de datos',
          other: '{{count}} registros de base de datos',
        }),
        fr: plural({
          one: '{{count}} enregistrement de base de données',
          other: '{{count}} enregistrements de base de données',
        }),
        'he-IL': plural({
          one: 'רשומת מסד נתונים אחת',
          other: '{{count}} רשומות מסד נתונים',
        }),
        hi: plural({ other: '{{count}} डेटाबेस रिकॉर्ड' }),
        id: plural({ other: '{{count}} record database' }),
        it: plural({
          one: '{{count}} record del database',
          other: '{{count}} record del database',
        }),
        ja: plural({ other: '{{count}} 件のデータベースレコード' }),
        ko: plural({ other: '데이터베이스 레코드 {{count}}개' }),
        pl: plural({
          one: '{{count}} rekord bazy danych',
          few: '{{count}} rekordy bazy danych',
          many: '{{count}} rekordów bazy danych',
          other: '{{count}} rekordu bazy danych',
        }),
        pt: plural({
          one: '{{count}} registro do banco de dados',
          other: '{{count}} registros do banco de dados',
        }),
        ru: plural({
          one: '{{count}} запись базы данных',
          few: '{{count}} записи базы данных',
          many: '{{count}} записей базы данных',
          other: '{{count}} записи базы данных',
        }),
        tr: plural({ other: '{{count}} veritabanı kaydı' }),
        uk: plural({
          one: '{{count}} запис бази даних',
          few: '{{count}} записи бази даних',
          many: '{{count}} записів бази даних',
          other: '{{count}} запису бази даних',
        }),
        vi: plural({ other: '{{count}} bản ghi cơ sở dữ liệu' }),
        zh: plural({ other: '{{count}} 条数据库记录' }),
      }),
      flagCount: t({
        en: plural({
          one: '{{count}} feature flag',
          other: '{{count}} feature flags',
        }),
        ar: plural({
          one: 'علامة ميزة واحدة',
          two: 'علامتا ميزات',
          few: '{{count}} علامات ميزات',
          other: '{{count}} علامة ميزة',
        }),
        de: plural({
          one: '{{count}} Feature-Flag',
          other: '{{count}} Feature-Flags',
        }),
        'en-GB': plural({
          one: '{{count}} feature flag',
          other: '{{count}} feature flags',
        }),
        es: plural({
          one: '{{count}} feature flag',
          other: '{{count}} feature flags',
        }),
        fr: plural({
          one: '{{count}} feature flag',
          other: '{{count}} feature flags',
        }),
        'he-IL': plural({
          one: 'דגל תכונה אחד',
          other: '{{count}} דגלי תכונה',
        }),
        hi: plural({ other: '{{count}} फ़ीचर फ़्लैग' }),
        id: plural({ other: '{{count}} feature flag' }),
        it: plural({
          one: '{{count}} feature flag',
          other: '{{count}} feature flag',
        }),
        ja: plural({ other: '{{count}} 件のフィーチャーフラグ' }),
        ko: plural({ other: '기능 플래그 {{count}}개' }),
        pl: plural({
          one: '{{count}} flaga funkcji',
          few: '{{count}} flagi funkcji',
          many: '{{count}} flag funkcji',
          other: '{{count}} flagi funkcji',
        }),
        pt: plural({
          one: '{{count}} feature flag',
          other: '{{count}} feature flags',
        }),
        ru: plural({
          one: '{{count}} флаг функции',
          few: '{{count}} флага функций',
          many: '{{count}} флагов функций',
          other: '{{count}} флага функций',
        }),
        tr: plural({ other: '{{count}} özellik bayrağı' }),
        uk: plural({
          one: '{{count}} прапорець функції',
          few: '{{count}} прапорці функцій',
          many: '{{count}} прапорців функцій',
          other: '{{count}} прапорця функції',
        }),
        vi: plural({ other: '{{count}} cờ tính năng' }),
        zh: plural({ other: '{{count}} 个功能开关' }),
      }),
      experimentCount: t({
        en: plural({
          one: '{{count}} experiment',
          other: '{{count}} experiments',
        }),
        ar: plural({
          one: 'تجربة واحدة',
          two: 'تجربتان',
          few: '{{count}} تجارب',
          other: '{{count}} تجربة',
        }),
        de: plural({
          one: '{{count}} Experiment',
          other: '{{count}} Experimente',
        }),
        'en-GB': plural({
          one: '{{count}} experiment',
          other: '{{count}} experiments',
        }),
        es: plural({
          one: '{{count}} experimento',
          other: '{{count}} experimentos',
        }),
        fr: plural({
          one: '{{count}} expérience',
          other: '{{count}} expériences',
        }),
        'he-IL': plural({ one: 'ניסוי אחד', other: '{{count}} ניסויים' }),
        hi: plural({ other: '{{count}} प्रयोग' }),
        id: plural({ other: '{{count}} eksperimen' }),
        it: plural({
          one: '{{count}} esperimento',
          other: '{{count}} esperimenti',
        }),
        ja: plural({ other: '{{count}} 件の実験' }),
        ko: plural({ other: '실험 {{count}}개' }),
        pl: plural({
          one: '{{count}} eksperyment',
          few: '{{count}} eksperymenty',
          many: '{{count}} eksperymentów',
          other: '{{count}} eksperymentu',
        }),
        pt: plural({
          one: '{{count}} experimento',
          other: '{{count}} experimentos',
        }),
        ru: plural({
          one: '{{count}} эксперимент',
          few: '{{count}} эксперимента',
          many: '{{count}} экспериментов',
          other: '{{count}} эксперимента',
        }),
        tr: plural({ other: '{{count}} deney' }),
        uk: plural({
          one: '{{count}} експеримент',
          few: '{{count}} експерименти',
          many: '{{count}} експериментів',
          other: '{{count}} експерименту',
        }),
        vi: plural({ other: '{{count}} thử nghiệm' }),
        zh: plural({ other: '{{count}} 个实验' }),
      }),
    },

    sharedDictionaryCount: t({
      en: plural({
        one: '{{count}} dictionary shared with other projects is kept, and only removed from this one.',
        other:
          '{{count}} dictionaries shared with other projects are kept, and only removed from this one.',
      }),
      ar: plural({
        one: 'يُحتفظ بقاموس واحد مشترك مع مشاريع أخرى، ويُزال من هذا المشروع فقط.',
        two: 'يُحتفظ بقاموسين مشتركين مع مشاريع أخرى، ويُزالان من هذا المشروع فقط.',
        few: '{{count}} قواميس مشتركة مع مشاريع أخرى يُحتفظ بها، وتُزال من هذا المشروع فقط.',
        other:
          '{{count}} قاموسًا مشتركًا مع مشاريع أخرى يُحتفظ بها، وتُزال من هذا المشروع فقط.',
      }),
      de: plural({
        one: '{{count}} mit anderen Projekten geteiltes Wörterbuch bleibt erhalten und wird nur aus diesem Projekt entfernt.',
        other:
          '{{count}} mit anderen Projekten geteilte Wörterbücher bleiben erhalten und werden nur aus diesem Projekt entfernt.',
      }),
      'en-GB': plural({
        one: '{{count}} dictionary shared with other projects is kept, and only removed from this one.',
        other:
          '{{count}} dictionaries shared with other projects are kept, and only removed from this one.',
      }),
      es: plural({
        one: '{{count}} diccionario compartido con otros proyectos se conserva y solo se quita de este.',
        other:
          '{{count}} diccionarios compartidos con otros proyectos se conservan y solo se quitan de este.',
      }),
      fr: plural({
        one: '{{count}} dictionnaire partagé avec d’autres projets est conservé, et seulement retiré de celui-ci.',
        other:
          '{{count}} dictionnaires partagés avec d’autres projets sont conservés, et seulement retirés de celui-ci.',
      }),
      'he-IL': plural({
        one: 'מילון אחד המשותף עם פרויקטים אחרים נשמר, ומוסר רק מהפרויקט הזה.',
        other:
          '{{count}} מילונים המשותפים עם פרויקטים אחרים נשמרים, ומוסרים רק מהפרויקט הזה.',
      }),
      hi: plural({
        other:
          '{{count}} शब्दकोश अन्य प्रोजेक्ट के साथ साझा हैं: वे बने रहेंगे और केवल इस प्रोजेक्ट से हटाए जाएंगे।',
      }),
      id: plural({
        other:
          '{{count}} kamus yang dibagikan dengan proyek lain tetap disimpan, dan hanya dikeluarkan dari proyek ini.',
      }),
      it: plural({
        one: '{{count}} dizionario condiviso con altri progetti viene conservato e rimosso solo da questo.',
        other:
          '{{count}} dizionari condivisi con altri progetti vengono conservati e rimossi solo da questo.',
      }),
      ja: plural({
        other:
          '他のプロジェクトと共有している {{count}} 件の辞書は残り、このプロジェクトからのみ外されます。',
      }),
      ko: plural({
        other:
          '다른 프로젝트와 공유된 사전 {{count}}개는 유지되며, 이 프로젝트에서만 제거됩니다.',
      }),
      pl: plural({
        one: '{{count}} słownik współdzielony z innymi projektami zostanie zachowany i usunięty tylko z tego projektu.',
        few: '{{count}} słowniki współdzielone z innymi projektami zostaną zachowane i usunięte tylko z tego projektu.',
        many: '{{count}} słowników współdzielonych z innymi projektami zostanie zachowanych i usuniętych tylko z tego projektu.',
        other:
          '{{count}} słownika współdzielonego z innymi projektami zostanie zachowane i usunięte tylko z tego projektu.',
      }),
      pt: plural({
        one: '{{count}} dicionário compartilhado com outros projetos é mantido e removido apenas deste.',
        other:
          '{{count}} dicionários compartilhados com outros projetos são mantidos e removidos apenas deste.',
      }),
      ru: plural({
        one: '{{count}} словарь, общий с другими проектами, сохранится и будет убран только из этого проекта.',
        few: '{{count}} словаря, общих с другими проектами, сохранятся и будут убраны только из этого проекта.',
        many: '{{count}} словарей, общих с другими проектами, сохранятся и будут убраны только из этого проекта.',
        other:
          '{{count}} словаря, общих с другими проектами, сохранятся и будут убраны только из этого проекта.',
      }),
      tr: plural({
        other:
          '{{count}} sözlük diğer projelerle paylaşılıyor: korunur ve yalnızca bu projeden çıkarılır.',
      }),
      uk: plural({
        one: '{{count}} словник, спільний з іншими проєктами, збережеться і буде вилучений лише з цього проєкту.',
        few: '{{count}} словники, спільні з іншими проєктами, збережуться і будуть вилучені лише з цього проєкту.',
        many: '{{count}} словників, спільних з іншими проєктами, збережуться і будуть вилучені лише з цього проєкту.',
        other:
          '{{count}} словника, спільного з іншими проєктами, збережуться і будуть вилучені лише з цього проєкту.',
      }),
      vi: plural({
        other:
          '{{count}} từ điển dùng chung với dự án khác được giữ lại và chỉ bị gỡ khỏi dự án này.',
      }),
      zh: plural({
        other: '与其他项目共享的 {{count}} 个字典会保留，仅从此项目中移除。',
      }),
    }),

    impactLoading: t({
      en: 'Counting the content of the project…',
      ar: 'جارٍ حساب محتوى المشروع…',
      de: 'Inhalte des Projekts werden gezählt…',
      'en-GB': 'Counting the content of the project…',
      es: 'Contando el contenido del proyecto…',
      fr: 'Calcul du contenu du projet…',
      'he-IL': 'סופרים את תוכן הפרויקט…',
      hi: 'प्रोजेक्ट की सामग्री गिनी जा रही है…',
      id: 'Menghitung konten proyek…',
      it: 'Conteggio dei contenuti del progetto…',
      ja: 'プロジェクトのコンテンツを集計しています…',
      ko: '프로젝트 콘텐츠를 집계하는 중…',
      pl: 'Zliczanie zawartości projektu…',
      pt: 'Contando o conteúdo do projeto…',
      ru: 'Подсчёт содержимого проекта…',
      tr: 'Projenin içeriği sayılıyor…',
      uk: 'Підрахунок вмісту проєкту…',
      vi: 'Đang đếm nội dung của dự án…',
      zh: '正在统计项目内容…',
    }),

    typeName: insert(
      t({
        en: 'Type the project name {{name}} to confirm',
        ar: 'اكتب اسم المشروع {{name}} للتأكيد',
        de: 'Geben Sie zur Bestätigung den Projektnamen {{name}} ein',
        'en-GB': 'Type the project name {{name}} to confirm',
        es: 'Escriba el nombre del proyecto {{name}} para confirmar',
        fr: 'Saisissez le nom du projet {{name}} pour confirmer',
        'he-IL': 'הקלידו את שם הפרויקט {{name}} כדי לאשר',
        hi: 'पुष्टि करने के लिए प्रोजेक्ट का नाम {{name}} टाइप करें',
        id: 'Ketik nama proyek {{name}} untuk mengonfirmasi',
        it: 'Digita il nome del progetto {{name}} per confermare',
        ja: '確認のため、プロジェクト名 {{name}} を入力してください',
        ko: '확인하려면 프로젝트 이름 {{name}}을(를) 입력하세요',
        pl: 'Wpisz nazwę projektu {{name}}, aby potwierdzić',
        pt: 'Digite o nome do projeto {{name}} para confirmar',
        ru: 'Введите название проекта {{name}} для подтверждения',
        tr: 'Onaylamak için proje adını {{name}} yazın',
        uk: 'Введіть назву проєкту {{name}} для підтвердження',
        vi: 'Nhập tên dự án {{name}} để xác nhận',
        zh: '输入项目名称 {{name}} 以确认',
      })
    ),

    title: t({
      en: 'Delete Project',
      ar: 'حذف المشروع',
      de: 'Projekt löschen',
      'en-GB': 'Delete Project',
      es: 'Eliminar proyecto',
      fr: 'Supprimer le Project',
      'he-IL': 'מחיקת פרויקט',
      hi: 'प्रोजेक्ट हटाएं',
      id: 'Hapus Project',
      it: 'Elimina progetto',
      ja: 'プロジェクトを削除',
      ko: '프로젝트 삭제',
      pl: 'Usuń projekt',
      pt: 'Excluir projeto',
      ru: 'Удалить проект',
      tr: 'Projeyi Sil',
      uk: 'Видалити проєкт',
      vi: 'Xóa Project',
      zh: '删除项目',
    }),
  },
  title: 'Delete project modal',
  description:
    'Confirmation modal content for deleting a project. Lists what is deleted with the project and asks to type its name.',
  tags: ['dashboard', 'project management', 'modal'],
} satisfies Dictionary;

export default deleteProjectModalContent;
