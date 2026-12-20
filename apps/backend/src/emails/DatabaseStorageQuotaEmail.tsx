import type { Locale } from '@intlayer/types/allLocales';
import {
  type EmailLocale,
  fillPlaceholders,
  getCommonEmailCopy,
  NotificationEmailLayout,
  resolveLocaleCopy,
} from './components/NotificationEmailLayout';

/** Threshold an email warns about: 80 % of the limit, or the limit itself. */
export type DatabaseStorageQuotaKind = 'warning' | 'reached';

export type DatabaseStorageQuotaEmailProps = {
  username: string;
  organizationName: string;
  /** Storage used, formatted (`412 MB`). */
  usedText: string;
  /** Limit of the plan, formatted (`500 MB`). */
  limitText: string;
  storageUrl: string;
  supportUrl: string;
};

type DatabaseStorageQuotaCopy = {
  subject: string;
  heading: string;
  /** Supports the `{organizationName}`, `{used}` and `{limit}` placeholders. */
  usage: string;
  consequence: string;
  button: string;
};

type LocalizedCopies = Record<
  DatabaseStorageQuotaKind,
  DatabaseStorageQuotaCopy
>;

const englishCopy: LocalizedCopies = {
  warning: {
    subject: 'Your Intlayer storage is 80% full',
    heading: 'Storage almost full',
    usage:
      'The organization {organizationName} uses {used} of the {limit} of its plan, database records and assets included.',
    consequence:
      'Once the limit is reached, new records, translations and uploads are refused. Free some space or upgrade your plan.',
    button: 'See the storage',
  },
  reached: {
    subject: 'Your Intlayer storage is full',
    heading: 'Storage full',
    usage:
      'The organization {organizationName} uses {used} of the {limit} of its plan, database records and assets included.',
    consequence:
      'New records, translations and uploads are refused until you free some space or upgrade your plan. Existing content stays readable.',
    button: 'See the storage',
  },
};

