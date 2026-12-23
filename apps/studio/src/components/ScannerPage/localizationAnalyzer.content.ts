import { type Dictionary, insert, t } from 'intlayer';

const localizationAnalyzerContent = {
  key: 'localization-analyzer',
  content: {
    publicUrlRequired: t({
      en: 'A public URL is required',
      ar: 'يلزم عنوان URL عام',
      de: 'Öffentliche URL erforderlich',
      'en-GB': 'A public URL is required',
      es: 'Se necesita una URL pública',
      fr: 'Une URL publique est nécessaire',
      'he-IL': 'נדרשת כתובת URL ציבורית',
      hi: 'सार्वजनिक URL ज़रूरी है',
      id: 'URL publik diperlukan',
      it: 'È necessario un URL pubblico',
      ja: '公開 URL が必要です',
      ko: '공개 URL이 필요합니다',
      pl: 'Wymagany jest publiczny adres URL',
      pt: 'É necessário um URL público',
      ru: 'Нужен общедоступный URL',
      tr: 'Herkese açık bir URL gerekli',
      uk: 'Потрібна загальнодоступна URL-адреса',
      vi: 'Cần có URL công khai',
      zh: '需要公开访问的网址',
    }),
    localhostError: insert(
      t({
        en: 'The scanner can’t reach {{url}} because it’s a local address.',
        ar: 'لا يمكن لأداة الفحص الوصول إلى {{url}} لأنه عنوان محلي.',
        de: 'Der Scanner kann {{url}} nicht erreichen, da es sich um eine lokale Adresse handelt.',
        'en-GB':
          'The scanner can’t reach {{url}} because it’s a local address.',
        es: 'El escáner no puede acceder a {{url}} porque es una dirección local.',
        fr: 'Le scanner ne peut pas accéder à {{url}} car cette adresse est locale.',
        'he-IL': 'הסורק לא יכול לגשת אל {{url}} כי זו כתובת מקומית.',
        hi: 'स्कैनर {{url}} तक नहीं पहुँच सकता क्योंकि यह एक स्थानीय पता है।',
        id: 'Pemindai tidak dapat mengakses {{url}} karena alamat ini bersifat lokal.',
        it: 'Lo scanner non può raggiungere {{url}} perché è un indirizzo locale.',
        ja: '{{url}} はローカルアドレスのため、スキャナーからアクセスできません。',
        ko: '{{url}}은 로컬 주소이므로 스캐너에서 접근할 수 없습니다.',
        pl: 'Skaner nie ma dostępu do {{url}}, ponieważ jest to adres lokalny.',
        pt: 'O scanner não consegue aceder a {{url}} porque é um endereço local.',
        ru: 'Сканер не может получить доступ к {{url}}, так как это локальный адрес.',
        tr: 'Tarayıcı, yerel bir adres olduğu için {{url}} adresine erişemiyor.',
        uk: 'Сканер не має доступу до {{url}}, оскільки це локальна адреса.',
        vi: 'Trình quét không thể truy cập {{url}} vì đây là địa chỉ cục bộ.',
        zh: '{{url}} 是本地地址，扫描器无法访问。',
      })
    ),
  },

  title: 'Localization Analyzer texts',
  description:
    'Localized labels, steps and error messages for the LocalizationAnalyzer component.',
  tags: ['localization', 'analyzer', 'score', 'i18n'],
} satisfies Dictionary;

export default localizationAnalyzerContent;
