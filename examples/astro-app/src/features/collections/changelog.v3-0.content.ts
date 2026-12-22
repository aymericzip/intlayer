import { type Dictionary, md, t } from 'intlayer';

/** Item `v3-0` of the `changelog` collection. */
const changelogV30Content = {
  key: 'changelog',
  item: 'v3-0',

  // Plain data kept apart from the content, read with `metadataOnly`
  metadata: {
    id: 'v3-0',
    version: '3.0',
    date: '2026-11-18',
    tags: ['routing', 'perf'],
  },

  content: {
    title: t({
      en: 'Version 3.0: faster routing',
      fr: 'Version 3.0 : un routage plus rapide',
      es: 'Versión 3.0: enrutamiento más rápido',
      ru: 'Версия 3.0: быстрая маршрутизация',
      ja: 'バージョン 3.0：より速いルーティング',
      ko: '버전 3.0: 더 빠른 라우팅',
      zh: '3.0 版：更快的路由',
      ar: 'الإصدار 3.0: توجيه أسرع',
      it: 'Versione 3.0: routing più veloce',
      'en-GB': 'Version 3.0: faster routing',
      pt: 'Versão 3.0: rotas mais rápidas',
      hi: 'संस्करण 3.0: तेज़ रूटिंग',
      tr: 'Sürüm 3.0: daha hızlı yönlendirme',
      pl: 'Wersja 3.0: szybszy routing',
      id: 'Versi 3.0: routing lebih cepat',
      vi: 'Phiên bản 3.0: định tuyến nhanh hơn',
      uk: 'Версія 3.0: швидша маршрутизація',
      'he-IL': 'גרסה 3.0: ניתוב מהיר יותר',
      de: 'Version 3.0: schnelleres Routing',
    }),
    summary: t({
      en: 'Locale detection moved to the edge, pages load 40% faster.',
      fr: 'La détection de langue passe en edge, les pages chargent 40 % plus vite.',
      es: 'La detección de idioma pasa al edge, las páginas cargan un 40 % más rápido.',
      ru: 'Язык теперь определяется на edge, страницы загружаются на 40% быстрее.',
      ja: 'ロケール検出がエッジに移り、ページの読み込みが 40% 速くなりました。',
      ko: '로케일 감지가 엣지로 옮겨져 페이지가 40% 더 빨리 로드됩니다.',
      zh: '语言检测移到了边缘节点，页面加载快了 40%。',
      ar: 'انتقل اكتشاف اللغة إلى الحافة، وأصبحت الصفحات تُحمَّل أسرع بنسبة 40%.',
      it: 'Il rilevamento della lingua avviene all’edge, le pagine si caricano il 40% più velocemente.',
      'en-GB': 'Locale detection moved to the edge, pages load 40% faster.',
      pt: 'A detecção de idioma foi para o edge, as páginas carregam 40% mais rápido.',
      hi: 'भाषा पहचान अब edge पर होती है, पेज 40% तेज़ लोड होते हैं।',
      tr: 'Dil algılama edge’e taşındı, sayfalar %40 daha hızlı yükleniyor.',
      pl: 'Wykrywanie języka przeniesiono na edge, strony ładują się o 40% szybciej.',
      id: 'Deteksi bahasa pindah ke edge, halaman dimuat 40% lebih cepat.',
      vi: 'Việc nhận diện ngôn ngữ chuyển sang edge, trang tải nhanh hơn 40%.',
      uk: 'Мова тепер визначається на edge, сторінки завантажуються на 40% швидше.',
      'he-IL': 'זיהוי השפה עבר ל-edge, והדפים נטענים מהר יותר ב-40%.',
      de: 'Die Spracherkennung läuft jetzt am Edge, Seiten laden 40 % schneller.',
    }),
    body: md(
      t({
        en: '## Faster routing\n\nThe locale is now **detected at the edge**, before the page renders.\n\n- No redirect on the first visit\n- 40% faster time to first byte',
        fr: '## Un routage plus rapide\n\nLa langue est maintenant **détectée en edge**, avant le rendu de la page.\n\n- Plus de redirection à la première visite\n- Un premier octet 40 % plus rapide',
        es: '## Enrutamiento más rápido\n\nEl idioma ahora se **detecta en el edge**, antes de renderizar la página.\n\n- Sin redirección en la primera visita\n- Primer byte un 40 % más rápido',
        ru: '## Быстрая маршрутизация\n\nЯзык теперь **определяется на edge**, до отрисовки страницы.\n\n- Никаких редиректов при первом визите\n- Время до первого байта на 40% меньше',
        ja: '## より速いルーティング\n\nロケールはページのレンダリング前に **エッジで検出** されるようになりました。\n\n- 初回訪問時のリダイレクトなし\n- 最初のバイトまでの時間が 40% 短縮',
        ko: '## 더 빠른 라우팅\n\n이제 로케일이 페이지 렌더링 전에 **엣지에서 감지**됩니다.\n\n- 첫 방문 시 리디렉션 없음\n- 첫 바이트까지의 시간 40% 단축',
        zh: '## 更快的路由\n\n现在语言会在页面渲染之前**在边缘节点检测**。\n\n- 首次访问没有重定向\n- 首字节时间缩短 40%',
        ar: '## توجيه أسرع\n\nأصبحت اللغة **تُكتشف على الحافة** قبل تصيير الصفحة.\n\n- لا إعادة توجيه في الزيارة الأولى\n- زمن الوصول إلى أول بايت أسرع بنسبة 40%',
        it: '## Routing più veloce\n\nLa lingua ora viene **rilevata all’edge**, prima del rendering della pagina.\n\n- Nessun redirect alla prima visita\n- Time to first byte più veloce del 40%',
        'en-GB':
          '## Faster routing\n\nThe locale is now **detected at the edge**, before the page renders.\n\n- No redirect on the first visit\n- 40% faster time to first byte',
        pt: '## Rotas mais rápidas\n\nO idioma agora é **detectado no edge**, antes de a página renderizar.\n\n- Nenhum redirecionamento na primeira visita\n- Time to first byte 40% mais rápido',
        hi: '## तेज़ रूटिंग\n\nभाषा अब पेज रेंडर होने से पहले **edge पर पहचानी जाती है**।\n\n- पहली विज़िट पर कोई रीडायरेक्ट नहीं\n- पहले बाइट तक का समय 40% कम',
        tr: '## Daha hızlı yönlendirme\n\nDil artık sayfa render edilmeden önce **edge’de algılanıyor**.\n\n- İlk ziyarette yönlendirme yok\n- İlk bayta kadar geçen süre %40 daha kısa',
        pl: '## Szybszy routing\n\nJęzyk jest teraz **wykrywany na edge**, zanim strona się wyrenderuje.\n\n- Brak przekierowania przy pierwszej wizycie\n- Czas do pierwszego bajtu krótszy o 40%',
        id: '## Routing lebih cepat\n\nBahasa sekarang **dideteksi di edge**, sebelum halaman dirender.\n\n- Tanpa redirect pada kunjungan pertama\n- Time to first byte 40% lebih cepat',
        vi: '## Định tuyến nhanh hơn\n\nNgôn ngữ giờ được **nhận diện ở edge**, trước khi trang render.\n\n- Không chuyển hướng ở lần truy cập đầu\n- Thời gian đến byte đầu tiên nhanh hơn 40%',
        uk: '## Швидша маршрутизація\n\nМова тепер **визначається на edge**, ще до рендеру сторінки.\n\n- Жодних редиректів під час першого візиту\n- Час до першого байта на 40% менший',
        'he-IL':
          '## ניתוב מהיר יותר\n\nהשפה **מזוהה עכשיו ב-edge**, לפני רינדור הדף.\n\n- בלי הפניה בביקור הראשון\n- זמן עד הבייט הראשון קצר ב-40%',
        de: '## Schnelleres Routing\n\nDie Sprache wird jetzt **am Edge erkannt**, bevor die Seite rendert.\n\n- Keine Weiterleitung beim ersten Besuch\n- 40 % kürzere Time to First Byte',
      })
    ),
  },
} satisfies Dictionary;

export default changelogV30Content;
