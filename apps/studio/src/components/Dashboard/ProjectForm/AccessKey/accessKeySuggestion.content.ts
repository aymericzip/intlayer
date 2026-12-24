import { type Dictionary, t } from 'intlayer';

const accessKeySuggestionContent = {
  key: 'access-key-suggestion',
  content: {
    title: t({
      en: 'Your repository is connected',
      ar: 'تم ربط مستودعك',
      de: 'Ihr Repository ist verbunden',
      'en-GB': 'Your repository is connected',
      es: 'Tu repositorio está conectado',
      fr: 'Votre dépôt est connecté',
      'he-IL': 'המאגר שלכם מחובר',
      hi: 'आपकी रिपॉज़िटरी कनेक्ट हो गई है',
      id: 'Repositori Anda terhubung',
      it: 'Il tuo repository è connesso',
      ja: 'リポジトリが接続されました',
      ko: '저장소가 연결되었습니다',
      pl: 'Twoje repozytorium jest połączone',
      pt: 'Seu repositório está conectado',
      ru: 'Ваш репозиторий подключён',
      tr: 'Deponuz bağlandı',
      uk: 'Ваш репозиторій підключено',
      vi: 'Kho lưu trữ của bạn đã được kết nối',
      zh: '您的仓库已连接',
    }),
    description: t({
      en: 'Create an access key to sync your content from your code or your CI.',
      ar: 'أنشئ مفتاح وصول لمزامنة المحتوى من الكود أو من CI.',
      de: 'Erstellen Sie einen Zugriffsschlüssel, um Ihre Inhalte aus Ihrem Code oder Ihrer CI zu synchronisieren.',
      'en-GB':
        'Create an access key to sync your content from your code or your CI.',
      es: 'Crea una clave de acceso para sincronizar tu contenido desde tu código o tu CI.',
      fr: 'Créez une clé d’accès pour synchroniser votre contenu depuis votre code ou votre CI.',
      'he-IL': 'צרו מפתח גישה כדי לסנכרן את התוכן מהקוד או מה-CI.',
      hi: 'अपने कोड या CI से सामग्री सिंक करने के लिए एक एक्सेस कुंजी बनाएं।',
      id: 'Buat access key untuk menyinkronkan konten dari kode atau CI Anda.',
      it: 'Crea una chiave di accesso per sincronizzare i contenuti dal tuo codice o dalla tua CI.',
      ja: 'コードや CI からコンテンツを同期するには、アクセスキーを作成してください。',
      ko: '코드나 CI에서 콘텐츠를 동기화하려면 액세스 키를 만드세요.',
      pl: 'Utwórz klucz dostępu, aby synchronizować treści z kodu lub CI.',
      pt: 'Crie uma chave de acesso para sincronizar seu conteúdo a partir do código ou da CI.',
      ru: 'Создайте ключ доступа, чтобы синхронизировать контент из кода или CI.',
      tr: 'İçeriğinizi kodunuzdan veya CI üzerinden senkronize etmek için bir erişim anahtarı oluşturun.',
      uk: 'Створіть ключ доступу, щоб синхронізувати контент із коду або CI.',
      vi: 'Tạo khóa truy cập để đồng bộ nội dung từ mã nguồn hoặc CI của bạn.',
      zh: '创建访问密钥，以便从代码或 CI 同步内容。',
    }),
  },
  title: 'Access key suggestion',
  description:
    'Banner of the project page suggesting to create a first access key once a Git repository is connected.',
  tags: ['access key', 'repository', 'dashboard'],
} satisfies Dictionary;

export default accessKeySuggestionContent;
