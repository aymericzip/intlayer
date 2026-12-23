import { type Dictionary, t } from 'intlayer';

/** Object variant: resolved when the whole `{ id, category }` object matches. */
const productKeyboardContent = {
  key: 'product',
  variant: { id: 'keyboard', category: 'desk' },

  content: {
    name: t({
      en: 'Mechanical keyboard',
      fr: 'Clavier mécanique',
      es: 'Teclado mecánico',
      ru: 'Механическая клавиатура',
      ja: 'メカニカルキーボード',
      ko: '기계식 키보드',
      zh: '机械键盘',
      ar: 'لوحة مفاتيح ميكانيكية',
      it: 'Tastiera meccanica',
      'en-GB': 'Mechanical keyboard',
      pt: 'Teclado mecânico',
      hi: 'मैकेनिकल कीबोर्ड',
      tr: 'Mekanik klavye',
      pl: 'Klawiatura mechaniczna',
      id: 'Keyboard mekanik',
      vi: 'Bàn phím cơ',
      uk: 'Механічна клавіатура',
      'he-IL': 'מקלדת מכנית',
      de: 'Mechanische Tastatur',
    }),
    pitch: t({
      en: 'Hot-swappable switches, every layout.',
      fr: 'Switchs remplaçables, toutes les dispositions.',
      es: 'Switches intercambiables, todas las distribuciones.',
      ru: 'Сменные переключатели, любые раскладки.',
      ja: 'ホットスワップ対応スイッチ、全配列。',
      ko: '핫스왑 스위치, 모든 배열.',
      zh: '热插拔轴体，支持所有布局。',
      ar: 'مفاتيح قابلة للتبديل، بكل التخطيطات.',
      it: 'Switch hot-swap, ogni layout.',
      'en-GB': 'Hot-swappable switches, every layout.',
      pt: 'Switches hot-swap, todos os layouts.',
      hi: 'हॉट-स्वैप स्विच, हर लेआउट।',
      tr: 'Hot-swap anahtarlar, her düzen.',
      pl: 'Wymienne przełączniki, każdy układ.',
      id: 'Switch hot-swap, semua layout.',
      vi: 'Switch hot-swap, mọi layout.',
      uk: 'Змінні перемикачі, будь-які розкладки.',
      'he-IL': 'מתגים להחלפה חמה, כל פריסה.',
      de: 'Hot-Swap-Schalter, jedes Layout.',
    }),
    price: 149,
  },
} satisfies Dictionary;

export default productKeyboardContent;
