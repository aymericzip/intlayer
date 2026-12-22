import { type Dictionary, t } from 'intlayer';

/** Read in `fetch` mode, whatever the global `dictionary.importMode`. */
const importModeFetchContent = {
  key: 'import-mode-fetch',
  importMode: 'fetch',

  content: {
    description: t({
      en: 'Fetched from the Live Content server first, so Studio edits show up without a rebuild. Without the server, it falls back to the dynamic import.',
      fr: 'Récupéré d’abord depuis le serveur Live Content, pour voir les modifications de Studio sans rebuild. Sans serveur, il revient à l’import dynamique.',
      es: 'Se descarga primero del servidor Live Content, para ver los cambios de Studio sin recompilar. Sin servidor, vuelve a la importación dinámica.',
      ru: 'Сначала запрашивается с сервера Live Content, поэтому правки из Studio видны без пересборки. Без сервера используется динамический импорт.',
      ja: 'まず Live Content サーバーから取得するので、Studio の編集がリビルドなしで反映されます。サーバーがない場合は動的インポートに切り替わります。',
      ko: '먼저 Live Content 서버에서 가져오므로 Studio 수정 사항이 리빌드 없이 나타납니다. 서버가 없으면 동적 import로 대체됩니다.',
      zh: '优先从 Live Content 服务器获取，Studio 的修改无需重新构建即可显示。没有服务器时回退到动态导入。',
      ar: 'يُجلب أولًا من خادم Live Content، فتظهر تعديلات Studio دون إعادة بناء. دون الخادم، يُستخدم الاستيراد الديناميكي.',
      it: 'Recuperato prima dal server Live Content, così le modifiche di Studio appaiono senza rebuild. Senza server, ripiega sull’import dinamico.',
      'en-GB':
        'Fetched from the Live Content server first, so Studio edits show up without a rebuild. Without the server, it falls back to the dynamic import.',
      pt: 'Buscado primeiro no servidor Live Content, para que as edições do Studio apareçam sem rebuild. Sem o servidor, usa o import dinâmico.',
      hi: 'पहले Live Content सर्वर से लाया जाता है, ताकि Studio के बदलाव बिना रीबिल्ड के दिखें। सर्वर न हो तो डायनैमिक इम्पोर्ट इस्तेमाल होता है।',
      tr: 'Önce Live Content sunucusundan alınır, böylece Studio düzenlemeleri yeniden derleme olmadan görünür. Sunucu yoksa dinamik içe aktarmaya geri döner.',
      pl: 'Najpierw pobierane z serwera Live Content, więc zmiany ze Studio widać bez przebudowy. Bez serwera używany jest import dynamiczny.',
      id: 'Diambil dulu dari server Live Content, sehingga perubahan di Studio muncul tanpa rebuild. Tanpa server, beralih ke impor dinamis.',
      vi: 'Lấy từ máy chủ Live Content trước, nên chỉnh sửa trong Studio hiện ra mà không cần build lại. Không có máy chủ thì dùng import động.',
      uk: 'Спершу запитується із сервера Live Content, тож правки зі Studio видно без перезбирання. Без сервера використовується динамічний імпорт.',
      'he-IL':
        'נשלף קודם משרת Live Content, כך שעריכות ב-Studio מופיעות בלי בנייה מחדש. בלי השרת, חוזר לייבוא הדינמי.',
      de: 'Zuerst vom Live-Content-Server geholt, damit Änderungen im Studio ohne Rebuild erscheinen. Ohne Server greift der dynamische Import.',
    }),
  },
} satisfies Dictionary;

export default importModeFetchContent;
