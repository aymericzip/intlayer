import { type Dictionary, md, t } from 'intlayer';

const markdownCardContent = {
  key: 'markdown-card',

  content: {
    // The front matter is exposed as `article.metadata`
    article: md(
      t({
        en: `---
title: Release notes
author: Ada
readingTime: 2
---

## What's new in this release

Content declared in **Markdown** stays readable by translators, and renders as *real HTML elements*.

- Headings, lists and \`inline code\`
- [Links](https://intlayer.org) and emphasis
- Components written in the text, like the callout below

<Callout>Map this tag to a component and it renders it.</Callout>

> Write once, render with the components of your design system.`,
        fr: `---
title: Notes de version
author: Ada
readingTime: 2
---

## Les nouveautés de cette version

Le contenu déclaré en **Markdown** reste lisible par les traducteurs, et se rend en *vrais éléments HTML*.

- Titres, listes et \`code inline\`
- [Liens](https://intlayer.org) et emphase
- Des composants écrits dans le texte, comme l’encadré ci-dessous

<Callout>Associez cette balise à un composant et il l’affiche.</Callout>

> Écrivez une fois, rendez avec les composants de votre design system.`,
        es: `---
title: Notas de la versión
author: Ada
readingTime: 2
---

## Novedades de esta versión

El contenido declarado en **Markdown** sigue siendo legible para los traductores, y se renderiza como *elementos HTML reales*.

- Títulos, listas y \`código inline\`
- [Enlaces](https://intlayer.org) y énfasis
- Componentes escritos en el texto, como el aviso de abajo

<Callout>Asocia esta etiqueta a un componente y lo renderiza.</Callout>

> Escribe una vez, renderiza con los componentes de tu design system.`,
        ru: `---
title: Примечания к выпуску
author: Ada
readingTime: 2
---

## Что нового в этой версии

Контент, объявленный в **Markdown**, остаётся понятным для переводчиков и отрисовывается как *настоящие элементы HTML*.

- Заголовки, списки и \`встроенный код\`
- [Ссылки](https://intlayer.org) и выделение
- Компоненты прямо в тексте, как блок ниже

<Callout>Сопоставьте этот тег с компонентом, и он его отрисует.</Callout>

> Пишите один раз, отрисовывайте компонентами своей дизайн-системы.`,
        ja: `---
title: リリースノート
author: Ada
readingTime: 2
---

## このリリースの新機能

**Markdown** で宣言したコンテンツは翻訳者にとって読みやすく、*本物の HTML 要素* としてレンダリングされます。

- 見出し、リスト、\`インラインコード\`
- [リンク](https://intlayer.org) と強調
- テキスト内に書いたコンポーネント（下の囲みのように）

<Callout>このタグをコンポーネントに対応付ければ、それでレンダリングされます。</Callout>

> 一度書けば、デザインシステムのコンポーネントでレンダリングできます。`,
        ko: `---
title: 릴리스 노트
author: Ada
readingTime: 2
---

## 이번 릴리스의 새로운 기능

**Markdown**으로 선언한 콘텐츠는 번역가가 읽기 쉽고, *실제 HTML 요소*로 렌더링됩니다.

- 제목, 목록, \`인라인 코드\`
- [링크](https://intlayer.org)와 강조
- 아래 안내 상자처럼 텍스트 안에 쓴 컴포넌트

<Callout>이 태그를 컴포넌트에 연결하면 그 컴포넌트로 렌더링됩니다.</Callout>

> 한 번 쓰고, 디자인 시스템의 컴포넌트로 렌더링하세요.`,
        zh: `---
title: 版本说明
author: Ada
readingTime: 2
---

## 本版本的新内容

用 **Markdown** 声明的内容对译者来说易于阅读，并会渲染成*真正的 HTML 元素*。

- 标题、列表和 \`行内代码\`
- [链接](https://intlayer.org)和强调
- 写在文本里的组件，比如下面的提示框

<Callout>把这个标签映射到一个组件，它就会用该组件渲染。</Callout>

> 写一次，用你的设计系统组件渲染。`,
        ar: `---
title: ملاحظات الإصدار
author: Ada
readingTime: 2
---

## ما الجديد في هذا الإصدار

يبقى المحتوى المعرَّف بـ **Markdown** مقروءًا للمترجمين، ويُصيَّر *كعناصر HTML حقيقية*.

- العناوين والقوائم و\`الكود المضمن\`
- [الروابط](https://intlayer.org) والتأكيد
- مكونات مكتوبة داخل النص، مثل الملاحظة أدناه

<Callout>اربط هذا الوسم بمكوّن وسيُصيِّره.</Callout>

> اكتب مرة واحدة، وصيِّر بمكونات نظام التصميم الخاص بك.`,
        it: `---
title: Note di rilascio
author: Ada
readingTime: 2
---

## Le novità di questa versione

Il contenuto dichiarato in **Markdown** resta leggibile per i traduttori e diventa *veri elementi HTML*.

- Titoli, liste e \`codice inline\`
- [Link](https://intlayer.org) ed enfasi
- Componenti scritti nel testo, come il riquadro qui sotto

<Callout>Associa questo tag a un componente e verrà renderizzato.</Callout>

> Scrivi una volta, renderizza con i componenti del tuo design system.`,
        'en-GB': `---
title: Release notes
author: Ada
readingTime: 2
---

## What's new in this release

Content declared in **Markdown** stays readable by translators, and renders as *real HTML elements*.

- Headings, lists and \`inline code\`
- [Links](https://intlayer.org) and emphasis
- Components written in the text, like the callout below

<Callout>Map this tag to a component and it renders it.</Callout>

> Write once, render with the components of your design system.`,
        pt: `---
title: Notas da versão
author: Ada
readingTime: 2
---

## O que há de novo nesta versão

O conteúdo declarado em **Markdown** continua legível para os tradutores e vira *elementos HTML de verdade*.

- Títulos, listas e \`código inline\`
- [Links](https://intlayer.org) e ênfase
- Componentes escritos no texto, como o destaque abaixo

<Callout>Associe esta tag a um componente e ele a renderiza.</Callout>

> Escreva uma vez, renderize com os componentes do seu design system.`,
        hi: `---
title: रिलीज़ नोट्स
author: Ada
readingTime: 2
---

## इस रिलीज़ में नया क्या है

**Markdown** में घोषित कंटेंट अनुवादकों के लिए पढ़ने लायक रहता है, और *असली HTML एलिमेंट* के रूप में रेंडर होता है।

- हेडिंग, सूचियाँ और \`इनलाइन कोड\`
- [लिंक](https://intlayer.org) और ज़ोर
- टेक्स्ट में लिखे कंपोनेंट, जैसे नीचे वाला बॉक्स

<Callout>इस टैग को किसी कंपोनेंट से जोड़ें और वह इसे रेंडर करेगा।</Callout>

> एक बार लिखें, अपने डिज़ाइन सिस्टम के कंपोनेंट से रेंडर करें।`,
        tr: `---
title: Sürüm notları
author: Ada
readingTime: 2
---

## Bu sürümdeki yenilikler

**Markdown** ile tanımlanan içerik çevirmenler için okunabilir kalır ve *gerçek HTML öğeleri* olarak render edilir.

- Başlıklar, listeler ve \`satır içi kod\`
- [Bağlantılar](https://intlayer.org) ve vurgu
- Metne yazılan bileşenler, aşağıdaki not kutusu gibi

<Callout>Bu etiketi bir bileşene eşleyin, o da onu render etsin.</Callout>

> Bir kez yazın, tasarım sisteminizin bileşenleriyle render edin.`,
        pl: `---
title: Informacje o wydaniu
author: Ada
readingTime: 2
---

## Co nowego w tej wersji

Treść zadeklarowana w **Markdown** pozostaje czytelna dla tłumaczy i renderuje się jako *prawdziwe elementy HTML*.

- Nagłówki, listy i \`kod inline\`
- [Linki](https://intlayer.org) i wyróżnienia
- Komponenty wpisane w tekst, jak ramka poniżej

<Callout>Przypisz ten tag do komponentu, a on go wyrenderuje.</Callout>

> Napisz raz, renderuj komponentami swojego design systemu.`,
        id: `---
title: Catatan rilis
author: Ada
readingTime: 2
---

## Yang baru di rilis ini

Konten yang dideklarasikan dalam **Markdown** tetap mudah dibaca penerjemah, dan dirender sebagai *elemen HTML sungguhan*.

- Judul, daftar, dan \`kode inline\`
- [Tautan](https://intlayer.org) dan penekanan
- Komponen yang ditulis di dalam teks, seperti kotak di bawah

<Callout>Petakan tag ini ke sebuah komponen dan komponen itu yang merendernya.</Callout>

> Tulis sekali, render dengan komponen design system Anda.`,
        vi: `---
title: Ghi chú phát hành
author: Ada
readingTime: 2
---

## Có gì mới trong bản phát hành này

Nội dung khai báo bằng **Markdown** vẫn dễ đọc với người dịch, và được render thành *phần tử HTML thật*.

- Tiêu đề, danh sách và \`mã inline\`
- [Liên kết](https://intlayer.org) và nhấn mạnh
- Component viết ngay trong văn bản, như khung ghi chú bên dưới

<Callout>Ánh xạ thẻ này sang một component và component đó sẽ render nó.</Callout>

> Viết một lần, render bằng component trong design system của bạn.`,
        uk: `---
title: Примітки до випуску
author: Ada
readingTime: 2
---

## Що нового в цій версії

Контент, оголошений у **Markdown**, лишається зрозумілим для перекладачів і рендериться як *справжні елементи HTML*.

- Заголовки, списки та \`вбудований код\`
- [Посилання](https://intlayer.org) й виділення
- Компоненти просто в тексті, як блок нижче

<Callout>Зіставте цей тег із компонентом, і він його відрендерить.</Callout>

> Пишіть один раз, рендеріть компонентами своєї дизайн-системи.`,
        'he-IL': `---
title: הערות גרסה
author: Ada
readingTime: 2
---

## מה חדש בגרסה הזו

תוכן שמוגדר ב-**Markdown** נשאר קריא למתרגמים, ומרונדר *כאלמנטים אמיתיים של HTML*.

- כותרות, רשימות ו\`קוד בשורה\`
- [קישורים](https://intlayer.org) והדגשה
- רכיבים שנכתבים בתוך הטקסט, כמו התיבה למטה

<Callout>מפו את התגית הזו לרכיב, והוא ירנדר אותה.</Callout>

> כותבים פעם אחת, ומרנדרים עם הרכיבים של מערכת העיצוב שלכם.`,
        de: `---
title: Versionshinweise
author: Ada
readingTime: 2
---

## Neu in dieser Version

In **Markdown** deklarierter Content bleibt für Übersetzer lesbar und wird als *echte HTML-Elemente* gerendert.

- Überschriften, Listen und \`Inline-Code\`
- [Links](https://intlayer.org) und Hervorhebungen
- Komponenten direkt im Text, wie der Hinweis unten

<Callout>Ordne diesem Tag eine Komponente zu, und sie rendert ihn.</Callout>

> Einmal schreiben, mit den Komponenten deines Design Systems rendern.`,
      })
    ),

    modes: {
      auto: {
        label: t({
          en: 'Default',
          fr: 'Par défaut',
          es: 'Por defecto',
          ru: 'По умолчанию',
          ja: 'デフォルト',
          ko: '기본',
          zh: '默认',
          ar: 'افتراضي',
          it: 'Predefinito',
          'en-GB': 'Default',
          pt: 'Padrão',
          hi: 'डिफ़ॉल्ट',
          tr: 'Varsayılan',
          pl: 'Domyślnie',
          id: 'Bawaan',
          vi: 'Mặc định',
          uk: 'За замовчуванням',
          'he-IL': 'ברירת מחדל',
          de: 'Standard',
        }),
        description: t({
          en: '.value is the HTML of the built-in compiler. <Callout> has no component here, so only its text shows.',
          fr: '.value est le HTML du compilateur intégré. <Callout> n’a pas de composant ici, seul son texte s’affiche.',
          es: '.value es el HTML del compilador integrado. <Callout> no tiene componente aquí, solo se ve su texto.',
          ru: '.value возвращает HTML встроенного компилятора. У <Callout> здесь нет компонента, поэтому виден только его текст.',
          ja: '.value は組み込みコンパイラーの HTML です。ここでは <Callout> にコンポーネントがないため、テキストだけが表示されます。',
          ko: '.value는 내장 컴파일러의 HTML입니다. 여기서는 <Callout>에 컴포넌트가 없어 텍스트만 보입니다.',
          zh: '.value 是内置编译器生成的 HTML。这里 <Callout> 没有组件，所以只显示它的文本。',
          ar: '\u2066.value\u2069 هو HTML الناتج عن المترجم المدمج. لا يملك <Callout> مكونًا هنا، فيظهر نصه فقط.',
          it: '.value è l’HTML del compilatore integrato. Qui <Callout> non ha un componente, quindi si vede solo il suo testo.',
          'en-GB':
            '.value is the HTML of the built-in compiler. <Callout> has no component here, so only its text shows.',
          pt: '.value é o HTML do compilador embutido. Aqui <Callout> não tem componente, então só o texto aparece.',
          hi: '.value बिल्ट-इन कंपाइलर का HTML है। यहाँ <Callout> का कोई कंपोनेंट नहीं है, इसलिए सिर्फ़ उसका टेक्स्ट दिखता है।',
          tr: '.value, yerleşik derleyicinin HTML’idir. Burada <Callout> için bileşen yok, bu yüzden yalnızca metni görünür.',
          pl: '.value to HTML wbudowanego kompilatora. <Callout> nie ma tu komponentu, więc widać tylko jego tekst.',
          id: '.value adalah HTML dari compiler bawaan. <Callout> tidak punya komponen di sini, jadi hanya teksnya yang tampil.',
          vi: '.value là HTML của trình biên dịch tích hợp. Ở đây <Callout> không có component, nên chỉ hiện văn bản của nó.',
          uk: '.value повертає HTML вбудованого компілятора. У <Callout> тут немає компонента, тому видно лише його текст.',
          'he-IL':
            '\u2066.value\u2069 הוא ה-HTML של המהדר המובנה. ל-<Callout> אין כאן רכיב, ולכן מוצג רק הטקסט שלו.',
          de: '.value ist das HTML des eingebauten Compilers. <Callout> hat hier keine Komponente, also erscheint nur sein Text.',
        }),
      },
      use: {
        label: t({
          en: 'Local .use()',
          fr: '.use() local',
          es: '.use() local',
          ru: 'Локальный .use()',
          ja: 'ローカルの .use()',
          ko: '로컬 .use()',
          zh: '局部 .use()',
          ar: '\u2066.use()\u2069 محلي',
          it: '.use() locale',
          'en-GB': 'Local .use()',
          pt: '.use() local',
          hi: 'लोकल .use()',
          tr: 'Yerel .use()',
          pl: 'Lokalne .use()',
          id: '.use() lokal',
          vi: '.use() cục bộ',
          uk: 'Локальний .use()',
          'he-IL': '\u2066.use()\u2069 מקומי',
          de: 'Lokales .use()',
        }),
        description: t({
          en: '.use() renders this node with your components: functions that return HTML.',
          fr: '.use() rend ce nœud avec vos composants : des fonctions qui renvoient du HTML.',
          es: '.use() renderiza este nodo con tus componentes: funciones que devuelven HTML.',
          ru: '.use() отрисовывает этот узел с вашими компонентами: функциями, которые возвращают HTML.',
          ja: '.use() はこのノードを独自のコンポーネント（HTML を返す関数）でレンダリングします。',
          ko: '.use()는 이 노드를 직접 만든 컴포넌트, 즉 HTML을 반환하는 함수로 렌더링합니다.',
          zh: '.use() 用你的组件渲染这个节点：组件是返回 HTML 的函数。',
          ar: 'يُصيِّر \u2066.use()\u2069 هذه العقدة بمكوناتك: دوال تُعيد HTML.',
          it: '.use() rende questo nodo con i tuoi componenti: funzioni che restituiscono HTML.',
          'en-GB':
            '.use() renders this node with your components: functions that return HTML.',
          pt: '.use() renderiza este nó com seus componentes: funções que retornam HTML.',
          hi: '.use() इस नोड को आपके कंपोनेंट से रेंडर करता है: ऐसे फ़ंक्शन जो HTML लौटाते हैं।',
          tr: '.use() bu düğümü kendi bileşenlerinizle render eder: HTML döndüren fonksiyonlar.',
          pl: '.use() renderuje ten węzeł z twoimi komponentami: funkcjami, które zwracają HTML.',
          id: '.use() merender node ini dengan komponen Anda: fungsi yang mengembalikan HTML.',
          vi: '.use() render nút này bằng component của bạn: các hàm trả về HTML.',
          uk: '.use() рендерить цей вузол із вашими компонентами: функціями, що повертають HTML.',
          'he-IL':
            '\u2066.use()\u2069 מרנדר את הצומת הזה עם הרכיבים שלכם: פונקציות שמחזירות HTML.',
          de: '.use() rendert diesen Knoten mit deinen Komponenten: Funktionen, die HTML zurückgeben.',
        }),
      },
      raw: {
        label: t({
          en: 'Raw string',
          fr: 'Chaîne brute',
          es: 'Cadena cruda',
          ru: 'Исходная строка',
          ja: '生の文字列',
          ko: '원본 문자열',
          zh: '原始字符串',
          ar: 'النص الخام',
          it: 'Stringa grezza',
          'en-GB': 'Raw string',
          pt: 'String bruta',
          hi: 'रॉ स्ट्रिंग',
          tr: 'Ham metin',
          pl: 'Surowy string',
          id: 'String mentah',
          vi: 'Chuỗi thô',
          uk: 'Сирий рядок',
          'he-IL': 'מחרוזת גולמית',
          de: 'Roher String',
        }),
        description: t({
          en: 'getIntlayer from intlayer returns the node as declared: its markdown field is the source, for a meta description or a search index.',
          fr: 'getIntlayer d’intlayer renvoie le nœud tel que déclaré : son champ markdown est la source, pour une meta description ou un index de recherche.',
          es: 'getIntlayer de intlayer devuelve el nodo tal como se declaró: su campo markdown es la fuente, para una meta description o un índice de búsqueda.',
          ru: 'getIntlayer из intlayer возвращает узел в объявленном виде: поле markdown содержит исходник для meta description или поискового индекса.',
          ja: 'intlayer の getIntlayer は宣言したままのノードを返します。markdown フィールドがソースで、meta description や検索インデックスに使えます。',
          ko: 'intlayer의 getIntlayer는 선언한 그대로의 노드를 반환합니다. markdown 필드가 원본이며, meta description이나 검색 인덱스에 쓸 수 있습니다.',
          zh: 'intlayer 的 getIntlayer 返回声明时的节点：它的 markdown 字段就是源码，可用于 meta description 或搜索索引。',
          ar: 'يُعيد getIntlayer من intlayer العقدة كما عُرِّفت: حقلها markdown هو المصدر، لوصف meta أو فهرس بحث.',
          it: 'getIntlayer di intlayer restituisce il nodo così come è dichiarato: il campo markdown è il sorgente, per una meta description o un indice di ricerca.',
          'en-GB':
            'getIntlayer from intlayer returns the node as declared: its markdown field is the source, for a meta description or a search index.',
          pt: 'getIntlayer do intlayer retorna o nó como foi declarado: o campo markdown é a fonte, para uma meta description ou um índice de busca.',
          hi: 'intlayer का getIntlayer नोड को घोषित रूप में लौटाता है: उसका markdown फ़ील्ड सोर्स है, meta description या सर्च इंडेक्स के लिए।',
          tr: 'intlayer’ın getIntlayer’ı düğümü tanımlandığı gibi döndürür: markdown alanı kaynaktır; meta description ya da arama dizini için.',
          pl: 'getIntlayer z intlayer zwraca węzeł w zadeklarowanej postaci: pole markdown to źródło, do meta description albo indeksu wyszukiwania.',
          id: 'getIntlayer dari intlayer mengembalikan node seperti yang dideklarasikan: field markdown-nya adalah sumbernya, untuk meta description atau indeks pencarian.',
          vi: 'getIntlayer của intlayer trả về nút đúng như khai báo: trường markdown là mã nguồn, dùng cho meta description hoặc chỉ mục tìm kiếm.',
          uk: 'getIntlayer з intlayer повертає вузол в оголошеному вигляді: поле markdown містить джерело для meta description чи пошукового індексу.',
          'he-IL':
            'getIntlayer של intlayer מחזיר את הצומת כפי שהוגדר: השדה markdown שלו הוא המקור, ל-meta description או לאינדקס חיפוש.',
          de: 'getIntlayer aus intlayer gibt den Knoten wie deklariert zurück: sein Feld markdown ist die Quelle, für eine Meta-Description oder einen Suchindex.',
        }),
      },
      renderer: {
        label: t({
          en: 'Renderer',
          fr: 'Renderer',
          es: 'Renderer',
          ru: 'Renderer',
          ja: 'Renderer',
          ko: 'Renderer',
          zh: 'Renderer',
          ar: 'Renderer',
          it: 'Renderer',
          'en-GB': 'Renderer',
          pt: 'Renderer',
          hi: 'Renderer',
          tr: 'Renderer',
          pl: 'Renderer',
          id: 'Renderer',
          vi: 'Renderer',
          uk: 'Renderer',
          'he-IL': 'Renderer',
          de: 'Renderer',
        }),
        description: t({
          en: 'compileMarkdown() renders any Markdown string, such as a CMS field or a comment.',
          fr: 'compileMarkdown() rend n’importe quelle chaîne Markdown, comme un champ de CMS ou un commentaire.',
          es: 'compileMarkdown() renderiza cualquier cadena Markdown, como un campo de CMS o un comentario.',
          ru: 'compileMarkdown() отрисовывает любую строку Markdown, например поле CMS или комментарий.',
          ja: 'compileMarkdown() は、CMS のフィールドやコメントなど、任意の Markdown 文字列をレンダリングします。',
          ko: 'compileMarkdown()은 CMS 필드나 댓글 같은 어떤 Markdown 문자열이든 렌더링합니다.',
          zh: 'compileMarkdown() 可渲染任意 Markdown 字符串，比如 CMS 字段或评论。',
          ar: 'يُصيِّر \u2066compileMarkdown()\u2069 أي نص Markdown، مثل حقل في CMS أو تعليق.',
          it: 'compileMarkdown() rende qualsiasi stringa Markdown, come un campo del CMS o un commento.',
          'en-GB':
            'compileMarkdown() renders any Markdown string, such as a CMS field or a comment.',
          pt: 'compileMarkdown() renderiza qualquer string Markdown, como um campo de CMS ou um comentário.',
          hi: 'compileMarkdown() किसी भी Markdown स्ट्रिंग को रेंडर करता है, जैसे CMS फ़ील्ड या कमेंट।',
          tr: 'compileMarkdown(), CMS alanı ya da yorum gibi herhangi bir Markdown metnini render eder.',
          pl: 'compileMarkdown() renderuje dowolny string Markdown, na przykład pole z CMS-a albo komentarz.',
          id: 'compileMarkdown() merender string Markdown apa pun, seperti field CMS atau komentar.',
          vi: 'compileMarkdown() render bất kỳ chuỗi Markdown nào, như một trường CMS hay một bình luận.',
          uk: 'compileMarkdown() рендерить будь-який рядок Markdown, наприклад поле CMS або коментар.',
          'he-IL':
            '\u2066compileMarkdown()\u2069 מרנדר כל מחרוזת Markdown, כמו שדה ב-CMS או תגובה.',
          de: 'compileMarkdown() rendert jeden Markdown-String, etwa ein CMS-Feld oder einen Kommentar.',
        }),
      },
      metadata: {
        label: t({
          en: 'Front matter',
          fr: 'Front matter',
          es: 'Front matter',
          ru: 'Front matter',
          ja: 'フロントマター',
          ko: '프런트 매터',
          zh: 'Front matter',
          ar: 'Front matter',
          it: 'Front matter',
          'en-GB': 'Front matter',
          pt: 'Front matter',
          hi: 'Front matter',
          tr: 'Front matter',
          pl: 'Front matter',
          id: 'Front matter',
          vi: 'Front matter',
          uk: 'Front matter',
          'he-IL': 'Front matter',
          de: 'Front Matter',
        }),
        description: t({
          en: '.metadata returns the front matter, translated with the node.',
          fr: '.metadata renvoie le front matter, traduit avec le nœud.',
          es: '.metadata devuelve el front matter, traducido con el nodo.',
          ru: '.metadata возвращает front matter, переведённый вместе с узлом.',
          ja: '.metadata はノードと一緒に翻訳されたフロントマターを返します。',
          ko: '.metadata는 노드와 함께 번역된 프런트 매터를 반환합니다.',
          zh: '.metadata 返回随节点一起翻译的 front matter。',
          ar: 'تُعيد \u2066.metadata\u2069 الـ front matter مترجمًا مع العقدة.',
          it: '.metadata restituisce il front matter, tradotto con il nodo.',
          'en-GB':
            '.metadata returns the front matter, translated with the node.',
          pt: '.metadata retorna o front matter, traduzido com o nó.',
          hi: '.metadata नोड के साथ अनुवादित front matter लौटाता है।',
          tr: '.metadata düğümle birlikte çevrilen front matter’ı döndürür.',
          pl: '.metadata zwraca front matter, przetłumaczony razem z węzłem.',
          id: '.metadata mengembalikan front matter, diterjemahkan bersama node.',
          vi: '.metadata trả về front matter, được dịch cùng nút.',
          uk: '.metadata повертає front matter, перекладений разом із вузлом.',
          'he-IL':
            '\u2066.metadata\u2069 מחזיר את ה-front matter, מתורגם יחד עם הצומת.',
          de: '.metadata gibt das Front Matter zurück, mit dem Knoten übersetzt.',
        }),
      },
    },

    modeLabel: t({
      en: 'Rendering mode',
      fr: 'Mode de rendu',
      es: 'Modo de renderizado',
      ru: 'Режим отрисовки',
      ja: 'レンダリングモード',
      ko: '렌더링 모드',
      zh: '渲染模式',
      ar: 'وضع التصيير',
      it: 'Modalità di rendering',
      'en-GB': 'Rendering mode',
      pt: 'Modo de renderização',
      hi: 'रेंडरिंग मोड',
      tr: 'Render modu',
      pl: 'Tryb renderowania',
      id: 'Mode render',
      vi: 'Chế độ render',
      uk: 'Режим рендеру',
      'he-IL': 'מצב רינדור',
      de: 'Rendering-Modus',
    }),

    rendererSample: t({
      en: '### Try it\n\nType some **Markdown** here: a `list`, a [link](https://intlayer.org)…\n\n1. First\n2. Second',
      fr: '### Essayez\n\nTapez du **Markdown** ici : une `liste`, un [lien](https://intlayer.org)…\n\n1. Premier\n2. Second',
      es: '### Pruébalo\n\nEscribe **Markdown** aquí: una `lista`, un [enlace](https://intlayer.org)…\n\n1. Primero\n2. Segundo',
      ru: '### Попробуйте\n\nНапишите здесь немного **Markdown**: `список`, [ссылку](https://intlayer.org)…\n\n1. Первое\n2. Второе',
      ja: '### 試してみる\n\nここに **Markdown** を入力してください：`リスト`、[リンク](https://intlayer.org)…\n\n1. 1 つ目\n2. 2 つ目',
      ko: '### 직접 해 보기\n\n여기에 **Markdown**을 입력하세요: `목록`, [링크](https://intlayer.org)…\n\n1. 첫째\n2. 둘째',
      zh: '### 试一试\n\n在这里输入一些 **Markdown**：一个 `列表`、一个[链接](https://intlayer.org)…\n\n1. 第一项\n2. 第二项',
      ar: '### جرّبه\n\nاكتب بعض **Markdown** هنا: `قائمة`، [رابط](https://intlayer.org)…\n\n1. الأول\n2. الثاني',
      it: '### Prova tu\n\nScrivi qui del **Markdown**: una `lista`, un [link](https://intlayer.org)…\n\n1. Primo\n2. Secondo',
      'en-GB':
        '### Try it\n\nType some **Markdown** here: a `list`, a [link](https://intlayer.org)…\n\n1. First\n2. Second',
      pt: '### Experimente\n\nDigite um pouco de **Markdown** aqui: uma `lista`, um [link](https://intlayer.org)…\n\n1. Primeiro\n2. Segundo',
      hi: '### आज़माएँ\n\nयहाँ कुछ **Markdown** लिखें: एक `सूची`, एक [लिंक](https://intlayer.org)…\n\n1. पहला\n2. दूसरा',
      tr: '### Deneyin\n\nBuraya biraz **Markdown** yazın: bir `liste`, bir [bağlantı](https://intlayer.org)…\n\n1. Birinci\n2. İkinci',
      pl: '### Wypróbuj\n\nWpisz tu trochę **Markdown**: `listę`, [link](https://intlayer.org)…\n\n1. Pierwszy\n2. Drugi',
      id: '### Coba sendiri\n\nKetik sedikit **Markdown** di sini: sebuah `daftar`, sebuah [tautan](https://intlayer.org)…\n\n1. Pertama\n2. Kedua',
      vi: '### Thử ngay\n\nGõ một ít **Markdown** ở đây: một `danh sách`, một [liên kết](https://intlayer.org)…\n\n1. Thứ nhất\n2. Thứ hai',
      uk: '### Спробуйте\n\nНапишіть тут трохи **Markdown**: `список`, [посилання](https://intlayer.org)…\n\n1. Перше\n2. Друге',
      'he-IL':
        '### נסו בעצמכם\n\nהקלידו כאן קצת **Markdown**: `רשימה`, [קישור](https://intlayer.org)…\n\n1. ראשון\n2. שני',
      de: '### Probier es aus\n\nTippe hier etwas **Markdown**: eine `Liste`, einen [Link](https://intlayer.org)…\n\n1. Erstens\n2. Zweitens',
    }),
  },
} satisfies Dictionary;

export default markdownCardContent;
