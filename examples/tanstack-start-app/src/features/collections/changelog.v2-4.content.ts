import { type Dictionary, md, t } from 'intlayer';

/** Item `v2-4` of the `changelog` collection. */
const changelogV24Content = {
  key: 'changelog',
  item: 'v2-4',

  // Plain data kept apart from the content, read with `metadataOnly`
  metadata: {
    id: 'v2-4',
    version: '2.4',
    date: '2026-09-02',
    tags: ['editor'],
  },

  content: {
    title: t({
      en: 'Version 2.4: the visual editor',
      fr: 'Version 2.4 : l’éditeur visuel',
      es: 'Versión 2.4: el editor visual',
      ru: 'Версия 2.4: визуальный редактор',
      ja: 'バージョン 2.4：ビジュアルエディター',
      ko: '버전 2.4: 비주얼 에디터',
      zh: '2.4 版：可视化编辑器',
      ar: 'الإصدار 2.4: المحرر المرئي',
      it: 'Versione 2.4: l’editor visuale',
      'en-GB': 'Version 2.4: the visual editor',
      pt: 'Versão 2.4: o editor visual',
      hi: 'संस्करण 2.4: विज़ुअल एडिटर',
      tr: 'Sürüm 2.4: görsel editör',
      pl: 'Wersja 2.4: edytor wizualny',
      id: 'Versi 2.4: editor visual',
      vi: 'Phiên bản 2.4: trình chỉnh sửa trực quan',
      uk: 'Версія 2.4: візуальний редактор',
      'he-IL': 'גרסה 2.4: העורך החזותי',
      de: 'Version 2.4: der visuelle Editor',
    }),
    summary: t({
      en: 'Click on any text of your app to edit it.',
      fr: 'Cliquez sur n’importe quel texte de votre app pour le modifier.',
      es: 'Haz clic en cualquier texto de tu app para editarlo.',
      ru: 'Нажмите на любой текст приложения, чтобы изменить его.',
      ja: 'アプリのテキストをクリックして編集できます。',
      ko: '앱의 아무 텍스트나 클릭해 수정하세요.',
      zh: '点击应用中的任意文本即可编辑。',
      ar: 'انقر على أي نص في تطبيقك لتعديله.',
      it: 'Clicca su qualsiasi testo della tua app per modificarlo.',
      'en-GB': 'Click on any text of your app to edit it.',
      pt: 'Clique em qualquer texto do seu app para editá-lo.',
      hi: 'अपने ऐप के किसी भी टेक्स्ट पर क्लिक करके उसे बदलें।',
      tr: 'Düzenlemek için uygulamanızdaki herhangi bir metne tıklayın.',
      pl: 'Kliknij dowolny tekst aplikacji, aby go edytować.',
      id: 'Klik teks apa pun di aplikasi Anda untuk mengeditnya.',
      vi: 'Nhấp vào bất kỳ văn bản nào trong ứng dụng để sửa.',
      uk: 'Натисніть на будь-який текст застосунку, щоб змінити його.',
      'he-IL': 'לחצו על כל טקסט באפליקציה כדי לערוך אותו.',
      de: 'Klicke auf einen beliebigen Text deiner App, um ihn zu bearbeiten.',
    }),
    body: md(
      t({
        en: '## The visual editor\n\nOpen your app in the editor and **click on a text** to change it. The change is written back to its `.content` file.',
        fr: '## L’éditeur visuel\n\nOuvrez votre app dans l’éditeur et **cliquez sur un texte** pour le changer. Le changement est réécrit dans son fichier `.content`.',
        es: '## El editor visual\n\nAbre tu app en el editor y **haz clic en un texto** para cambiarlo. El cambio se escribe en su archivo `.content`.',
        ru: '## Визуальный редактор\n\nОткройте приложение в редакторе и **нажмите на текст**, чтобы изменить его. Правка записывается обратно в его файл `.content`.',
        ja: '## ビジュアルエディター\n\nアプリをエディターで開き、**テキストをクリック**して変更します。変更はその `.content` ファイルに書き戻されます。',
        ko: '## 비주얼 에디터\n\n에디터에서 앱을 열고 **텍스트를 클릭**해 바꾸세요. 변경 사항은 해당 `.content` 파일에 다시 저장됩니다.',
        zh: '## 可视化编辑器\n\n在编辑器中打开应用，**点击文本**即可修改。修改会写回对应的 `.content` 文件。',
        ar: '## المحرر المرئي\n\nافتح تطبيقك في المحرر و**انقر على نص** لتغييره. يُكتب التغيير مجددًا في ملف `.content` الخاص به.',
        it: '## L’editor visuale\n\nApri la tua app nell’editor e **clicca su un testo** per cambiarlo. La modifica viene scritta nel suo file `.content`.',
        'en-GB':
          '## The visual editor\n\nOpen your app in the editor and **click on a text** to change it. The change is written back to its `.content` file.',
        pt: '## O editor visual\n\nAbra o seu app no editor e **clique em um texto** para mudá-lo. A mudança é gravada de volta no arquivo `.content` dele.',
        hi: '## विज़ुअल एडिटर\n\nअपना ऐप एडिटर में खोलें और उसे बदलने के लिए **किसी टेक्स्ट पर क्लिक करें**। बदलाव उसकी `.content` फ़ाइल में वापस लिखा जाता है।',
        tr: '## Görsel editör\n\nUygulamanızı editörde açın ve değiştirmek için **bir metne tıklayın**. Değişiklik `.content` dosyasına geri yazılır.',
        pl: '## Edytor wizualny\n\nOtwórz aplikację w edytorze i **kliknij tekst**, aby go zmienić. Zmiana zostanie zapisana z powrotem w jego pliku `.content`.',
        id: '## Editor visual\n\nBuka aplikasi Anda di editor dan **klik sebuah teks** untuk mengubahnya. Perubahan ditulis kembali ke file `.content`-nya.',
        vi: '## Trình chỉnh sửa trực quan\n\nMở ứng dụng trong trình chỉnh sửa và **nhấp vào một văn bản** để thay đổi. Thay đổi được ghi lại vào file `.content` của nó.',
        uk: '## Візуальний редактор\n\nВідкрийте застосунок у редакторі й **натисніть на текст**, щоб змінити його. Правка записується назад у його файл `.content`.',
        'he-IL':
          '## העורך החזותי\n\nפתחו את האפליקציה בעורך ו**לחצו על טקסט** כדי לשנות אותו. השינוי נכתב בחזרה לקובץ ה-`.content` שלו.',
        de: '## Der visuelle Editor\n\nÖffne deine App im Editor und **klicke auf einen Text**, um ihn zu ändern. Die Änderung wird in seine `.content`-Datei zurückgeschrieben.',
      })
    ),
  },
} satisfies Dictionary;

export default changelogV24Content;
