import { type Dictionary, t } from 'intlayer';

/** Read in `static` mode, whatever the global `dictionary.importMode`. */
const importModeStaticContent = {
  key: 'import-mode-static',
  importMode: 'static',

  content: {
    description: t({
      en: 'Imported with the server code: every locale is in memory from the start, no file read per request.',
      fr: 'Importé avec le code du serveur : toutes les langues sont en mémoire dès le départ, aucune lecture de fichier par requête.',
      es: 'Importado con el código del servidor: todos los idiomas están en memoria desde el inicio, sin leer archivos por petición.',
      ru: 'Импортируется вместе с кодом сервера: все языки в памяти с самого начала, без чтения файлов на каждый запрос.',
      ja: 'サーバーのコードと一緒にインポートされます。すべてのロケールが最初からメモリにあり、リクエストごとのファイル読み込みはありません。',
      ko: '서버 코드와 함께 가져옵니다. 모든 로케일이 처음부터 메모리에 있어 요청마다 파일을 읽지 않습니다.',
      zh: '随服务器代码一起导入：所有语言从一开始就在内存中，每个请求都无需读取文件。',
      ar: 'يُستورد مع شيفرة الخادم: كل اللغات في الذاكرة منذ البداية، دون قراءة ملف لكل طلب.',
      it: 'Importato con il codice del server: tutte le lingue sono in memoria fin dall’inizio, nessuna lettura di file per richiesta.',
      'en-GB':
        'Imported with the server code: every locale is in memory from the start, no file read per request.',
      pt: 'Importado com o código do servidor: todos os idiomas ficam na memória desde o início, sem leitura de arquivo por requisição.',
      hi: 'सर्वर कोड के साथ इम्पोर्ट होता है: हर भाषा शुरू से मेमोरी में रहती है, हर अनुरोध पर कोई फ़ाइल नहीं पढ़ी जाती।',
      tr: 'Sunucu koduyla birlikte içe aktarılır: tüm diller baştan bellektedir, istek başına dosya okunmaz.',
      pl: 'Importowany z kodem serwera: wszystkie języki są w pamięci od startu, bez czytania pliku przy każdym żądaniu.',
      id: 'Diimpor bersama kode server: semua locale ada di memori sejak awal, tanpa membaca file per permintaan.',
      vi: 'Được import cùng mã server: mọi locale nằm trong bộ nhớ ngay từ đầu, không đọc file cho mỗi request.',
      uk: 'Імпортується разом із кодом сервера: усі мови в пам’яті від початку, без читання файлів на кожен запит.',
      'he-IL':
        'מיובא יחד עם קוד השרת: כל השפות בזיכרון מההתחלה, בלי קריאת קובץ לכל בקשה.',
      de: 'Mit dem Servercode importiert: Alle Sprachen liegen von Anfang an im Speicher, kein Dateizugriff pro Anfrage.',
    }),
  },
} satisfies Dictionary;

export default importModeStaticContent;
