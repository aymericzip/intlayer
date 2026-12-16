import { type Dictionary, t } from 'intlayer';

const emptyDictionariesContent = {
  key: 'empty-dictionaries',
  content: {
    title: t({
      en: 'No dictionary yet',
      ar: 'لا يوجد قاموس بعد',
      de: 'Noch kein Wörterbuch',
      'en-GB': 'No dictionary yet',
      es: 'Aún no hay ningún diccionario',
      fr: 'Aucun dictionnaire pour l’instant',
      'he-IL': 'עדיין אין מילון',
      hi: 'अभी तक कोई शब्दकोश नहीं',
      id: 'Belum ada kamus',
      it: 'Ancora nessun dizionario',
      ja: 'まだ辞書がありません',
      ko: '아직 사전이 없습니다',
      pl: 'Brak słowników',
      pt: 'Ainda não há nenhum dicionário',
      ru: 'Пока нет словарей',
      tr: 'Henüz sözlük yok',
      uk: 'Поки що немає словників',
      vi: 'Chưa có từ điển nào',
      zh: '暂无字典',
    }),
    description: t({
      en: 'Declare your content in `.content` files, set the access key of this project in intlayer.config.ts, then push your dictionaries:',
      ar: 'عرّف المحتوى في ملفات `.content`، واضبط مفتاح الوصول لهذا المشروع في intlayer.config.ts، ثم ادفع القواميس:',
      de: 'Deklarieren Sie Ihre Inhalte in `.content`-Dateien, tragen Sie den Zugriffsschlüssel dieses Projekts in intlayer.config.ts ein und pushen Sie dann Ihre Wörterbücher:',
      'en-GB':
        'Declare your content in `.content` files, set the access key of this project in intlayer.config.ts, then push your dictionaries:',
      es: 'Declara tu contenido en archivos `.content`, configura la clave de acceso de este proyecto en intlayer.config.ts y luego haz push de tus diccionarios:',
      fr: 'Déclarez votre contenu dans des fichiers `.content`, renseignez la clé d’accès de ce projet dans intlayer.config.ts, puis poussez vos dictionnaires :',
      'he-IL':
        'הגדירו את התוכן בקובצי `.content`, הגדירו את מפתח הגישה של הפרויקט ב-intlayer.config.ts, ואז דחפו את המילונים:',
      hi: 'अपनी सामग्री `.content` फ़ाइलों में घोषित करें, intlayer.config.ts में इस प्रोजेक्ट की एक्सेस कुंजी सेट करें, फिर अपने शब्दकोश पुश करें:',
      id: 'Deklarasikan konten Anda di file `.content`, atur kunci akses proyek ini di intlayer.config.ts, lalu push kamus Anda:',
      it: 'Dichiara i tuoi contenuti nei file `.content`, imposta la chiave di accesso di questo progetto in intlayer.config.ts, poi esegui il push dei dizionari:',
      ja: '`.content` ファイルにコンテンツを宣言し、intlayer.config.ts にこのプロジェクトのアクセスキーを設定してから、辞書を push します:',
      ko: '`.content` 파일에 콘텐츠를 선언하고 intlayer.config.ts에 이 프로젝트의 액세스 키를 설정한 뒤 사전을 푸시하세요:',
      pl: 'Zadeklaruj treści w plikach `.content`, ustaw klucz dostępu tego projektu w intlayer.config.ts, a potem wypchnij słowniki:',
      pt: 'Declare o seu conteúdo em ficheiros `.content`, defina a chave de acesso deste projeto no intlayer.config.ts e faça push dos dicionários:',
      ru: 'Объявите контент в файлах `.content`, укажите ключ доступа этого проекта в intlayer.config.ts и отправьте словари:',
      tr: 'İçeriğinizi `.content` dosyalarında tanımlayın, bu projenin erişim anahtarını intlayer.config.ts içinde ayarlayın, ardından sözlüklerinizi push edin:',
      uk: 'Оголосіть контент у файлах `.content`, вкажіть ключ доступу цього проєкту в intlayer.config.ts і надішліть словники:',
      vi: 'Khai báo nội dung trong các tệp `.content`, đặt khóa truy cập của dự án này trong intlayer.config.ts, rồi push các từ điển:',
      zh: '在 `.content` 文件中声明内容，在 intlayer.config.ts 中设置此项目的访问密钥，然后推送字典：',
    }),
  },
  title: 'Empty dictionaries',
  description:
    'Empty state of the dictionary lists telling how to push the dictionaries declared in the codebase.',
} satisfies Dictionary;

export default emptyDictionariesContent;
