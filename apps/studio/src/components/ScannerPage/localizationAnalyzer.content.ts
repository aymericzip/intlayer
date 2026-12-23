import { type Dictionary, insert, t } from 'intlayer';

const localizationAnalyzerContent = {
  key: 'localization-analyzer',
  content: {
    globalError: t({
      en: 'An error occurred while analyzing the site. Please check if the website is scrollable by a bot. The scanner may be blocked by CORS policies, firewalls, or other blockers that restrict traffic.',
      ar: 'حدث خطأ أثناء تحليل الموقع. يرجى التحقق مما إذا كان الموقع قابلاً للتمرير بواسطة روبوت. قد يكون الماسح الضوئي محظورًا بسبب سياسات CORS أو جدران الحماية أو أدوات الحظر الأخرى التي تقيد حركة المرور.',
      de: 'Ein Fehler ist bei der Analyse der Website aufgetreten. Bitte überprüfen Sie, ob die Website von einem Bot gecrawlt werden kann. Der Scanner könnte durch CORS-Richtlinien, Firewalls oder andere Blocker blockiert werden, die den Verkehr einschränken.',
      'en-GB':
        'An error occurred while analysing the site. Please check if the website is scrollable by a bot. The scanner may be blocked by CORS policies, firewalls, or other blockers that restrict traffic.',
      es: 'Ocurrió un error al analizar el sitio. Por favor, verifique si el sitio web es rastreable por un bot. El escáner puede estar bloqueado por políticas CORS, firewalls u otros bloqueadores que restringen el tráfico.',
      fr: "Une erreur s'est produite lors de l'analyse du site. Veuillez vérifier si le site est accessible par un bot. Le scanneur peut être bloqué par des politiques CORS, des pare-feu ou d'autres bloqueurs restreignant le trafic.",
      'he-IL':
        'אירעה שגיאה בעת ניתוח האתר. אנא בדקו אם האתר נגיש לבוטים. ייתכן שהסורק נחסם על ידי מדיניות CORS, חומות אש או חוסמים אחרים המגבילים תעבורה.',
      hi: 'साइट का विश्लेषण करते समय एक त्रुटि हुई। कृपया जांचें कि क्या वेबसाइट किसी बॉट द्वारा स्क्रॉल करने योग्य है। स्कैनर को CORS नीतियों, फायरवॉल या अन्य ब्लॉकर्स द्वारा अवरुद्ध किया जा सकता है जो ट्रैफ़िक को प्रतिबंधित करते हैं।',
      id: 'Terjadi kesalahan saat menganalisis situs. Harap periksa apakah situs web dapat digulir oleh bot. Pemindai mungkin diblokir oleh kebijakan CORS, firewall, atau pemblokir lain yang membatasi lalu lintas.',
      it: "Si è verificato un errore durante l'analisi del sito. Si prega di verificare se il sito web è accessibile da un bot. Lo scanner potrebbe essere bloccato da politiche CORS, firewall o altri blocchi che limitano il traffico.",
      ja: 'サイトの分析中にエラーが発生しました。ウェブサイトがボットによってスクロール可能かどうかを確認してください。スキャナーは、トラフィックを制限するCORSポリシー、ファイアウォール、またはその他のブロッカーによってブロックされている可能性があります。',
      ko: '사이트를 분석하는 중 오류가 발생했습니다. 웹사이트가 봇에 의해 스크롤 가능한지 확인해주세요. 스캐너가 트래픽을 제한하는 CORS 정책, 방화벽 또는 기타 차단기에 의해 차단되었을 수 있습니다.',
      pl: 'Wystąpił błąd podczas analizowania witryny. Sprawdź, czy witryna jest dostępna dla botów. Skaner może być blokowany przez zasady CORS, zapory ogniowe lub inne blokady ograniczające ruch.',
      pt: 'Ocorreu um erro ao analisar o site. Por favor, verifique se o site é acessível por um bot. O scanner pode estar bloqueado por políticas CORS, firewalls ou outros bloqueadores que restringem o tráfego.',
      ru: 'Произошла ошибка при анализе сайта. Пожалуйста, проверьте, доступен ли сайт для ботов. Сканер может быть заблокирован политиками CORS, брандмауэрами или другими блокировщиками, ограничивающими трафик.',
      tr: 'Site analiz edilirken bir hata oluştu. Lütfen web sitesinin bir bot tarafından taranabilir olup olmadığını kontrol edin. Tarayıcı, trafiği kısıtlayan CORS politikaları, güvenlik duvarları veya diğer engelleyiciler tarafından engellenmiş olabilir.',
      uk: 'Під час аналізу сайту сталася помилка. Перевірте, чи сайт можна прокрутити ботом. Сканер може блокуватися політиками CORS, брандмауерами або іншими блокувальниками, які обмежують трафік.',
      vi: 'Đã xảy ra lỗi khi phân tích trang web. Vui lòng kiểm tra xem trang web có thể được cuộn bởi bot không. Máy quét có thể bị chặn bởi các chính sách CORS, tường lửa hoặc các trình chặn khác hạn chế lưu lượng truy cập.',
      zh: '分析网站时发生错误。请检查网站是否可被机器人抓取。扫描仪可能被限制流量的CORS策略、防火墙或其他拦截器阻止。',
    }),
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
