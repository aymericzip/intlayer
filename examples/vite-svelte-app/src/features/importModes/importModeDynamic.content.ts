import { type Dictionary, t } from 'intlayer';

/** Read in `dynamic` mode, whatever the global `dictionary.importMode`. */
const importModeDynamicContent = {
  key: 'import-mode-dynamic',
  importMode: 'dynamic',

  content: {
    description: t({
      en: 'Loaded on demand. Only the JSON of the current locale is downloaded; switch the language to load the next one.',
      fr: 'Chargé à la demande. Seul le JSON de la langue courante est téléchargé ; changez de langue pour charger la suivante.',
      es: 'Cargado bajo demanda. Solo se descarga el JSON del idioma actual; cambia de idioma para cargar el siguiente.',
      ru: 'Загружается по требованию. Скачивается только JSON текущего языка; смените язык, чтобы загрузить следующий.',
      ja: '必要なときに読み込み。現在のロケールの JSON だけをダウンロードします。言語を切り替えると次のロケールを読み込みます。',
      ko: '필요할 때 로드됩니다. 현재 로케일의 JSON만 내려받고, 언어를 바꾸면 다음 로케일을 로드합니다.',
      zh: '按需加载。只下载当前语言的 JSON；切换语言会加载下一个。',
      ar: 'يُحمَّل عند الحاجة. يُنزَّل JSON اللغة الحالية فقط؛ غيّر اللغة لتحميل التالية.',
      it: 'Caricato su richiesta. Viene scaricato solo il JSON della lingua corrente; cambia lingua per caricare la successiva.',
      'en-GB':
        'Loaded on demand. Only the JSON of the current locale is downloaded; switch the language to load the next one.',
      pt: 'Carregado sob demanda. Só o JSON do idioma atual é baixado; troque o idioma para carregar o próximo.',
      hi: 'ज़रूरत पर लोड होता है। सिर्फ़ मौजूदा भाषा का JSON डाउनलोड होता है; अगली भाषा लोड करने के लिए भाषा बदलें।',
      tr: 'İhtiyaç anında yüklenir. Yalnızca geçerli dilin JSON’u indirilir; sonrakini yüklemek için dili değiştirin.',
      pl: 'Ładowane na żądanie. Pobierany jest tylko JSON bieżącego języka; zmień język, aby załadować następny.',
      id: 'Dimuat saat dibutuhkan. Hanya JSON bahasa saat ini yang diunduh; ganti bahasa untuk memuat yang berikutnya.',
      vi: 'Tải khi cần. Chỉ JSON của ngôn ngữ hiện tại được tải; đổi ngôn ngữ để tải ngôn ngữ tiếp theo.',
      uk: 'Завантажується на вимогу. Завантажується лише JSON поточної мови; змініть мову, щоб завантажити наступну.',
      'he-IL':
        'נטען לפי דרישה. רק ה-JSON של השפה הנוכחית יורד; החליפו שפה כדי לטעון את הבאה.',
      de: 'Bei Bedarf geladen. Nur das JSON der aktuellen Sprache wird heruntergeladen; wechsle die Sprache, um die nächste zu laden.',
    }),
  },
} satisfies Dictionary;

export default importModeDynamicContent;
