import { type Dictionary, t } from 'intlayer';

const passwordRuleContent = {
  key: 'password-rule',
  content: {
    minimumLength: t({
      en: 'At least 8 characters',
      ar: '8 أحرف على الأقل',
      de: 'Mindestens 8 Zeichen',
      'en-GB': 'At least 8 characters',
      es: 'Al menos 8 caracteres',
      fr: 'Au moins 8 caractères',
      'he-IL': 'לפחות 8 תווים',
      hi: 'कम से कम 8 अक्षर',
      id: 'Minimal 8 karakter',
      it: 'Almeno 8 caratteri',
      ja: '8 文字以上',
      ko: '8자 이상',
      pl: 'Co najmniej 8 znaków',
      pt: 'Pelo menos 8 caracteres',
      ru: 'Не менее 8 символов',
      tr: 'En az 8 karakter',
      uk: 'Щонайменше 8 символів',
      vi: 'Ít nhất 8 ký tự',
      zh: '至少 8 个字符',
    }),
  },
  title: 'Password rule',
  description: 'Rule shown under the label of a new password field.',
  tags: ['authentication', 'password'],
} satisfies Dictionary;

export default passwordRuleContent;
