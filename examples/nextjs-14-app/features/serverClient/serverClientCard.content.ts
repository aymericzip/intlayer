import { type Dictionary, t } from 'intlayer';

/** Texts around the two panels of the Server & Client Components card. */
const serverClientCardContent = {
  key: 'server-client-card',

  content: {
    serverRow: t({
      en: 'No directive: rendered at build time, sent as HTML. Its code never reaches the browser.',
      fr: 'Pas de directive : rendu au build, envoyé en HTML. Son code n’arrive jamais dans le navigateur.',
      es: 'Sin directiva: se renderiza en el build y llega como HTML. Su código nunca llega al navegador.',
      ru: 'Без директивы: отрисовывается при сборке и приходит как HTML. Его код не попадает в браузер.',
      ja: 'ディレクティブなし：ビルド時にレンダリングされ、HTML として届きます。コードはブラウザに送られません。',
      ko: '지시어 없음: 빌드 시 렌더링되어 HTML로 전달됩니다. 코드는 브라우저로 가지 않습니다.',
      zh: '没有指令：在构建时渲染，以 HTML 送达。它的代码不会进入浏览器。',
      ar: 'بلا توجيه: يُصيَّر عند البناء ويصل بصيغة HTML. لا يصل الكود الخاص به إلى المتصفح أبدًا.',
      it: 'Nessuna direttiva: renderizzato al build, inviato come HTML. Il suo codice non arriva mai al browser.',
      'en-GB':
        'No directive: rendered at build time, sent as HTML. Its code never reaches the browser.',
      pt: 'Sem diretiva: renderizado no build e enviado como HTML. O código dele nunca chega ao navegador.',
      hi: 'कोई डायरेक्टिव नहीं: बिल्ड के समय रेंडर होकर HTML के रूप में आता है। इसका कोड ब्राउज़र तक नहीं पहुँचता।',
      tr: 'Direktif yok: build sırasında oluşturulur, HTML olarak gelir. Kodu tarayıcıya hiç ulaşmaz.',
      pl: 'Bez dyrektywy: renderowany podczas builda i wysyłany jako HTML. Jego kod nigdy nie trafia do przeglądarki.',
      id: 'Tanpa direktif: dirender saat build dan dikirim sebagai HTML. Kodenya tidak pernah sampai ke browser.',
      vi: 'Không có chỉ thị: render lúc build, gửi đi dưới dạng HTML. Mã của nó không bao giờ tới trình duyệt.',
      uk: 'Без директиви: рендериться під час збирання й надходить як HTML. Його код не потрапляє в браузер.',
      'he-IL':
        'בלי הנחיה: מרונדר בזמן ה-build ומגיע כ-HTML. הקוד שלו לא מגיע לדפדפן.',
      de: 'Keine Direktive: beim Build gerendert und als HTML ausgeliefert. Sein Code erreicht den Browser nie.',
    }),
    clientRow: t({
      en: "'use client': pre-rendered as well, then hydrated. The button runs in the browser.",
      fr: "'use client' : pré-rendu lui aussi, puis hydraté. Le bouton tourne dans le navigateur.",
      es: "'use client': también se prerenderiza y luego se hidrata. El botón funciona en el navegador.",
      ru: "'use client': тоже пре-рендерится, затем гидратируется. Кнопка работает в браузере.",
      ja: "'use client'：こちらも事前レンダリングされ、その後ハイドレートされます。ボタンはブラウザで動きます。",
      ko: "'use client': 마찬가지로 사전 렌더링된 뒤 하이드레이션됩니다. 버튼은 브라우저에서 동작합니다.",
      zh: "'use client'：同样预渲染，然后水合。按钮在浏览器中运行。",
      ar: "\u2066'use client'\u2069: يُصيَّر مسبقًا أيضًا ثم يُنشَّط بالـ hydration، فيعمل الزر في المتصفح.",
      it: "'use client': anche lui pre-renderizzato, poi idratato. Il pulsante funziona nel browser.",
      'en-GB':
        "'use client': pre-rendered as well, then hydrated. The button runs in the browser.",
      pt: "'use client': também pré-renderizado, depois hidratado. O botão roda no navegador.",
      hi: "'use client': यह भी पहले से रेंडर होता है, फिर हाइड्रेट होता है। बटन ब्राउज़र में चलता है।",
      tr: "'use client': o da önceden oluşturulur, sonra hydrate edilir. Düğme tarayıcıda çalışır.",
      pl: "'use client': też prerenderowany, potem hydratowany. Przycisk działa w przeglądarce.",
      id: "'use client': juga di-prerender, lalu dihidrasi. Tombolnya berjalan di browser.",
      vi: "'use client': cũng được render trước, rồi hydrate. Nút bấm chạy trên trình duyệt.",
      uk: "'use client': теж пре-рендериться, потім гідратується. Кнопка працює в браузері.",
      'he-IL':
        "\u2066'use client'\u2069: גם הוא מרונדר מראש, ואז עובר hydration. הכפתור רץ בדפדפן.",
      de: "'use client': ebenfalls vorgerendert, dann hydriert. Der Button läuft im Browser.",
    }),
    sameImport: t({
      en: 'The import is the same on both sides: in Server Components, the react-server export condition resolves next-intlayer to the server hooks.',
      fr: 'L’import est le même des deux côtés : dans les Server Components, la condition d’export react-server fait pointer next-intlayer vers les hooks serveur.',
      es: 'El import es el mismo en ambos lados: en los Server Components, la condición de export react-server resuelve next-intlayer a los hooks de servidor.',
      ru: 'Импорт одинаковый на обеих сторонах: в Server Components условие экспорта react-server направляет next-intlayer на серверные хуки.',
      ja: 'import は両側で同じです。Server Components では、export 条件 react-server により next-intlayer がサーバー用フックに解決されます。',
      ko: 'import는 양쪽이 같습니다. Server Components에서는 export 조건 react-server가 next-intlayer를 서버용 훅으로 연결합니다.',
      zh: '两边的 import 完全相同：在 Server Components 中，导出条件 react-server 会把 next-intlayer 解析为服务端 hooks。',
      ar: 'الاستيراد نفسه في الجانبين: في Server Components، يوجّه شرط التصدير react-server الحزمة next-intlayer إلى hooks الخادم.',
      it: 'L’import è lo stesso su entrambi i lati: nei Server Components, la condizione di export react-server risolve next-intlayer negli hook server.',
      'en-GB':
        'The import is the same on both sides: in Server Components, the react-server export condition resolves next-intlayer to the server hooks.',
      pt: 'O import é o mesmo nos dois lados: nos Server Components, a condição de export react-server resolve next-intlayer para os hooks de servidor.',
      hi: 'दोनों तरफ़ import एक ही है: Server Components में export कंडीशन react-server, next-intlayer को सर्वर hooks पर ले जाती है।',
      tr: 'Import iki tarafta da aynı: Server Components içinde react-server export koşulu next-intlayer’ı sunucu hook’larına yönlendirir.',
      pl: 'Import jest taki sam po obu stronach: w Server Components warunek eksportu react-server kieruje next-intlayer do hooków serwerowych.',
      id: 'Import-nya sama di kedua sisi: di Server Components, kondisi export react-server mengarahkan next-intlayer ke hook server.',
      vi: 'Câu import giống nhau ở cả hai phía: trong Server Components, điều kiện export react-server trỏ next-intlayer tới các hook phía server.',
      uk: 'Імпорт однаковий з обох боків: у Server Components умова експорту react-server спрямовує next-intlayer на серверні хуки.',
      'he-IL':
        'ה-import זהה בשני הצדדים: ב-Server Components, תנאי הייצוא react-server מפנה את next-intlayer ל-hooks של השרת.',
      de: 'Der Import ist auf beiden Seiten gleich: In Server Components löst die Export-Bedingung react-server next-intlayer zu den Server-Hooks auf.',
    }),
  },
} satisfies Dictionary;

export default serverClientCardContent;