const localeCopies: Record<EmailLocale, LocalizedCopies> = {
  en: englishCopy,
  'en-GB': englishCopy,
  fr: {
    warning: {
      subject: 'Votre stockage Intlayer est plein à 80 %',
      heading: 'Stockage presque plein',
      usage:
        "L'organisation {organizationName} utilise {used} sur les {limit} de son plan, documents de la base et ressources compris.",
      consequence:
        "Une fois la limite atteinte, les nouveaux documents, les traductions et les envois de fichiers sont refusés. Libérez de l'espace ou changez de plan.",
      button: 'Voir le stockage',
    },
    reached: {
      subject: 'Votre stockage Intlayer est plein',
      heading: 'Stockage plein',
      usage:
        "L'organisation {organizationName} utilise {used} sur les {limit} de son plan, documents de la base et ressources compris.",
      consequence:
        "Les nouveaux documents, les traductions et les envois de fichiers sont refusés tant que vous ne libérez pas d'espace ou ne changez pas de plan. Le contenu existant reste lisible.",
      button: 'Voir le stockage',
    },
  },
  es: {
    warning: {
      subject: 'Tu almacenamiento de Intlayer está al 80 %',
      heading: 'Almacenamiento casi lleno',
      usage:
        'La organización {organizationName} usa {used} de los {limit} de su plan, registros de la base de datos y recursos incluidos.',
      consequence:
        'Cuando se alcance el límite, se rechazarán los nuevos registros, traducciones y subidas. Libera espacio o cambia de plan.',
      button: 'Ver el almacenamiento',
    },
    reached: {
      subject: 'Tu almacenamiento de Intlayer está lleno',
      heading: 'Almacenamiento lleno',
      usage:
        'La organización {organizationName} usa {used} de los {limit} de su plan, registros de la base de datos y recursos incluidos.',
      consequence:
        'Los nuevos registros, traducciones y subidas se rechazan hasta que liberes espacio o cambies de plan. El contenido existente sigue siendo legible.',
      button: 'Ver el almacenamiento',
    },
  },
  ru: {
    warning: {
      subject: 'Хранилище Intlayer заполнено на 80 %',
      heading: 'Хранилище почти заполнено',
      usage:
        'Организация {organizationName} использует {used} из {limit} своего тарифа, включая записи базы данных и ресурсы.',
      consequence:
        'После достижения лимита новые записи, переводы и загрузки файлов будут отклоняться. Освободите место или смените тариф.',
      button: 'Посмотреть хранилище',
    },
    reached: {
      subject: 'Хранилище Intlayer заполнено',
      heading: 'Хранилище заполнено',
      usage:
        'Организация {organizationName} использует {used} из {limit} своего тарифа, включая записи базы данных и ресурсы.',
      consequence:
        'Новые записи, переводы и загрузки файлов отклоняются, пока вы не освободите место или не смените тариф. Существующий контент остаётся доступным для чтения.',
      button: 'Посмотреть хранилище',
    },
  },
  ja: {
    warning: {
      subject: 'Intlayer のストレージが 80% に達しました',
      heading: 'ストレージの空きが少なくなっています',
      usage:
        '組織 {organizationName} は、データベースのレコードとアセットを含めて、プランの {limit} のうち {used} を使用しています。',
      consequence:
        '上限に達すると、新しいレコード、翻訳、ファイルのアップロードは拒否されます。空き容量を確保するか、プランを変更してください。',
      button: 'ストレージを確認',
    },
    reached: {
      subject: 'Intlayer のストレージがいっぱいです',
      heading: 'ストレージがいっぱいです',
      usage:
        '組織 {organizationName} は、データベースのレコードとアセットを含めて、プランの {limit} のうち {used} を使用しています。',
      consequence:
        '空き容量を確保するかプランを変更するまで、新しいレコード、翻訳、ファイルのアップロードは拒否されます。既存のコンテンツは引き続き読み取れます。',
      button: 'ストレージを確認',
    },
  },
  ko: {
    warning: {
      subject: 'Intlayer 저장 공간이 80% 찼습니다',
      heading: '저장 공간이 거의 찼습니다',
      usage:
        '조직 {organizationName}이(가) 데이터베이스 레코드와 에셋을 포함해 요금제의 {limit} 중 {used}를 사용하고 있습니다.',
      consequence:
        '한도에 도달하면 새 레코드, 번역, 파일 업로드가 거부됩니다. 공간을 확보하거나 요금제를 변경하세요.',
      button: '저장 공간 보기',
    },
    reached: {
      subject: 'Intlayer 저장 공간이 가득 찼습니다',
      heading: '저장 공간이 가득 찼습니다',
      usage:
        '조직 {organizationName}이(가) 데이터베이스 레코드와 에셋을 포함해 요금제의 {limit} 중 {used}를 사용하고 있습니다.',
      consequence:
        '공간을 확보하거나 요금제를 변경할 때까지 새 레코드, 번역, 파일 업로드가 거부됩니다. 기존 콘텐츠는 계속 읽을 수 있습니다.',
      button: '저장 공간 보기',
    },
  },
  zh: {
    warning: {
      subject: '您的 Intlayer 存储空间已用 80%',
      heading: '存储空间即将用尽',
      usage:
        '组织 {organizationName} 已使用其套餐 {limit} 中的 {used}（含数据库记录和资源）。',
      consequence:
        '达到上限后，新记录、翻译和文件上传将被拒绝。请释放空间或升级套餐。',
      button: '查看存储',
    },
    reached: {
      subject: '您的 Intlayer 存储空间已满',
      heading: '存储空间已满',
      usage:
        '组织 {organizationName} 已使用其套餐 {limit} 中的 {used}（含数据库记录和资源）。',
      consequence:
        '在您释放空间或升级套餐之前，新记录、翻译和文件上传将被拒绝。现有内容仍可读取。',
      button: '查看存储',
    },
  },
  de: {
    warning: {
      subject: 'Ihr Intlayer-Speicher ist zu 80 % belegt',
      heading: 'Speicher fast voll',
      usage:
        'Die Organisation {organizationName} nutzt {used} der {limit} ihres Plans, Datenbankeinträge und Assets eingeschlossen.',
      consequence:
        'Sobald das Limit erreicht ist, werden neue Einträge, Übersetzungen und Uploads abgelehnt. Geben Sie Speicher frei oder wechseln Sie den Plan.',
      button: 'Speicher ansehen',
    },
    reached: {
      subject: 'Ihr Intlayer-Speicher ist voll',
      heading: 'Speicher voll',
      usage:
        'Die Organisation {organizationName} nutzt {used} der {limit} ihres Plans, Datenbankeinträge und Assets eingeschlossen.',
      consequence:
        'Neue Einträge, Übersetzungen und Uploads werden abgelehnt, bis Sie Speicher freigeben oder den Plan wechseln. Bestehende Inhalte bleiben lesbar.',
      button: 'Speicher ansehen',
    },
  },
  ar: {
    warning: {
      subject: 'امتلأت مساحة تخزين Intlayer بنسبة 80٪',
      heading: 'مساحة التخزين على وشك الامتلاء',
      usage:
        'تستخدم المؤسسة {organizationName} ‏{used} من أصل {limit} في خطتها، بما في ذلك سجلات قاعدة البيانات والملفات.',
      consequence:
        'عند بلوغ الحد، تُرفض السجلات الجديدة والترجمات ورفع الملفات. حرّر بعض المساحة أو غيّر خطتك.',
      button: 'عرض التخزين',
    },
    reached: {
      subject: 'امتلأت مساحة تخزين Intlayer',
      heading: 'مساحة التخزين ممتلئة',
      usage:
        'تستخدم المؤسسة {organizationName} ‏{used} من أصل {limit} في خطتها، بما في ذلك سجلات قاعدة البيانات والملفات.',
      consequence:
        'تُرفض السجلات الجديدة والترجمات ورفع الملفات حتى تحرّر بعض المساحة أو تغيّر خطتك. يبقى المحتوى الحالي قابلًا للقراءة.',
      button: 'عرض التخزين',
    },
  },
  it: {
    warning: {
      subject: 'Lo spazio di archiviazione Intlayer è pieno all’80 %',
      heading: 'Spazio quasi esaurito',
      usage:
        "L'organizzazione {organizationName} usa {used} dei {limit} del suo piano, record del database e risorse inclusi.",
      consequence:
        'Una volta raggiunto il limite, nuovi record, traduzioni e caricamenti vengono rifiutati. Libera spazio o cambia piano.',
      button: 'Vedi lo spazio',
    },
    reached: {
      subject: 'Lo spazio di archiviazione Intlayer è pieno',
      heading: 'Spazio esaurito',
      usage:
        "L'organizzazione {organizationName} usa {used} dei {limit} del suo piano, record del database e risorse inclusi.",
      consequence:
        'Nuovi record, traduzioni e caricamenti vengono rifiutati finché non liberi spazio o cambi piano. I contenuti esistenti restano leggibili.',
      button: 'Vedi lo spazio',
    },
  },
  pt: {
    warning: {
      subject: 'Seu armazenamento Intlayer está 80% cheio',
      heading: 'Armazenamento quase cheio',
      usage:
        'A organização {organizationName} usa {used} dos {limit} do plano, incluindo registros do banco de dados e arquivos.',
      consequence:
        'Quando o limite for atingido, novos registros, traduções e envios serão recusados. Libere espaço ou mude de plano.',
      button: 'Ver o armazenamento',
    },
    reached: {
      subject: 'Seu armazenamento Intlayer está cheio',
      heading: 'Armazenamento cheio',
      usage:
        'A organização {organizationName} usa {used} dos {limit} do plano, incluindo registros do banco de dados e arquivos.',
      consequence:
        'Novos registros, traduções e envios são recusados até você liberar espaço ou mudar de plano. O conteúdo existente continua legível.',
      button: 'Ver o armazenamento',
    },
  },
  hi: {
    warning: {
      subject: 'आपका Intlayer स्टोरेज 80% भर गया है',
      heading: 'स्टोरेज लगभग भर गया है',
      usage:
        'संगठन {organizationName} अपने प्लान के {limit} में से {used} उपयोग कर रहा है, डेटाबेस रिकॉर्ड और एसेट सहित।',
      consequence:
        'सीमा पूरी होने पर नए रिकॉर्ड, अनुवाद और अपलोड अस्वीकार कर दिए जाएँगे। कुछ जगह खाली करें या प्लान बदलें।',
      button: 'स्टोरेज देखें',
    },
    reached: {
      subject: 'आपका Intlayer स्टोरेज भर गया है',
      heading: 'स्टोरेज भर गया है',
      usage:
        'संगठन {organizationName} अपने प्लान के {limit} में से {used} उपयोग कर रहा है, डेटाबेस रिकॉर्ड और एसेट सहित।',
      consequence:
        'जब तक आप जगह खाली नहीं करते या प्लान नहीं बदलते, नए रिकॉर्ड, अनुवाद और अपलोड अस्वीकार किए जाते हैं। मौजूदा सामग्री पढ़ी जा सकती है।',
      button: 'स्टोरेज देखें',
    },
  },
  tr: {
    warning: {
      subject: 'Intlayer depolama alanınız %80 doldu',
      heading: 'Depolama alanı neredeyse dolu',
      usage:
        '{organizationName} kuruluşu, veritabanı kayıtları ve dosyalar dahil, planının {limit} alanının {used} kadarını kullanıyor.',
      consequence:
        'Sınıra ulaşıldığında yeni kayıtlar, çeviriler ve yüklemeler reddedilir. Yer açın veya planınızı değiştirin.',
      button: 'Depolamayı görüntüle',
    },
    reached: {
      subject: 'Intlayer depolama alanınız doldu',
      heading: 'Depolama alanı dolu',
      usage:
        '{organizationName} kuruluşu, veritabanı kayıtları ve dosyalar dahil, planının {limit} alanının {used} kadarını kullanıyor.',
      consequence:
        'Yer açana veya planınızı değiştirene kadar yeni kayıtlar, çeviriler ve yüklemeler reddedilir. Mevcut içerik okunabilir kalır.',
      button: 'Depolamayı görüntüle',
    },
  },
  pl: {
    warning: {
      subject: 'Twoja przestrzeń w Intlayer jest zapełniona w 80%',
      heading: 'Przestrzeń prawie pełna',
      usage:
        'Organizacja {organizationName} używa {used} z {limit} swojego planu, wliczając rekordy bazy danych i zasoby.',
      consequence:
        'Po osiągnięciu limitu nowe rekordy, tłumaczenia i przesyłane pliki będą odrzucane. Zwolnij miejsce lub zmień plan.',
      button: 'Zobacz przestrzeń',
    },
    reached: {
      subject: 'Twoja przestrzeń w Intlayer jest pełna',
      heading: 'Przestrzeń pełna',
      usage:
        'Organizacja {organizationName} używa {used} z {limit} swojego planu, wliczając rekordy bazy danych i zasoby.',
      consequence:
        'Nowe rekordy, tłumaczenia i przesyłane pliki są odrzucane, dopóki nie zwolnisz miejsca lub nie zmienisz planu. Istniejące treści pozostają dostępne do odczytu.',
      button: 'Zobacz przestrzeń',
    },
  },
  id: {
    warning: {
      subject: 'Penyimpanan Intlayer Anda sudah terisi 80%',
      heading: 'Penyimpanan hampir penuh',
      usage:
        'Organisasi {organizationName} menggunakan {used} dari {limit} paketnya, termasuk record database dan aset.',
      consequence:
        'Setelah batas tercapai, record baru, terjemahan, dan unggahan akan ditolak. Kosongkan ruang atau ganti paket.',
      button: 'Lihat penyimpanan',
    },
    reached: {
      subject: 'Penyimpanan Intlayer Anda penuh',
      heading: 'Penyimpanan penuh',
      usage:
        'Organisasi {organizationName} menggunakan {used} dari {limit} paketnya, termasuk record database dan aset.',
      consequence:
        'Record baru, terjemahan, dan unggahan ditolak sampai Anda mengosongkan ruang atau mengganti paket. Konten yang ada tetap dapat dibaca.',
      button: 'Lihat penyimpanan',
    },
  },
  vi: {
    warning: {
      subject: 'Bộ nhớ Intlayer của bạn đã dùng 80%',
      heading: 'Bộ nhớ sắp đầy',
      usage:
        'Tổ chức {organizationName} đang dùng {used} trên {limit} của gói, bao gồm bản ghi cơ sở dữ liệu và tài nguyên.',
      consequence:
        'Khi đạt giới hạn, bản ghi mới, bản dịch và tệp tải lên sẽ bị từ chối. Hãy giải phóng dung lượng hoặc đổi gói.',
      button: 'Xem bộ nhớ',
    },
    reached: {
      subject: 'Bộ nhớ Intlayer của bạn đã đầy',
      heading: 'Bộ nhớ đã đầy',
      usage:
        'Tổ chức {organizationName} đang dùng {used} trên {limit} của gói, bao gồm bản ghi cơ sở dữ liệu và tài nguyên.',
      consequence:
        'Bản ghi mới, bản dịch và tệp tải lên bị từ chối cho đến khi bạn giải phóng dung lượng hoặc đổi gói. Nội dung hiện có vẫn đọc được.',
      button: 'Xem bộ nhớ',
    },
  },
  uk: {
    warning: {
      subject: 'Сховище Intlayer заповнене на 80 %',
      heading: 'Сховище майже заповнене',
      usage:
        'Організація {organizationName} використовує {used} із {limit} свого тарифу, разом із записами бази даних і ресурсами.',
      consequence:
        'Після досягнення ліміту нові записи, переклади й завантаження файлів відхилятимуться. Звільніть місце або змініть тариф.',
      button: 'Переглянути сховище',
    },
    reached: {
      subject: 'Сховище Intlayer заповнене',
      heading: 'Сховище заповнене',
      usage:
        'Організація {organizationName} використовує {used} із {limit} свого тарифу, разом із записами бази даних і ресурсами.',
      consequence:
        'Нові записи, переклади й завантаження файлів відхиляються, доки ви не звільните місце або не зміните тариф. Наявний вміст залишається доступним для читання.',
      button: 'Переглянути сховище',
    },
  },
  'he-IL': {
    warning: {
      subject: 'נפח האחסון שלכם ב-Intlayer מלא ב-80%',
      heading: 'האחסון כמעט מלא',
      usage:
        'הארגון {organizationName} משתמש ב-{used} מתוך {limit} בתוכנית שלו, כולל רשומות מסד הנתונים והקבצים.',
      consequence:
        'כשהמגבלה תושג, רשומות חדשות, תרגומים והעלאות קבצים יידחו. פנו מקום או שדרגו את התוכנית.',
      button: 'צפייה באחסון',
    },
    reached: {
      subject: 'נפח האחסון שלכם ב-Intlayer מלא',
      heading: 'האחסון מלא',
      usage:
        'הארגון {organizationName} משתמש ב-{used} מתוך {limit} בתוכנית שלו, כולל רשומות מסד הנתונים והקבצים.',
      consequence:
        'רשומות חדשות, תרגומים והעלאות קבצים נדחים עד שתפנו מקום או תשדרגו את התוכנית. התוכן הקיים נשאר קריא.',
      button: 'צפייה באחסון',
    },
  },
};

