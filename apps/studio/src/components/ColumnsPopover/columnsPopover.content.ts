import { type Dictionary, t } from 'intlayer';

const columnsPopoverContent = {
  key: 'columns-popover',
  content: {
    reorderColumn: t({
      en: 'Drag to reorder (Alt + ↑/↓)',
      ar: 'اسحب لإعادة الترتيب (Alt + ↑/↓)',
      de: 'Zum Neuordnen ziehen (Alt + ↑/↓)',
      'en-GB': 'Drag to reorder (Alt + ↑/↓)',
      es: 'Arrastre para reordenar (Alt + ↑/↓)',
      fr: 'Glisser pour réordonner (Alt + ↑/↓)',
      'he-IL': 'גררו כדי לשנות סדר (Alt + ↑/↓)',
      hi: 'क्रम बदलने के लिए खींचें (Alt + ↑/↓)',
      id: 'Seret untuk mengurutkan ulang (Alt + ↑/↓)',
      it: 'Trascina per riordinare (Alt + ↑/↓)',
      ja: 'ドラッグして並べ替え（Alt + ↑/↓）',
      ko: '드래그하여 순서 변경 (Alt + ↑/↓)',
      pl: 'Przeciągnij, aby zmienić kolejność (Alt + ↑/↓)',
      pt: 'Arraste para reordenar (Alt + ↑/↓)',
      ru: 'Перетащите для изменения порядка (Alt + ↑/↓)',
      tr: 'Yeniden sıralamak için sürükleyin (Alt + ↑/↓)',
      uk: 'Перетягніть, щоб змінити порядок (Alt + ↑/↓)',
      vi: 'Kéo để sắp xếp lại (Alt + ↑/↓)',
      zh: '拖动以重新排序（Alt + ↑/↓）',
    }),
  },
  title: 'Columns popover',
  description:
    'Popover of the Studio tables that shows, hides and reorders their columns.',
  tags: ['dashboard'],
} satisfies Dictionary;

export default columnsPopoverContent;
