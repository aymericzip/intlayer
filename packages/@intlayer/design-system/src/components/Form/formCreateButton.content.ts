import { type Dictionary, t } from 'intlayer';

const formCreateButtonContent = {
  key: 'form-create-button',
  content: {
    create: t({
      en: 'Create',
      ar: 'إنشاء',
      de: 'Erstellen',
      'en-GB': 'Create',
      es: 'Crear',
      fr: 'Créer',
      'he-IL': 'יצירה',
      hi: 'बनाएं',
      id: 'Buat',
      it: 'Crea',
      ja: '作成',
      ko: '생성',
      pl: 'Utwórz',
      pt: 'Criar',
      ru: 'Создать',
      tr: 'Oluştur',
      uk: 'Створити',
      vi: 'Tạo',
      zh: '创建',
    }),
  },
  title: 'Form create button',
  description:
    'Short text of the submit button of a creation form, whose title already names the created element.',
  tags: ['form', 'button'],
} satisfies Dictionary;

export default formCreateButtonContent;
