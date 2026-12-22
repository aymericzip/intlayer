import { type Dictionary, t } from 'intlayer';

/** Read in `static` mode, whatever the global `dictionary.importMode`. */
const importModeStaticContent = {
  key: 'import-mode-static',
  importMode: 'static',

  content: {
    description: t({
      en: 'Bundled with the page. Every locale ships in the JavaScript: instant, no request.',
      fr: 'Embarqué avec la page. Toutes les langues sont dans le JavaScript : instantané, aucune requête.',
      es: 'Incluido con la página. Todos los idiomas van en el JavaScript: instantáneo, sin petición.',
      ru: 'Входит в бандл страницы. Все языки лежат в JavaScript: мгновенно, без запросов.',
      ja: 'ページと一緒にバンドル。すべてのロケールが JavaScript に含まれます：即時、リクエストなし。',
      ko: '페이지와 함께 번들링됩니다. 모든 로케일이 JavaScript에 들어 있어 즉시, 요청 없이 표시됩니다.',
      zh: '随页面打包。所有语言都在 JavaScript 中：即时显示，无需请求。',
      ar: 'مضمَّن مع الصفحة. كل اللغات داخل JavaScript: فوري، دون طلبات.',
      it: 'Incluso nella pagina. Ogni lingua è nel JavaScript: immediato, nessuna richiesta.',
      'en-GB':
        'Bundled with the page. Every locale ships in the JavaScript: instant, no request.',
      pt: 'Empacotado com a página. Cada idioma vai no JavaScript: instantâneo, sem requisição.',
      hi: 'पेज के साथ बंडल। हर भाषा JavaScript में है: तुरंत, बिना अनुरोध के।',
      tr: 'Sayfayla birlikte paketlenir. Her dil JavaScript’in içindedir: anında, istek yok.',
      pl: 'W bundlu strony. Każdy język jest w JavaScripcie: natychmiast, bez żądań.',
      id: 'Dibundel bersama halaman. Setiap bahasa ada di JavaScript: instan, tanpa permintaan.',
      vi: 'Đóng gói cùng trang. Mọi ngôn ngữ nằm trong JavaScript: tức thì, không cần yêu cầu.',
      uk: 'Входить у бандл сторінки. Усі мови лежать у JavaScript: миттєво, без запитів.',
      'he-IL': 'ארוז עם הדף. כל השפות נמצאות ב-JavaScript: מיידי, בלי בקשות.',
      de: 'Mit der Seite gebündelt. Jede Sprache steckt im JavaScript: sofort, ohne Anfrage.',
    }),
  },
} satisfies Dictionary;

export default importModeStaticContent;
