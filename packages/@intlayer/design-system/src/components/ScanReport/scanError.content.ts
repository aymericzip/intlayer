import { type Dictionary, t } from 'intlayer';

const scanErrorContent = {
  key: 'scan-error',
  content: {
    request: t({
      en: 'Unable to analyze site.',
      ar: 'يتعذر تحليل الموقع.',
      de: 'Website konnte nicht analysiert werden.',
      'en-GB': 'Unable to analyse site.',
      es: 'No se puede analizar el sitio.',
      fr: 'Impossible d’analyser le site.',
      'he-IL': 'לא ניתן לנתח את האתר.',
      hi: 'साइट का विश्लेषण करने में असमर्थ।',
      id: 'Tidak dapat menganalisis situs.',
      it: 'Impossibile analizzare il sito.',
      ja: 'サイトを解析できません。',
      ko: '사이트를 분석할 수 없습니다.',
      pl: 'Nie można przeanalizować strony.',
      pt: 'Não foi possível analisar o site.',
      ru: 'Не удалось проанализировать сайт.',
      tr: 'Site analiz edilemiyor.',
      uk: 'Не вдалося проаналізувати сайт.',
      vi: 'Không thể phân tích trang web.',
      zh: '无法分析网站。',
    }),
    site: t({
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
  },
  title: 'Scan error',
  description: 'Messages shown when a page could not be scanned.',
  tags: ['scanner', 'error'],
} satisfies Dictionary;

export default scanErrorContent;
