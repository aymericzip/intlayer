import { type Dictionary, enu, insert, t } from 'intlayer';

const deleteDictionaryModalContent = {
  key: 'delete-dictionary-modal',
  content: {
    confirmButton: {
      text: t({
        en: 'Delete',
        ar: 'حذف',
        de: 'Löschen',
        'en-GB': 'Delete',
        es: 'Eliminar',
        fr: 'Supprimer',
        'he-IL': 'מחיקה',
        hi: 'हटाएं',
        id: 'Hapus',
        it: 'Elimina',
        ja: '削除',
        ko: '삭제',
        pl: 'Usuń',
        pt: 'Excluir',
        ru: 'Удалить',
        tr: 'Sil',
        uk: 'Видалити',
        vi: 'Xóa',
        zh: '删除',
      }),
    },

    description: enu({
      '1': insert(
        t({
          en: 'Are you sure you want to delete this dictionary ({{keys}})?',
          ar: 'هل أنت متأكد من أنك تريد حذف هذا القاموس ({{keys}})؟',
          de: 'Sind Sie sicher, dass Sie dieses Wörterbuch ({{keys}}) löschen möchten?',
          'en-GB':
            'Are you sure you want to delete this dictionary ({{keys}})?',
          es: '¿Está seguro de que desea eliminar este diccionario ({{keys}})?',
          fr: 'Êtes-vous sûr de vouloir supprimer ce dictionnaire ({{keys}}) ?',
          'he-IL': 'האם אתם בטוחים שברצונכם למחוק את המילון הזה ({{keys}})?',
          hi: 'क्या आप इस शब्दकोश ({{keys}}) को हटाना चाहते हैं?',
          id: 'Apakah Anda yakin ingin menghapus kamus ini ({{keys}})?',
          it: 'Sei sicuro di voler eliminare questo dizionario ({{keys}})?',
          ja: 'この辞書（{{keys}}）を削除してもよろしいですか？',
          ko: '이 사전({{keys}})을 삭제하시겠습니까?',
          pl: 'Czy na pewno chcesz usunąć ten słownik ({{keys}})?',
          pt: 'Tem certeza de que deseja excluir este dicionário ({{keys}})?',
          ru: 'Вы уверены, что хотите удалить этот словарь ({{keys}})?',
          tr: 'Bu sözlüğü ({{keys}}) silmek istediğinizden emin misiniz?',
          uk: 'Ви впевнені, що хочете видалити цей словник ({{keys}})?',
          vi: 'Bạn có chắc muốn xóa từ điển này ({{keys}}) không?',
          zh: '您确定要删除此字典（{{keys}}）吗？',
        })
      ),
      fallback: insert(
        t({
          en: 'Are you sure you want to delete the selected dictionaries ({{keys}})?',
          ar: 'هل أنت متأكد من أنك تريد حذف القواميس المختارة ({{keys}})؟',
          de: 'Sind Sie sicher, dass Sie die ausgewählten Wörterbücher ({{keys}}) löschen möchten?',
          'en-GB':
            'Are you sure you want to delete the selected dictionaries ({{keys}})?',
          es: '¿Está seguro de que desea eliminar los diccionarios seleccionados ({{keys}})?',
          fr: 'Êtes-vous sûr de vouloir supprimer les dictionnaires sélectionnés ({{keys}}) ?',
          'he-IL':
            'האם אתם בטוחים שברצונכם למחוק את המילונים שנבחרו ({{keys}})?',
          hi: 'क्या आप चयनित शब्दकोशों ({{keys}}) को हटाना चाहते हैं?',
          id: 'Apakah Anda yakin ingin menghapus kamus yang dipilih ({{keys}})?',
          it: 'Sei sicuro di voler eliminare i dizionari selezionati ({{keys}})?',
          ja: '選択した辞書（{{keys}}）を削除してもよろしいですか？',
          ko: '선택한 사전({{keys}})을 삭제하시겠습니까?',
          pl: 'Czy na pewno chcesz usunąć wybrane słowniki ({{keys}})?',
          pt: 'Tem certeza de que deseja excluir os dicionários seleccionados ({{keys}})?',
          ru: 'Вы уверены, что хотите удалить выбранные словари ({{keys}})?',
          tr: 'Seçilen sözlükleri ({{keys}}) silmek istediğinizden emin misiniz?',
          uk: 'Ви впевнені, що хочете видалити вибрані словники ({{keys}})?',
          vi: 'Bạn có chắc muốn xóa các từ điển đã chọn ({{keys}}) không?',
          zh: '您确定要删除所选字典（{{keys}}）吗？',
        })
      ),
    }),

    title: t({
      en: 'Delete Dictionary',
      ar: 'حذف القاموس',
      de: 'Wörterbuch löschen',
      'en-GB': 'Delete Dictionary',
      es: 'Eliminar diccionario',
      fr: 'Supprimer le dictionnaire',
      'he-IL': 'מחיקת מילון',
      hi: 'शब्दकोश हटाएं',
      id: 'Hapus Kamus',
      it: 'Elimina dizionario',
      ja: '辞書を削除',
      ko: '사전 삭제',
      pl: 'Usuń słownik',
      pt: 'Excluir dicionário',
      ru: 'Удалить словарь',
      tr: 'Sözlüğü Sil',
      uk: 'Видалити словник',
      vi: 'Xóa từ điển',
      zh: '删除字典',
    }),
  },
  title: 'Delete dictionary modal',
  description:
    'Confirmation modal content for deleting a dictionary. Includes title, description, and button labels for deletion and cancellation actions.',
  tags: ['dashboard', 'dictionary', 'modal'],
} satisfies Dictionary;

export default deleteDictionaryModalContent;
