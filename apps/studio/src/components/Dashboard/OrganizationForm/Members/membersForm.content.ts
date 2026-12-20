import { type Dictionary, t } from 'intlayer';

const organizationMembersFormContent = {
  key: 'organization-members-form',

  content: {
    title: t({
      en: 'Members',
      ar: 'أعضاء',
      de: 'Mitglieder',
      'en-GB': 'Members',
      es: 'Miembros',
      fr: 'Membres',
      'he-IL': 'חברים',
      hi: 'सदस्य',
      id: 'Anggota',
      it: 'Membri',
      ja: 'メンバー',
      ko: '회원',
      pl: 'Członkowie',
      pt: 'Membros',
      ru: 'Участники',
      tr: 'Üyeler',
      uk: 'Учасники',
      vi: 'Thành viên',
      zh: '会员',
    }),
  },
  title: 'Organization members form',
  description: 'Title of the organization members section.',
  tags: ['form', 'organization settings', 'members management', 'dashboard'],
} satisfies Dictionary;

export default organizationMembersFormContent;
