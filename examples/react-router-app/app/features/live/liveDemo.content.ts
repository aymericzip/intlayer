import { type Dictionary, t } from 'intlayer';

/** Edit this dictionary in Studio while `intlayer live` runs. */
const liveDemoContent = {
  key: 'live-demo',

  content: {
    headline: t({
      en: 'Edit me in Studio',
      fr: 'Modifiez-moi dans Studio',
      es: 'Edítame en Studio',
      ru: 'Измени меня в Studio',
      ja: 'Studio で編集してね',
      ko: 'Studio에서 저를 수정하세요',
      zh: '在 Studio 中编辑我',
      ar: 'عدّلني في Studio',
      it: 'Modificami in Studio',
      'en-GB': 'Edit me in Studio',
      pt: 'Edite-me no Studio',
      hi: 'मुझे Studio में बदलें',
      tr: 'Studio’da beni düzenle',
      pl: 'Edytuj mnie w Studio',
      id: 'Edit aku di Studio',
      vi: 'Sửa tôi trong Studio',
      uk: 'Зміни мене в Studio',
      'he-IL': 'ערכו אותי ב-Studio',
      de: 'Bearbeite mich im Studio',
    }),
    message: t({
      en: 'This text comes from the live-demo dictionary. Change it in Studio and save: it changes here, without a reload.',
      fr: 'Ce texte vient du dictionnaire live-demo. Changez-le dans Studio et enregistrez : il change ici, sans rechargement.',
      es: 'Este texto viene del diccionario live-demo. Cámbialo en Studio y guarda: cambia aquí, sin recargar.',
      ru: 'Этот текст берётся из словаря live-demo. Измените его в Studio и сохраните: он поменяется здесь без перезагрузки.',
      ja: 'このテキストは live-demo 辞書から来ています。Studio で変更して保存すると、リロードなしでここが変わります。',
      ko: '이 텍스트는 live-demo 사전에서 옵니다. Studio에서 바꾸고 저장하면 새로고침 없이 여기서 바뀝니다.',
      zh: '这段文字来自 live-demo 字典。在 Studio 中修改并保存：这里会直接更新，无需刷新。',
      ar: 'يأتي هذا النص من قاموس live-demo. غيّره في Studio واحفظ: يتغير هنا دون إعادة تحميل.',
      it: 'Questo testo viene dal dizionario live-demo. Cambialo in Studio e salva: cambia qui, senza ricaricare.',
      'en-GB':
        'This text comes from the live-demo dictionary. Change it in Studio and save: it changes here, without a reload.',
      pt: 'Este texto vem do dicionário live-demo. Mude-o no Studio e salve: ele muda aqui, sem recarregar.',
      hi: 'यह टेक्स्ट live-demo डिक्शनरी से आता है। इसे Studio में बदलें और सेव करें: यह यहाँ बिना रीलोड के बदल जाता है।',
      tr: 'Bu metin live-demo sözlüğünden geliyor. Studio’da değiştirip kaydedin: burada yeniden yüklemeden değişir.',
      pl: 'Ten tekst pochodzi ze słownika live-demo. Zmień go w Studio i zapisz: zmieni się tutaj, bez przeładowania.',
      id: 'Teks ini berasal dari kamus live-demo. Ubah di Studio lalu simpan: teks ini berubah di sini, tanpa memuat ulang.',
      vi: 'Văn bản này đến từ từ điển live-demo. Đổi nó trong Studio rồi lưu: nó thay đổi ở đây, không cần tải lại.',
      uk: 'Цей текст береться зі словника live-demo. Змініть його в Studio й збережіть: він зміниться тут без перезавантаження.',
      'he-IL':
        'הטקסט הזה מגיע מהמילון live-demo. שנו אותו ב-Studio ושמרו: הוא משתנה כאן, בלי טעינה מחדש.',
      de: 'Dieser Text stammt aus dem Wörterbuch live-demo. Ändere ihn im Studio und speichere: Er ändert sich hier, ohne Neuladen.',
    }),
  },
} satisfies Dictionary;

export default liveDemoContent;
