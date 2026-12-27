import { type Dictionary, t } from 'intlayer';

const undoToastActionContent = {
  key: 'undo-toast-action',
  content: {
    undo: t({
      en: 'Undo',
      ar: 'تراجع',
      de: 'Rückgängig',
      'en-GB': 'Undo',
      es: 'Deshacer',
      fr: 'Annuler',
      'he-IL': 'ביטול',
      hi: 'पूर्ववत करें',
      id: 'Urungkan',
      it: 'Annulla',
      ja: '元に戻す',
      ko: '실행 취소',
      pl: 'Cofnij',
      pt: 'Desfazer',
      ru: 'Отменить',
      tr: 'Geri al',
      uk: 'Скасувати',
      vi: 'Hoàn tác',
      zh: '撤销',
    }),
  },
  title: 'Undo toast action',
  description:
    'Label of the button that undoes a deletion, in the notification shown after it.',
  tags: ['toast component', 'design system'],
} satisfies Dictionary;

export default undoToastActionContent;
