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

Content declared in **Markdown** stays readable by translators, and renders as *semantic HTML*.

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

Le contenu déclaré en **Markdown** reste lisible par les traducteurs, et se rend en *HTML sémantique*.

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

El contenido declarado en **Markdown** sigue siendo legible para los traductores, y se renderiza como *HTML semántico*.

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

Контент, объявленный в **Markdown**, остаётся понятным для переводчиков и отрисовывается как *семантический HTML*.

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

**Markdown** で宣言したコンテンツは翻訳者にとって読みやすく、*セマンティックな HTML* としてレンダリングされます。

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

**Markdown**으로 선언한 콘텐츠는 번역가가 읽기 쉽고, *시맨틱 HTML*로 렌더링됩니다.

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

用 **Markdown** 声明的内容对译者来说易于阅读，并会渲染成*语义化 HTML*。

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

يبقى المحتوى المعرَّف بـ **Markdown** مقروءًا للمترجمين، ويُصيَّر *كـ HTML دلالي*.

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

Il contenuto dichiarato in **Markdown** resta leggibile per i traduttori e diventa *HTML semantico*.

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

Content declared in **Markdown** stays readable by translators, and renders as *semantic HTML*.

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

O conteúdo declarado em **Markdown** continua legível para os tradutores e vira *HTML semântico*.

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

**Markdown** में घोषित कंटेंट अनुवादकों के लिए पढ़ने लायक रहता है, और *सिमैंटिक HTML* के रूप में रेंडर होता है।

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

**Markdown** ile tanımlanan içerik çevirmenler için okunabilir kalır ve *anlamsal HTML* olarak render edilir.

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

Treść zadeklarowana w **Markdown** pozostaje czytelna dla tłumaczy i renderuje się jako *semantyczny HTML*.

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

Konten yang dideklarasikan dalam **Markdown** tetap mudah dibaca penerjemah, dan dirender sebagai *HTML semantik*.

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

Nội dung khai báo bằng **Markdown** vẫn dễ đọc với người dịch, và được render thành *HTML ngữ nghĩa*.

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

Контент, оголошений у **Markdown**, лишається зрозумілим для перекладачів і рендериться як *семантичний HTML*.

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

תוכן שמוגדר ב-**Markdown** נשאר קריא למתרגמים, ומרונדר *כ-HTML סמנטי*.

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

