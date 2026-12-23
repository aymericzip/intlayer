import { type Dictionary, md, t } from 'intlayer';

/** Item `v2-0` of the `changelog` collection. */
const changelogV20Content = {
  key: 'changelog',
  item: 'v2-0',

  // Plain data kept apart from the content, read with `metadataOnly`
  metadata: {
    id: 'v2-0',
    version: '2.0',
    date: '2026-05-12',
    tags: ['ai', 'translation'],
  },

  content: {
    title: t({
      en: 'Version 2.0: AI translation',
      fr: 'Version 2.0 : la traduction par IA',
      es: 'Versión 2.0: traducción con IA',
      ru: 'Версия 2.0: перевод с помощью ИИ',
      ja: 'バージョン 2.0：AI 翻訳',
      ko: '버전 2.0: AI 번역',
      zh: '2.0 版：AI 翻译',
      ar: 'الإصدار 2.0: الترجمة بالذكاء الاصطناعي',
      it: 'Versione 2.0: traduzione con l’IA',
      'en-GB': 'Version 2.0: AI translation',
      pt: 'Versão 2.0: tradução com IA',
      hi: 'संस्करण 2.0: AI अनुवाद',
      tr: 'Sürüm 2.0: yapay zekâ ile çeviri',
      pl: 'Wersja 2.0: tłumaczenie przez AI',
      id: 'Versi 2.0: terjemahan AI',
      vi: 'Phiên bản 2.0: dịch bằng AI',
      uk: 'Версія 2.0: переклад за допомогою ШІ',
      'he-IL': 'גרסה 2.0: תרגום בבינה מלאכותית',
      de: 'Version 2.0: KI-Übersetzung',
    }),
    summary: t({
      en: 'Missing translations are filled by the AI provider of your choice.',
      fr: 'Les traductions manquantes sont remplies par le fournisseur d’IA de votre choix.',
      es: 'Las traducciones que faltan se completan con el proveedor de IA que elijas.',
      ru: 'Недостающие переводы заполняет ИИ-провайдер на ваш выбор.',
      ja: '足りない翻訳は、選んだ AI プロバイダーが埋めます。',
      ko: '누락된 번역은 원하는 AI 제공자가 채웁니다.',
      zh: '缺失的翻译由你选择的 AI 服务商补全。',
      ar: 'يكمل مزود الذكاء الاصطناعي الذي تختاره الترجمات الناقصة.',
      it: 'Le traduzioni mancanti vengono completate dal provider IA che preferisci.',
      'en-GB':
        'Missing translations are filled by the AI provider of your choice.',
      pt: 'As traduções que faltam são preenchidas pelo provedor de IA que você escolher.',
      hi: 'छूटे हुए अनुवाद आपकी पसंद का AI प्रोवाइडर भरता है।',
      tr: 'Eksik çeviriler seçtiğiniz yapay zekâ sağlayıcısı tarafından doldurulur.',
      pl: 'Brakujące tłumaczenia uzupełnia wybrany przez Ciebie dostawca AI.',
      id: 'Terjemahan yang kurang diisi oleh penyedia AI pilihan Anda.',
      vi: 'Các bản dịch còn thiếu được nhà cung cấp AI bạn chọn điền vào.',
      uk: 'Відсутні переклади заповнює ШІ-провайдер на ваш вибір.',
      'he-IL': 'ספק הבינה המלאכותית שבחרתם משלים את התרגומים החסרים.',
      de: 'Fehlende Übersetzungen ergänzt der KI-Anbieter deiner Wahl.',
    }),
    body: md(
      t({
        en: '## AI translation\n\nRun `intlayer fill`: every missing locale is translated with the context of your app.',
        fr: '## La traduction par IA\n\nLancez `intlayer fill` : chaque langue manquante est traduite avec le contexte de votre app.',
        es: '## Traducción con IA\n\nEjecuta `intlayer fill`: cada idioma que falta se traduce con el contexto de tu app.',
        ru: '## Перевод с помощью ИИ\n\nЗапустите `intlayer fill`: каждый недостающий язык переводится с учётом контекста вашего приложения.',
        ja: '## AI 翻訳\n\n`intlayer fill` を実行すると、足りないロケールがアプリのコンテキストを踏まえて翻訳されます。',
        ko: '## AI 번역\n\n`intlayer fill`을 실행하세요. 누락된 로케일이 모두 앱의 맥락에 맞게 번역됩니다.',
        zh: '## AI 翻译\n\n运行 `intlayer fill`：每个缺失的语言都会结合应用的上下文进行翻译。',
        ar: '## الترجمة بالذكاء الاصطناعي\n\nشغّل `intlayer fill`: تُترجم كل لغة ناقصة مع مراعاة سياق تطبيقك.',
        it: '## Traduzione con l’IA\n\nEsegui `intlayer fill`: ogni lingua mancante viene tradotta con il contesto della tua app.',
        'en-GB':
          '## AI translation\n\nRun `intlayer fill`: every missing locale is translated with the context of your app.',
        pt: '## Tradução com IA\n\nRode `intlayer fill`: cada idioma que falta é traduzido com o contexto do seu app.',
        hi: '## AI अनुवाद\n\n`intlayer fill` चलाएँ: हर छूटी हुई भाषा आपके ऐप के संदर्भ के साथ अनुवादित होती है।',
        tr: '## Yapay zekâ ile çeviri\n\n`intlayer fill` komutunu çalıştırın: eksik her dil, uygulamanızın bağlamıyla çevrilir.',
        pl: '## Tłumaczenie przez AI\n\nUruchom `intlayer fill`: każdy brakujący język zostanie przetłumaczony z kontekstem Twojej aplikacji.',
        id: '## Terjemahan AI\n\nJalankan `intlayer fill`: setiap bahasa yang kurang diterjemahkan dengan konteks aplikasi Anda.',
        vi: '## Dịch bằng AI\n\nChạy `intlayer fill`: mọi ngôn ngữ còn thiếu được dịch theo ngữ cảnh của ứng dụng.',
        uk: '## Переклад за допомогою ШІ\n\nЗапустіть `intlayer fill`: кожну відсутню мову буде перекладено з урахуванням контексту вашого застосунку.',
        'he-IL':
          '## תרגום בבינה מלאכותית\n\nהריצו `intlayer fill`: כל שפה חסרה מתורגמת לפי ההקשר של האפליקציה.',
        de: '## KI-Übersetzung\n\nFühre `intlayer fill` aus: Jede fehlende Sprache wird mit dem Kontext deiner App übersetzt.',
      })
    ),
  },
} satisfies Dictionary;

export default changelogV20Content;
