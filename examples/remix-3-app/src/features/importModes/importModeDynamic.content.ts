import { type Dictionary, t } from 'intlayer';

/** Read in `dynamic` mode, whatever the global `dictionary.importMode`. */
const importModeDynamicContent = {
  key: 'import-mode-dynamic',
  importMode: 'dynamic',

  content: {
    description: t({
      en: 'Loaded on demand: the server reads only the JSON of the requested locale, the first time a page needs it.',
      fr: 'Chargé à la demande : le serveur ne lit que le JSON de la langue demandée, la première fois qu’une page en a besoin.',
      es: 'Cargado bajo demanda: el servidor solo lee el JSON del idioma pedido, la primera vez que una página lo necesita.',
      ru: 'Загружается по требованию: сервер читает только JSON запрошенного языка, когда он впервые нужен странице.',
      ja: '必要なときに読み込み。サーバーはリクエストされたロケールの JSON だけを、ページが初めて必要としたときに読み込みます。',
      ko: '필요할 때 불러옵니다. 서버는 요청된 로케일의 JSON만, 페이지가 처음 필요로 할 때 읽습니다.',
      zh: '按需加载：服务器只读取所请求语言的 JSON，在页面第一次需要它时。',
      ar: 'يُحمَّل عند الطلب: لا يقرأ الخادم إلا ملف JSON للغة المطلوبة، أول مرة تحتاجه فيها صفحة.',
      it: 'Caricato su richiesta: il server legge solo il JSON della lingua richiesta, la prima volta che una pagina ne ha bisogno.',
      'en-GB':
        'Loaded on demand: the server reads only the JSON of the requested locale, the first time a page needs it.',
      pt: 'Carregado sob demanda: o servidor lê só o JSON do idioma pedido, na primeira vez que uma página precisa dele.',
      hi: 'ज़रूरत पर लोड होता है: सर्वर सिर्फ़ माँगी गई भाषा का JSON पढ़ता है, जब किसी पेज को पहली बार उसकी ज़रूरत हो।',
      tr: 'İstek üzerine yüklenir: sunucu yalnızca istenen dilin JSON’unu, bir sayfa ona ilk ihtiyaç duyduğunda okur.',
      pl: 'Ładowany na żądanie: serwer czyta tylko JSON żądanego języka, gdy strona pierwszy raz go potrzebuje.',
      id: 'Dimuat sesuai kebutuhan: server hanya membaca JSON dari locale yang diminta, saat sebuah halaman pertama kali membutuhkannya.',
      vi: 'Tải khi cần: server chỉ đọc JSON của locale được yêu cầu, lần đầu một trang cần đến nó.',
      uk: 'Завантажується на вимогу: сервер читає лише JSON запитаної мови, коли сторінці він уперше потрібен.',
      'he-IL':
        'נטען לפי דרישה: השרת קורא רק את ה-JSON של השפה המבוקשת, בפעם הראשונה שדף צריך אותו.',
      de: 'Bei Bedarf geladen: Der Server liest nur das JSON der angefragten Sprache, wenn eine Seite es zum ersten Mal braucht.',
    }),
  },
} satisfies Dictionary;

export default importModeDynamicContent;