In **Markdown** deklarierter Content bleibt für Übersetzer lesbar und wird als *semantisches HTML* gerendert.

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
          en: 'The built-in compiler renders the node with the components of the app root: provideIntlayerMarkdownComponents in app.config.ts registers only <Callout>.',
          fr: 'Le compilateur intégré rend le nœud avec les composants de la racine : provideIntlayerMarkdownComponents, dans app.config.ts, n’enregistre que <Callout>.',
          es: 'El compilador integrado renderiza el nodo con los componentes de la raíz: provideIntlayerMarkdownComponents, en app.config.ts, solo registra <Callout>.',
          ru: 'Встроенный компилятор отрисовывает узел с компонентами корня приложения: provideIntlayerMarkdownComponents в app.config.ts регистрирует только <Callout>.',
          ja: '組み込みのコンパイラーは、アプリのルートのコンポーネントでノードをレンダリングします。app.config.ts の provideIntlayerMarkdownComponents が登録するのは <Callout> だけです。',
          ko: '내장 컴파일러는 앱 루트의 컴포넌트로 노드를 렌더링합니다. app.config.ts의 provideIntlayerMarkdownComponents는 <Callout>만 등록합니다.',
          zh: '内置编译器用应用根部的组件渲染该节点：app.config.ts 中的 provideIntlayerMarkdownComponents 只注册了 <Callout>。',
          ar: 'يُصيِّر المترجم المدمج العقدة بمكونات جذر التطبيق: لا يسجل provideIntlayerMarkdownComponents في app.config.ts إلا <Callout>.',
          it: 'Il compilatore integrato renderizza il nodo con i componenti della radice: provideIntlayerMarkdownComponents, in app.config.ts, registra solo <Callout>.',
          'en-GB':
            'The built-in compiler renders the node with the components of the app root: provideIntlayerMarkdownComponents in app.config.ts registers only <Callout>.',
          pt: 'O compilador embutido renderiza o nó com os componentes da raiz: provideIntlayerMarkdownComponents, em app.config.ts, registra só <Callout>.',
          hi: 'बिल्ट-इन कंपाइलर नोड को ऐप रूट के कंपोनेंट के साथ रेंडर करता है: app.config.ts में provideIntlayerMarkdownComponents सिर्फ़ <Callout> रजिस्टर करता है।',
          tr: 'Yerleşik derleyici düğümü uygulama kökünün bileşenleriyle render eder: app.config.ts içindeki provideIntlayerMarkdownComponents yalnızca <Callout> kaydeder.',
          pl: 'Wbudowany kompilator renderuje węzeł z komponentami korzenia aplikacji: provideIntlayerMarkdownComponents w app.config.ts rejestruje tylko <Callout>.',
          id: 'Compiler bawaan merender node dengan komponen root aplikasi: provideIntlayerMarkdownComponents di app.config.ts hanya mendaftarkan <Callout>.',
          vi: 'Trình biên dịch tích hợp render nút bằng các component ở gốc ứng dụng: provideIntlayerMarkdownComponents trong app.config.ts chỉ đăng ký <Callout>.',
          uk: 'Вбудований компілятор рендерить вузол із компонентами кореня застосунку: provideIntlayerMarkdownComponents в app.config.ts реєструє лише <Callout>.',
          'he-IL':
            'המהדר המובנה מרנדר את הצומת עם הרכיבים של שורש האפליקציה: provideIntlayerMarkdownComponents ב-app.config.ts רושם רק את <Callout>.',
          de: 'Der eingebaute Compiler rendert den Knoten mit den Komponenten der App-Wurzel: provideIntlayerMarkdownComponents in app.config.ts registriert nur <Callout>.',
        }),
      },
      provider: {
        label: t({
          en: 'Provider',
          fr: 'Provider',
          es: 'Provider',
          ru: 'Провайдер',
          ja: 'プロバイダー',
          ko: '프로바이더',
          zh: 'Provider',
          ar: 'Provider',
          it: 'Provider',
          'en-GB': 'Provider',
          pt: 'Provider',
          hi: 'Provider',
          tr: 'Provider',
          pl: 'Provider',
          id: 'Provider',
          vi: 'Provider',
          uk: 'Провайдер',
          'he-IL': 'Provider',
          de: 'Provider',
        }),
        description: t({
          en: 'provideIntlayerMarkdownComponents in a nested component restyles the headings and links of every node below it.',
          fr: 'provideIntlayerMarkdownComponents, dans un composant imbriqué, restyle les titres et les liens de tous les nœuds en dessous.',
          es: 'provideIntlayerMarkdownComponents, en un componente anidado, cambia el estilo de títulos y enlaces de todos los nodos debajo.',
          ru: 'provideIntlayerMarkdownComponents во вложенном компоненте меняет стиль заголовков и ссылок во всех узлах под ним.',
          ja: 'ネストしたコンポーネントの provideIntlayerMarkdownComponents が、その下のすべてのノードの見出しとリンクのスタイルを変えます。',
          ko: '중첩된 컴포넌트의 provideIntlayerMarkdownComponents가 그 아래 모든 노드의 제목과 링크 스타일을 바꿉니다.',
          zh: '嵌套组件中的 provideIntlayerMarkdownComponents 会重新设置其下所有节点的标题和链接样式。',
          ar: 'يعيد provideIntlayerMarkdownComponents في مكوّن متداخل تنسيق العناوين والروابط في كل العقد تحته.',
          it: 'provideIntlayerMarkdownComponents, in un componente annidato, cambia lo stile di titoli e link di tutti i nodi sottostanti.',
          'en-GB':
            'provideIntlayerMarkdownComponents in a nested component restyles the headings and links of every node below it.',
          pt: 'provideIntlayerMarkdownComponents, em um componente aninhado, muda o estilo dos títulos e links de todos os nós abaixo dele.',
          hi: 'नेस्टेड कंपोनेंट में provideIntlayerMarkdownComponents अपने नीचे के सभी नोड के हेडिंग और लिंक की स्टाइल बदल देता है।',
          tr: 'İç içe bir bileşendeki provideIntlayerMarkdownComponents, altındaki tüm düğümlerin başlıklarını ve bağlantılarını yeniden biçimlendirir.',
          pl: 'provideIntlayerMarkdownComponents w zagnieżdżonym komponencie zmienia styl nagłówków i linków wszystkich węzłów pod nim.',
          id: 'provideIntlayerMarkdownComponents di komponen bersarang mengubah gaya judul dan tautan semua node di bawahnya.',
          vi: 'provideIntlayerMarkdownComponents trong một component lồng nhau đổi kiểu tiêu đề và liên kết của mọi nút bên dưới.',
          uk: 'provideIntlayerMarkdownComponents у вкладеному компоненті змінює стиль заголовків і посилань в усіх вузлах під ним.',
          'he-IL':
            'provideIntlayerMarkdownComponents ברכיב מקונן מעצב מחדש את הכותרות והקישורים של כל הצמתים שמתחתיו.',
          de: 'provideIntlayerMarkdownComponents in einer verschachtelten Komponente gestaltet die Überschriften und Links aller Knoten darunter neu.',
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
          en: '.use() adds attributes to the tags of this node only.',
          fr: '.use() ajoute des attributs aux tags de ce nœud seulement.',
          es: '.use() añade atributos solo a las etiquetas de este nodo.',
          ru: '.use() добавляет атрибуты только тегам этого узла.',
          ja: '.use() はこのノードのタグだけに属性を追加します。',
          ko: '.use()는 이 노드의 태그에만 속성을 추가합니다.',
          zh: '.use() 只为此节点的标签添加属性。',
          ar: '\u2066.use()\u2069 يضيف سمات إلى وسوم هذه العقدة فقط.',
          it: '.use() aggiunge attributi solo ai tag di questo nodo.',
          'en-GB': '.use() adds attributes to the tags of this node only.',
          pt: '.use() adiciona atributos só às tags deste nó.',
          hi: '.use() सिर्फ़ इस नोड के टैग में एट्रिब्यूट जोड़ता है।',
          tr: '.use() yalnızca bu düğümün etiketlerine nitelik ekler.',
          pl: '.use() dodaje atrybuty tylko do tagów tego węzła.',
          id: '.use() menambahkan atribut hanya ke tag node ini.',
          vi: '.use() chỉ thêm thuộc tính vào các thẻ của node này.',
          uk: '.use() додає атрибути лише тегам цього вузла.',
          'he-IL': '\u2066.use()\u2069 מוסיף מאפיינים רק לתגיות של הצומת הזה.',
          de: '.use() fügt nur den Tags dieses Knotens Attribute hinzu.',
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
          en: '.value returns the Markdown source, for a meta description or a search index.',
          fr: '.value renvoie la source Markdown, pour une meta description ou un index de recherche.',
          es: '.value devuelve el código Markdown, para una meta description o un índice de búsqueda.',
          ru: '.value возвращает исходный Markdown: для meta description или поискового индекса.',
          ja: '.value は Markdown ソースを返します。meta description や検索インデックス向けです。',
          ko: '.value는 Markdown 소스를 반환합니다. meta description이나 검색 인덱스용입니다.',
          zh: '.value 返回 Markdown 源码，可用于 meta 描述或搜索索引。',
          ar: 'تُعيد \u2066.value\u2069 مصدر Markdown، لوصف meta أو فهرس بحث.',
          it: '.value restituisce il sorgente Markdown, per una meta description o un indice di ricerca.',
          'en-GB':
            '.value returns the Markdown source, for a meta description or a search index.',
          pt: '.value retorna o código Markdown, para uma meta description ou um índice de busca.',
          hi: '.value Markdown सोर्स लौटाता है, meta description या सर्च इंडेक्स के लिए।',
          tr: '.value Markdown kaynağını döndürür; bir meta açıklaması veya arama dizini için.',
          pl: '.value zwraca źródło Markdown, dla meta description lub indeksu wyszukiwania.',
          id: '.value mengembalikan sumber Markdown, untuk meta description atau indeks pencarian.',
          vi: '.value trả về mã Markdown, cho meta description hoặc chỉ mục tìm kiếm.',
          uk: '.value повертає вихідний Markdown: для meta description чи пошукового індексу.',
          'he-IL':
            '\u2066.value\u2069 מחזיר את קוד ה-Markdown, לתיאור meta או לאינדקס חיפוש.',
          de: '.value gibt den Markdown-Quelltext zurück, für eine Meta-Beschreibung oder einen Suchindex.',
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
          en: 'compileMarkdown turns any Markdown string into HTML, such as a CMS field or a comment. renderHTMLWithComponents then keeps only the allowed tags.',
          fr: 'compileMarkdown transforme n’importe quelle chaîne Markdown en HTML, comme un champ de CMS ou un commentaire. renderHTMLWithComponents ne garde ensuite que les balises autorisées.',
          es: 'compileMarkdown convierte cualquier cadena Markdown en HTML, como un campo de un CMS o un comentario. Después, renderHTMLWithComponents conserva solo las etiquetas permitidas.',
          ru: 'compileMarkdown превращает любую строку Markdown в HTML, например поле из CMS или комментарий. Затем renderHTMLWithComponents оставляет только разрешённые теги.',
          ja: 'compileMarkdown は、CMS のフィールドやコメントなど、あらゆる Markdown 文字列を HTML に変換します。その後 renderHTMLWithComponents が許可されたタグだけを残します。',
          ko: 'compileMarkdown은 CMS 필드나 댓글 같은 모든 Markdown 문자열을 HTML로 바꿉니다. 그다음 renderHTMLWithComponents가 허용된 태그만 남깁니다.',
          zh: 'compileMarkdown 可将任意 Markdown 字符串转成 HTML，比如 CMS 字段或评论。随后 renderHTMLWithComponents 只保留允许的标签。',
          ar: 'يحوّل compileMarkdown أي نص Markdown إلى HTML، مثل حقل من CMS أو تعليق. ثم يُبقي renderHTMLWithComponents الوسوم المسموح بها فقط.',
          it: 'compileMarkdown trasforma qualsiasi stringa Markdown in HTML, come un campo del CMS o un commento. Poi renderHTMLWithComponents tiene solo i tag consentiti.',
          'en-GB':
            'compileMarkdown turns any Markdown string into HTML, such as a CMS field or a comment. renderHTMLWithComponents then keeps only the allowed tags.',
          pt: 'compileMarkdown transforma qualquer string Markdown em HTML, como um campo de CMS ou um comentário. Depois, renderHTMLWithComponents mantém só as tags permitidas.',
          hi: 'compileMarkdown किसी भी Markdown स्ट्रिंग को HTML में बदलता है, जैसे CMS फ़ील्ड या कमेंट। फिर renderHTMLWithComponents सिर्फ़ अनुमत टैग रखता है।',
          tr: 'compileMarkdown, bir CMS alanı ya da yorum gibi herhangi bir Markdown dizesini HTML’e çevirir. Ardından renderHTMLWithComponents yalnızca izin verilen etiketleri tutar.',
          pl: 'compileMarkdown zamienia dowolny ciąg Markdown na HTML, np. pole z CMS-a albo komentarz. Potem renderHTMLWithComponents zostawia tylko dozwolone tagi.',
          id: 'compileMarkdown mengubah string Markdown apa pun menjadi HTML, seperti field CMS atau komentar. Lalu renderHTMLWithComponents hanya menyimpan tag yang diizinkan.',
          vi: 'compileMarkdown biến mọi chuỗi Markdown thành HTML, như một trường CMS hay một bình luận. Sau đó renderHTMLWithComponents chỉ giữ các thẻ được phép.',
          uk: 'compileMarkdown перетворює будь-який рядок Markdown на HTML, наприклад поле з CMS або коментар. Потім renderHTMLWithComponents залишає лише дозволені теги.',
          'he-IL':
            'compileMarkdown הופך כל מחרוזת Markdown ל-HTML, כמו שדה ב-CMS או תגובה. לאחר מכן renderHTMLWithComponents משאיר רק את התגיות המותרות.',
          de: 'compileMarkdown macht aus jedem Markdown-String HTML, etwa aus einem CMS-Feld oder einem Kommentar. Danach behält renderHTMLWithComponents nur die erlaubten Tags.',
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