/**
 * Localized subject of a storage alert.
 *
 * @param kind - `warning` at 80 %, `reached` at 100 %.
 * @param locale - The recipient locale.
 */
export const getDatabaseStorageQuotaSubject = (
  kind: DatabaseStorageQuotaKind,
  locale?: Locale
): string => resolveLocaleCopy(localeCopies, locale)[kind].subject;

/**
 * Builds the storage alert email component in one locale (spec §6.6).
 *
 * @param kind - `warning` at 80 %, `reached` at 100 %.
 * @param locale - The locale of the copy.
 */
export const createDatabaseStorageQuotaEmail = (
  kind: DatabaseStorageQuotaKind,
  locale?: Locale
) => {
  const DatabaseStorageQuotaEmail = ({
    username,
    organizationName,
    usedText,
    limitText,
    storageUrl,
    supportUrl,
  }: DatabaseStorageQuotaEmailProps) => {
    const copy = resolveLocaleCopy(localeCopies, locale)[kind];
    const commonCopy = getCommonEmailCopy(locale);

    return (
      <NotificationEmailLayout
        locale={locale}
        previewText={copy.subject}
        heading={copy.heading}
        greeting={fillPlaceholders(commonCopy.greeting, { username })}
        paragraphs={[
          fillPlaceholders(copy.usage, {
            organizationName: `"${organizationName}"`,
            used: usedText,
            limit: limitText,
          }),
          copy.consequence,
        ]}
        button={{ label: copy.button, url: storageUrl }}
        support={{
          text: commonCopy.support,
          linkLabel: commonCopy.supportLink,
          url: supportUrl,
        }}
        footer={fillPlaceholders(commonCopy.footer, { username })}
      />
    );
  };

  DatabaseStorageQuotaEmail.PreviewProps = {
    username: 'aymericzip',
    organizationName: 'Acme',
    usedText: '412 MB',
    limitText: '500 MB',
    storageUrl: 'https://studio.intlayer.org/organization#plan',
    supportUrl: 'https://studio.intlayer.org/support',
  } satisfies DatabaseStorageQuotaEmailProps;

  return DatabaseStorageQuotaEmail;
};

/** Default export for the react-email preview server. */
export const DatabaseStorageQuotaEmailEN =
  createDatabaseStorageQuotaEmail('warning');
