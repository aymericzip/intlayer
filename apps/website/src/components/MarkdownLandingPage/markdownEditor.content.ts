import { t } from 'intlayer';
import type { Dictionary } from 'intlayer';

const markdownEditorContent = {
  key: 'markdown-landing-editor',
  title: 'Markdown landing page, live sheet',
  description:
    'Markdown page the visitor edits beside its rendering, and the blocks the visitor can insert.',
  content: {
    title: t({
      en: 'Type here, read there',
      fr: 'Écrivez ici, lisez là',
      ru: 'Пишите здесь, читайте там',
      ja: 'ここに書くと、あちらに表示',
      ko: '여기에 쓰고, 저기서 읽으세요',
      zh: '这里输入，那里阅读',
      es: 'Escribe aquí, lee allí',
      de: 'Hier tippen, dort lesen',
      ar: 'اكتب هنا، واقرأ هناك',
      it: 'Scrivi qui, leggi lì',
      pt: 'Escreva aqui, leia ali',
      hi: 'यहाँ लिखें, वहाँ पढ़ें',
      tr: 'Burada yazın, orada okuyun',
      pl: 'Pisz tutaj, czytaj tam',
      id: 'Ketik di sini, baca di sana',
      vi: 'Gõ ở đây, đọc ở kia',
      uk: 'Пишіть тут, читайте там',
      'he-IL': 'כתבו כאן, קראו שם',
      'en-GB': 'Type here, read there',
    }),
    description: t({
      en: 'This sheet uses the Intlayer renderer. Change the text, or insert a block.',
      fr: 'Cette feuille utilise le moteur de rendu d’Intlayer. Modifiez le texte, ou insérez un bloc.',
      ru: 'Этот лист использует рендерер Intlayer. Измените текст или вставьте блок.',
      ja: 'このシートは Intlayer のレンダラーを使っています。テキストを変えるか、ブロックを挿入してみてください。',
      ko: '이 시트는 Intlayer 렌더러를 사용합니다. 텍스트를 바꾸거나 블록을 삽입해 보세요.',
      zh: '这个页面使用 Intlayer 渲染器。修改文本，或插入一个区块。',
      es: 'Esta hoja usa el renderizador de Intlayer. Cambia el texto o inserta un bloque.',
      de: 'Dieses Blatt verwendet den Renderer von Intlayer. Ändern Sie den Text oder fügen Sie einen Block ein.',
      ar: 'تستخدم هذه الورقة محرك العرض من Intlayer. غيّر النص، أو أدرج كتلة.',
      it: 'Questo foglio usa il renderer di Intlayer. Cambia il testo o inserisci un blocco.',
      pt: 'Esta folha usa o renderizador do Intlayer. Mude o texto ou insira um bloco.',
      hi: 'यह शीट Intlayer का रेंडरर इस्तेमाल करती है। टेक्स्ट बदलें, या कोई ब्लॉक डालें।',
      tr: 'Bu sayfa Intlayer renderer’ını kullanır. Metni değiştirin veya bir blok ekleyin.',
      pl: 'Ta kartka używa renderera Intlayer. Zmień tekst lub wstaw blok.',
      id: 'Lembar ini memakai renderer Intlayer. Ubah teksnya, atau sisipkan blok.',
      vi: 'Trang này dùng trình render của Intlayer. Hãy sửa văn bản hoặc chèn một khối.',
      uk: 'Цей аркуш використовує рендерер Intlayer. Змініть текст або вставте блок.',
      'he-IL':
        'הגיליון הזה משתמש במנוע הרינדור של Intlayer. שנו את הטקסט, או הוסיפו בלוק.',
      'en-GB':
        'This sheet uses the Intlayer renderer. Change the text, or insert a block.',
    }),
    insert: t({
      en: 'Insert',
      fr: 'Insérer',
      ru: 'Вставить',
      ja: '挿入',
      ko: '삽입',
      zh: '插入',
      es: 'Insertar',
      de: 'Einfügen',
      ar: 'إدراج',
      it: 'Inserisci',
      pt: 'Inserir',
      hi: 'डालें',
      tr: 'Ekle',
      pl: 'Wstaw',
      id: 'Sisipkan',
      vi: 'Chèn',
      uk: 'Вставити',
      'he-IL': 'הוספה',
      'en-GB': 'Insert',
    }),
    reset: t({
      en: 'Start over',
      fr: 'Recommencer',
      ru: 'Начать заново',
      ja: '最初に戻す',
      ko: '처음으로 되돌리기',
      zh: '重新开始',
      es: 'Empezar de nuevo',
      de: 'Neu beginnen',
      ar: 'البدء من جديد',
      it: 'Ricomincia',
      pt: 'Recomeçar',
      hi: 'फिर से शुरू करें',
      tr: 'Baştan başla',
      pl: 'Zacznij od nowa',
      id: 'Mulai dari awal',
      vi: 'Làm lại từ đầu',
      uk: 'Почати заново',
      'he-IL': 'להתחיל מחדש',
      'en-GB': 'Start over',
    }),
    richText: t({
      en: 'Rich text',
      fr: 'Texte riche',
      ru: 'Форматированный',
      ja: 'リッチテキスト',
      ko: '서식 있는 텍스트',
      zh: '富文本',
      es: 'Texto enriquecido',
      de: 'Formatiert',
      ar: 'نص منسّق',
      it: 'Testo formattato',
      pt: 'Texto formatado',
      hi: 'रिच टेक्स्ट',
      tr: 'Zengin metin',
      pl: 'Sformatowany',
      id: 'Teks kaya',
      vi: 'Văn bản định dạng',
      uk: 'Форматований',
      'he-IL': 'טקסט מעוצב',
      'en-GB': 'Rich text',
    }),
    plainText: t({
      en: 'Plain text',
      fr: 'Texte brut',
      ru: 'Простой текст',
      ja: 'プレーンテキスト',
      ko: '일반 텍스트',
      zh: '纯文本',
      es: 'Texto sin formato',
      de: 'Nur Text',
      ar: 'نص عادي',
      it: 'Testo semplice',
      pt: 'Texto simples',
      hi: 'सादा टेक्स्ट',
      tr: 'Düz metin',
      pl: 'Zwykły tekst',
      id: 'Teks biasa',
      vi: 'Văn bản thuần',
      uk: 'Звичайний текст',
      'he-IL': 'טקסט רגיל',
      'en-GB': 'Plain text',
    }),
    result: t({
      en: 'Result',
      fr: 'Résultat',
      ru: 'Результат',
      ja: '結果',
      ko: '결과',
      zh: '结果',
      es: 'Resultado',
      de: 'Ergebnis',
      ar: 'النتيجة',
      it: 'Risultato',
      pt: 'Resultado',
      hi: 'नतीजा',
      tr: 'Sonuç',
      pl: 'Wynik',
      id: 'Hasil',
      vi: 'Kết quả',
      uk: 'Результат',
      'he-IL': 'תוצאה',
      'en-GB': 'Result',
    }),
    viewLabel: t({
      en: 'Visible side',
      fr: 'Côté affiché',
      ru: 'Видимая сторона',
      ja: '表示する側',
      ko: '표시할 쪽',
      zh: '显示哪一侧',
      es: 'Lado visible',
      de: 'Sichtbare Seite',
      ar: 'الجانب المعروض',
      it: 'Lato visibile',
      pt: 'Lado visível',
      hi: 'दिख रहा हिस्सा',
      tr: 'Görünen taraf',
      pl: 'Widoczna strona',
      id: 'Sisi yang tampil',
      vi: 'Phần hiển thị',
      uk: 'Видимий бік',
      'he-IL': 'הצד המוצג',
      'en-GB': 'Visible side',
    }),
    sourceLabel: t({
      en: 'Markdown source, editable',
      fr: 'Source Markdown, modifiable',
      ru: 'Исходник Markdown, можно редактировать',
      ja: '編集できる Markdown ソース',
      ko: '편집 가능한 Markdown 원본',
      zh: '可编辑的 Markdown 源码',
      es: 'Código Markdown, editable',
      de: 'Markdown-Quelltext, bearbeitbar',
      ar: 'مصدر Markdown، قابل للتعديل',
      it: 'Sorgente Markdown, modificabile',
      pt: 'Código Markdown, editável',
      hi: 'Markdown सोर्स, बदला जा सकता है',
      tr: 'Markdown kaynağı, düzenlenebilir',
      pl: 'Źródło Markdown, edytowalne',
      id: 'Sumber Markdown, bisa diedit',
      vi: 'Mã nguồn Markdown, chỉnh sửa được',
      uk: 'Вихідний текст Markdown, можна редагувати',
      'he-IL': 'מקור ה־Markdown, ניתן לעריכה',
      'en-GB': 'Markdown source, editable',
    }),
    divider: t({
      en: 'Width of the source',
      fr: 'Largeur de la source',
      ru: 'Ширина исходника',
      ja: 'ソースの幅',
      ko: '원본 너비',
      zh: '源码宽度',
      es: 'Ancho del código',
      de: 'Breite des Quelltexts',
      ar: 'عرض المصدر',
      it: 'Larghezza del sorgente',
      pt: 'Largura do código',
      hi: 'सोर्स की चौड़ाई',
      tr: 'Kaynağın genişliği',
      pl: 'Szerokość źródła',
      id: 'Lebar sumber',
      vi: 'Độ rộng phần mã nguồn',
      uk: 'Ширина вихідного тексту',
      'he-IL': 'רוחב המקור',
      'en-GB': 'Width of the source',
    }),
    empty: t({
      en: 'The page is empty. Type something.',
      fr: 'La page est vide. Écrivez quelque chose.',
      ru: 'Страница пуста. Напишите что-нибудь.',
      ja: 'ページは空です。何か入力してください。',
      ko: '페이지가 비어 있습니다. 무엇이든 입력하세요.',
      zh: '页面是空的，输入点内容吧。',
      es: 'La página está vacía. Escribe algo.',
      de: 'Die Seite ist leer. Schreiben Sie etwas.',
      ar: 'الصفحة فارغة. اكتب شيئًا.',
      it: 'La pagina è vuota. Scrivi qualcosa.',
      pt: 'A página está vazia. Digite algo.',
      hi: 'पेज खाली है। कुछ लिखें।',
      tr: 'Sayfa boş. Bir şeyler yazın.',
      pl: 'Strona jest pusta. Napisz coś.',
      id: 'Halaman ini kosong. Ketik sesuatu.',
      vi: 'Trang đang trống. Hãy gõ gì đó.',
      uk: 'Сторінка порожня. Напишіть щось.',
      'he-IL': 'הדף ריק. כתבו משהו.',
      'en-GB': 'The page is empty. Type something.',
    }),
    start: t({
      en: 'Start',
      fr: 'Démarrer',
      ru: 'Старт',
      ja: '開始',
      ko: '시작',
      zh: '开始',
      es: 'Iniciar',
      de: 'Start',
      ar: 'بدء',
      it: 'Avvia',
      pt: 'Iniciar',
      hi: 'शुरू करें',
      tr: 'Başlat',
      pl: 'Start',
      id: 'Mulai',
      vi: 'Bắt đầu',
      uk: 'Старт',
      'he-IL': 'התחלה',
      'en-GB': 'Start',
    }),
    pause: t({
      en: 'Pause',
      fr: 'Pause',
      ru: 'Пауза',
      ja: '一時停止',
      ko: '일시 정지',
      zh: '暂停',
      es: 'Pausa',
      de: 'Pause',
      ar: 'إيقاف مؤقت',
      it: 'Pausa',
      pt: 'Pausar',
      hi: 'रोकें',
      tr: 'Duraklat',
      pl: 'Pauza',
      id: 'Jeda',
      vi: 'Tạm dừng',
      uk: 'Пауза',
      'he-IL': 'השהיה',
      'en-GB': 'Pause',
    }),
    restart: t({
      en: 'Restart',
      fr: 'Relancer',
      ru: 'Заново',
      ja: 'やり直す',
      ko: '다시 시작',
      zh: '重新开始',
      es: 'Reiniciar',
      de: 'Neu starten',
      ar: 'إعادة التشغيل',
      it: 'Riavvia',
      pt: 'Reiniciar',
      hi: 'फिर चलाएँ',
      tr: 'Yeniden başlat',
      pl: 'Od nowa',
      id: 'Mulai ulang',
      vi: 'Chạy lại',
      uk: 'Заново',
      'he-IL': 'הפעלה מחדש',
      'en-GB': 'Restart',
    }),
    timer: t({
      en: 'Brewing time',
      fr: 'Temps d’infusion',
      ru: 'Время заваривания',
      ja: '抽出時間',
      ko: '추출 시간',
      zh: '冲煮时间',
      es: 'Tiempo de preparación',
      de: 'Brühzeit',
      ar: 'مدة التحضير',
      it: 'Tempo di infusione',
      pt: 'Tempo de preparo',
      hi: 'बनने का समय',
      tr: 'Demleme süresi',
      pl: 'Czas parzenia',
      id: 'Waktu seduh',
      vi: 'Thời gian pha',
      uk: 'Час заварювання',
      'he-IL': 'זמן חליטה',
      'en-GB': 'Brewing time',
    }),
    blocks: {
      table: {
        label: t({
          en: 'Table',
          fr: 'Tableau',
          ru: 'Таблица',
          ja: '表',
          ko: '표',
          zh: '表格',
          es: 'Tabla',
          de: 'Tabelle',
          ar: 'جدول',
          it: 'Tabella',
          pt: 'Tabela',
          hi: 'टेबल',
          tr: 'Tablo',
          pl: 'Tabela',
          id: 'Tabel',
          vi: 'Bảng',
          uk: 'Таблиця',
          'he-IL': 'טבלה',
          'en-GB': 'Table',
        }),
        markdown: t({
          en: `| Cups | Coffee | Water |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          fr: `| Tasses | Café | Eau |
| ------ | ---: | ---: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          ru: `| Чашки | Кофе | Вода |
| ---- | -----: | -----: |
| 1 | 15 г | 250 г |
| 2 | 30 г | 500 г |`,
          ja: `| 杯数 | コーヒー | 水 |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          ko: `| 잔 | 커피 | 물 |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          zh: `| 杯数 | 咖啡 | 水 |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          es: `| Tazas | Café | Agua |
| ----- | ---: | ----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          de: `| Tassen | Kaffee | Wasser |
| ------ | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          ar: `| أكواب | قهوة | ماء |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          it: `| Tazze | Caffè | Acqua |
| ----- | ----: | ----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          pt: `| Xícaras | Café | Água |
| ------- | ---: | ----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          hi: `| कप | कॉफ़ी | पानी |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          tr: `| Fincan | Kahve | Su |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          pl: `| Filiżanki | Kawa | Woda |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          id: `| Cangkir | Kopi | Air |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          vi: `| Số tách | Cà phê | Nước |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          uk: `| Чашки | Кава | Вода |
| ---- | -----: | -----: |
| 1 | 15 г | 250 г |
| 2 | 30 г | 500 г |`,
          'he-IL': `| כוסות | קפה | מים |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
          'en-GB': `| Cups | Coffee | Water |
| ---- | -----: | -----: |
| 1 | 15 g | 250 g |
| 2 | 30 g | 500 g |`,
        }),
      },
      code: {
        label: t({
          en: 'Code',
          fr: 'Code',
          ru: 'Код',
          ja: 'コード',
          ko: '코드',
          zh: '代码',
          es: 'Código',
          de: 'Code',
          ar: 'كود',
          it: 'Codice',
          pt: 'Código',
          hi: 'कोड',
          tr: 'Kod',
          pl: 'Kod',
          id: 'Kode',
          vi: 'Code',
          uk: 'Код',
          'he-IL': 'קוד',
          'en-GB': 'Code',
        }),
        markdown: t({
          en: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          fr: `\`\`\`js
const eau = (tasses) => tasses * 250;
\`\`\``,
          ru: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          ja: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          ko: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          zh: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          es: `\`\`\`js
const agua = (tazas) => tazas * 250;
\`\`\``,
          de: `\`\`\`js
const wasser = (tassen) => tassen * 250;
\`\`\``,
          ar: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          it: `\`\`\`js
const acqua = (tazze) => tazze * 250;
\`\`\``,
          pt: `\`\`\`js
const agua = (xicaras) => xicaras * 250;
\`\`\``,
          hi: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          tr: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          pl: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          id: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          vi: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          uk: `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          'he-IL': `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
          'en-GB': `\`\`\`js
const water = (cups) => cups * 250;
\`\`\``,
        }),
      },
      image: {
        label: t({
          en: 'Image',
          fr: 'Image',
          ru: 'Изображение',
          ja: '画像',
          ko: '이미지',
          zh: '图片',
          es: 'Imagen',
          de: 'Bild',
          ar: 'صورة',
          it: 'Immagine',
          pt: 'Imagem',
          hi: 'इमेज',
          tr: 'Görsel',
          pl: 'Obraz',
          id: 'Gambar',
          vi: 'Hình ảnh',
          uk: 'Зображення',
          'he-IL': 'תמונה',
          'en-GB': 'Image',
        }),
        markdown: t({
          en: '![A dripper on a carafe](/dripper.svg)',
          fr: '![Un filtre posé sur une carafe](/dripper.svg)',
          ru: '![Воронка на графине](/dripper.svg)',
          ja: '![カラフェに載せたドリッパー](/dripper.svg)',
          ko: '![카라페 위에 올린 드리퍼](/dripper.svg)',
          zh: '![放在分享壶上的滤杯](/dripper.svg)',
          es: '![Un filtro sobre una jarra](/dripper.svg)',
          de: '![Ein Handfilter auf einer Karaffe](/dripper.svg)',
          ar: '![قمع ترشيح فوق إبريق](/dripper.svg)',
          it: '![Un dripper su una caraffa](/dripper.svg)',
          pt: '![Um coador sobre uma jarra](/dripper.svg)',
          hi: '![कैराफ़ पर रखा ड्रिपर](/dripper.svg)',
          tr: '![Sürahi üzerinde bir dripper](/dripper.svg)',
          pl: '![Dripper na karafce](/dripper.svg)',
          id: '![Dripper di atas karaf](/dripper.svg)',
          vi: '![Phễu lọc đặt trên bình cà phê](/dripper.svg)',
          uk: '![Лійка на графині](/dripper.svg)',
          'he-IL': '![מטפטף קפה על קנקן](/dripper.svg)',
          'en-GB': '![A dripper on a carafe](/dripper.svg)',
        }),
      },
      component: {
        label: t({
          en: 'Component',
          fr: 'Composant',
          ru: 'Компонент',
          ja: 'コンポーネント',
          ko: '컴포넌트',
          zh: '组件',
          es: 'Componente',
          de: 'Komponente',
          ar: 'مكوّن',
          it: 'Componente',
          pt: 'Componente',
          hi: 'कंपोनेंट',
          tr: 'Bileşen',
          pl: 'Komponent',
          id: 'Komponen',
          vi: 'Component',
          uk: 'Компонент',
          'he-IL': 'קומפוננטה',
          'en-GB': 'Component',
        }),
        markdown: t({
          en: '<Tip>Warm the cup first.</Tip>',
          fr: '<Tip>Chauffez d’abord la tasse.</Tip>',
          ru: '<Tip>Сначала прогрейте чашку.</Tip>',
          ja: '<Tip>先にカップを温めましょう。</Tip>',
          ko: '<Tip>먼저 컵을 데우세요.</Tip>',
          zh: '<Tip>先温一下杯子。</Tip>',
          es: '<Tip>Calienta primero la taza.</Tip>',
          de: '<Tip>Wärmen Sie zuerst die Tasse vor.</Tip>',
          ar: '\u2068<Tip>\u2069سخّن الكوب أولًا.</Tip>',
          it: '<Tip>Scalda prima la tazza.</Tip>',
          pt: '<Tip>Aqueça a xícara antes.</Tip>',
          hi: '<Tip>पहले कप गर्म करें।</Tip>',
          tr: '<Tip>Önce fincanı ısıtın.</Tip>',
          pl: '<Tip>Najpierw ogrzej filiżankę.</Tip>',
          id: '<Tip>Hangatkan cangkirnya dulu.</Tip>',
          vi: '<Tip>Làm ấm tách trước.</Tip>',
          uk: '<Tip>Спершу прогрійте чашку.</Tip>',
          'he-IL': '\u2068<Tip>\u2069חממו קודם את הכוס.</Tip>',
          'en-GB': '<Tip>Warm the cup first.</Tip>',
        }),
      },
    },
    page: t({
      en: `# Pour-over coffee

Good coffee needs **fresh beans**, clean water and three minutes.

<BrewTimer minutes="3" />

1. Rinse the filter with hot water.
2. Add the coffee and level it.
3. Pour slowly, in circles.

> Grind just before you brew.`,
      fr: `# Le café filtre

Un bon café demande des **grains frais**, une eau propre et trois minutes.

<BrewTimer minutes="3" />

1. Rincez le filtre à l’eau chaude.
2. Ajoutez le café et égalisez-le.
3. Versez lentement, en cercles.

> Moulez le café juste avant de le préparer.`,
      ru: `# Кофе в воронке

Для хорошего кофе нужны **свежие зёрна**, чистая вода и три минуты.

<BrewTimer minutes="3" />

1. Промойте фильтр горячей водой.
2. Насыпьте кофе и разровняйте.
3. Лейте медленно, по кругу.

> Мелите прямо перед завариванием.`,
      ja: `# ハンドドリップコーヒー

おいしいコーヒーに必要なのは、**新鮮な豆**ときれいな水、そして3分間です。

<BrewTimer minutes="3" />

1. フィルターをお湯ですすぎます。
2. コーヒーの粉を入れて平らにならします。
3. 円を描くようにゆっくり注ぎます。

> 豆は淹れる直前に挽きましょう。`,
      ko: `# 핸드드립 커피

맛있는 커피에는 **신선한 원두**와 깨끗한 물, 그리고 3분이 필요합니다.

<BrewTimer minutes="3" />

1. 뜨거운 물로 필터를 헹굽니다.
2. 커피를 담고 평평하게 고릅니다.
3. 원을 그리며 천천히 붓습니다.

> 원두는 내리기 직전에 가세요.`,
      zh: `# 手冲咖啡

好咖啡需要 **新鲜的咖啡豆**、干净的水和三分钟。

<BrewTimer minutes="3" />

1. 用热水冲洗滤纸。
2. 倒入咖啡粉并铺平。
3. 画圈缓慢注水。

> 冲煮前再研磨。`,
      es: `# Café de filtro

Un buen café necesita **granos frescos**, agua limpia y tres minutos.

<BrewTimer minutes="3" />

1. Enjuaga el filtro con agua caliente.
2. Añade el café y nivélalo.
3. Vierte despacio, en círculos.

> Muele el café justo antes de prepararlo.`,
      de: `# Filterkaffee von Hand

Guter Kaffee braucht **frische Bohnen**, sauberes Wasser und drei Minuten.

<BrewTimer minutes="3" />

1. Den Filter mit heißem Wasser spülen.
2. Den Kaffee einfüllen und glatt streichen.
3. Langsam in Kreisen aufgießen.

> Mahlen Sie den Kaffee erst kurz vor dem Brühen.`,
      ar: `# القهوة المقطّرة

تحتاج القهوة الجيدة إلى **حبوب طازجة** وماء نقي وثلاث دقائق.

<BrewTimer minutes="3" />

1. اشطف الفلتر بماء ساخن.
2. أضف القهوة وسوِّ سطحها.
3. اسكب الماء ببطء، في دوائر.

> اطحن القهوة قبل التحضير مباشرةً.`,
      it: `# Caffè filtro

Un buon caffè richiede **chicchi freschi**, acqua pulita e tre minuti.

<BrewTimer minutes="3" />

1. Sciacqua il filtro con acqua calda.
2. Aggiungi il caffè e livellalo.
3. Versa lentamente, in cerchio.

> Macina il caffè appena prima di prepararlo.`,
      pt: `# Café coado

Um bom café precisa de **grãos frescos**, água limpa e três minutos.

<BrewTimer minutes="3" />

1. Enxágue o filtro com água quente.
2. Coloque o café e nivele.
3. Despeje devagar, em círculos.

> Moa o café logo antes de preparar.`,
      hi: `# पोर-ओवर कॉफ़ी

अच्छी कॉफ़ी के लिए **ताज़े बीन्स**, साफ़ पानी और तीन मिनट चाहिए।

<BrewTimer minutes="3" />

1. फ़िल्टर को गर्म पानी से धोएँ।
2. कॉफ़ी डालें और उसे बराबर करें।
3. धीरे-धीरे, गोल घुमाते हुए पानी डालें।

> बनाने से ठीक पहले बीन्स पीसें।`,
      tr: `# Pour-over kahve

İyi kahve için **taze çekirdek**, temiz su ve üç dakika gerekir.

<BrewTimer minutes="3" />

1. Filtreyi sıcak suyla durulayın.
2. Kahveyi ekleyip düzleyin.
3. Yavaşça, daireler çizerek dökün.

> Demlemeden hemen önce öğütün.`,
      pl: `# Kawa przelewowa

Dobra kawa potrzebuje **świeżych ziaren**, czystej wody i trzech minut.

<BrewTimer minutes="3" />

1. Przepłucz filtr gorącą wodą.
2. Wsyp kawę i wyrównaj ją.
3. Wlewaj powoli, kolistym ruchem.

> Miel tuż przed parzeniem.`,
      id: `# Kopi pour-over

Kopi yang enak butuh **biji segar**, air bersih, dan tiga menit.

<BrewTimer minutes="3" />

1. Bilas filter dengan air panas.
2. Masukkan kopi dan ratakan.
3. Tuang perlahan, dengan gerakan melingkar.

> Giling biji kopi tepat sebelum menyeduh.`,
      vi: `# Cà phê pour-over

Cà phê ngon cần **hạt tươi mới**, nước sạch và ba phút.

<BrewTimer minutes="3" />

1. Tráng giấy lọc bằng nước nóng.
2. Cho cà phê vào và san phẳng.
3. Rót chậm, theo vòng tròn.

> Xay cà phê ngay trước khi pha.`,
      uk: `# Кава в лійці

Для доброї кави потрібні **свіжі зерна**, чиста вода й три хвилини.

<BrewTimer minutes="3" />

1. Промийте фільтр гарячою водою.
2. Насипте каву й розрівняйте.
3. Лийте повільно, по колу.

> Меліть безпосередньо перед заварюванням.`,
      'he-IL': `# קפה פילטר

קפה טוב צריך **פולים טריים**, מים נקיים ושלוש דקות.

<BrewTimer minutes="3" />

1. שטפו את הפילטר במים חמים.
2. הוסיפו את הקפה ויישרו אותו.
3. מזגו לאט, בתנועה סיבובית.

> טחנו את הקפה ממש לפני ההכנה.`,
      'en-GB': `# Pour-over coffee

Good coffee needs **fresh beans**, clean water and three minutes.

<BrewTimer minutes="3" />

1. Rinse the filter with hot water.
2. Add the coffee and level it.
3. Pour slowly, in circles.

> Grind just before you brew.`,
    }),
  },
} satisfies Dictionary;

export default markdownEditorContent;
