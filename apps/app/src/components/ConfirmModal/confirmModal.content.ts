import { type Dictionary, t } from 'intlayer';

const confirmModalContent = {
  key: 'confirm-modal',
  content: {
    cancel: t({
      en: 'Cancel',
      ar: 'إلغاء',
      de: 'Abbrechen',
      'en-GB': 'Cancel',
      es: 'Cancelar',
      fr: 'Annuler',
      'he-IL': 'ביטול',
      hi: 'रद्द करें',
      id: 'Batal',
      it: 'Annulla',
      ja: 'キャンセル',
      ko: '취소',
      pl: 'Anuluj',
      pt: 'Cancelar',
      ru: 'Отмена',
      tr: 'İptal',
      uk: 'Скасувати',
      vi: 'Hủy',
      zh: '取消',
    }),
  },
  title: 'Confirm modal',
  description:
    'Cancel button of the confirmation modal shared by the dashboard.',
  tags: ['dashboard', 'modal'],
} satisfies Dictionary;

export default confirmModalContent;
