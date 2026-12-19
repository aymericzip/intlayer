import { type Dictionary, insert, t } from 'intlayer';

const deleteProjectModalContent = {
  key: 'remove-member-modal',
  content: {
    confirmButton: {
      text: t({
        en: 'Remove',
        ar: 'حذف العضو',
        de: 'Entfernen',
        'en-GB': 'Remove',
        es: 'Eliminar',
        fr: 'Retirer',
        'he-IL': 'הסרה',
        hi: 'हटाएं',
        id: 'Hapus',
        it: 'Rimuovi',
        ja: '削除する',
        ko: '삭제하다',
        pl: 'Usuń',
        pt: 'Remover',
        ru: 'Удалить участника',
        tr: 'Çıkar',
        uk: 'Видалити',
        vi: 'Xóa',
        zh: '移除',
      }),
    },

    description: t({
      en: 'Are you sure you want to remove this member from the organization?',
      ar: 'هل أنت متأكد من أنك تريد حذف هذا العضو من المنظمة؟',
      de: 'Sind Sie sicher, dass Sie dieses Mitglied aus der Organisation entfernen möchten?',
      'en-GB':
        'Are you sure you want to remove this member from the organization?',
      es: '¿Está seguro de que desea eliminar este miembro de la organización?',
      fr: "Êtes-vous sûr de vouloir supprimer ce membre de l'organisation ?",
      'he-IL': 'האם אתם בטוחים שברצונכם להסיר את החבר הזה מהארגון?',
      hi: 'क्या आप इस सदस्य को संगठन से हटाना चाहते हैं?',
      id: 'Apakah Anda yakin ingin menghapus anggota ini dari organisasi?',
      it: 'Sei sicuro di voler rimuovere questo membro dall’organizzazione?',
      ja: 'この組織からメンバーを削除してもよろしいですか？',
      ko: '이 조직에서 구성원을 삭제하시겠습니까?',
      pl: 'Czy na pewno chcesz usunąć tego członka z organizacji?',
      pt: 'Tem certeza de que deseja remover este membro da organização?',
      ru: 'Вы уверены, что хотите удалить этого участника из организации?',
      tr: 'Bu üyeyi organizasyondan çıkarmak istediğinize emin misiniz?',
      uk: 'Ви впевнені, що хочете видалити цього члена з організації?',
      vi: 'Bạn có chắc chắn muốn xóa thành viên này khỏi tổ chức không?',
      zh: '您确定要从组织中删除此成员吗？',
    }),

    title: insert(
      t({
        en: 'Remove {{memberName}} from Organization',
        ar: 'حذف {{memberName}} من المنظمة',
        de: 'Mitglied {{memberName}} aus der Organisation entfernen',
        'en-GB': 'Remove {{memberName}} from Organization',
        es: 'Eliminar {{memberName}} de la organización',
        fr: "Retirer {{memberName}} de l'organisation",
        'he-IL': 'הסרת {{memberName}} מהארגון',
        hi: 'संगठन से {{memberName}} हटाएं',
        id: 'Hapus {{memberName}} dari Organisasi',
        it: "Rimuovi {{memberName}} dall'organizzazione",
        ja: '組織から {{memberName}} を削除',
        ko: '조직에서 {{memberName}} 삭제',
        pl: 'Usuń {{memberName}} z organizacji',
        pt: 'Remover {{memberName}} da Organização',
        ru: 'Удалить {{memberName}} участника из организации',
        tr: '{{memberName}} adlı üyeyi organizasyondan çıkar',
        uk: 'Видалити {{memberName}} з організації',
        vi: 'Xóa {{memberName}} khỏi tổ chức',
        zh: '从组织中移除 {{memberName}}',
      })
    ),
  },
  title: 'Remove member modal',
  description:
    'Content declaration for the modal that confirms removal of a member from the organization. Includes title, description, and button labels for user actions.',
  tags: ['modal', 'member management', 'dashboard'],
} satisfies Dictionary;

export default deleteProjectModalContent;
