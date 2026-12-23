import type { Locale } from '@intlayer/types/allLocales';
import { ActionEmail, type ActionEmailCopy } from './components/ActionEmail';
import {
  resolveLocaleCopy,
  resolveTransactionalCopy,
  type TransactionalCopies,
} from './components/emailCopy';

export type ReviewerApprovedEmailProps = {
  username: string;
  dashboardLink: string;
};

const englishCopy: TransactionalCopies<ActionEmailCopy>['en'] = {
  subject: 'Your Intlayer reviewer profile has been approved!',
  heading: 'Your profile has been **approved**!',
  body: 'Great news! Your reviewer profile on **Intlayer** has been reviewed and approved. You are now listed on the marketplace and can start receiving translation missions.',
  button: 'Go to Your Dashboard',
  footer:
    "If you have any questions or need help, feel free to reply to this email. We're here to help!",
};

const localeCopies: TransactionalCopies<ActionEmailCopy> = {
  en: englishCopy,
  fr: {
    subject: 'Votre profil traducteur Intlayer a été approuvé !',
    heading: 'Votre profil a été **approuvé** !',
    body: 'Bonne nouvelle ! Votre profil de traducteur sur **Intlayer** a été examiné et approuvé. Vous êtes maintenant listé sur la marketplace et pouvez commencer à recevoir des missions de traduction.',
    button: 'Accéder à votre tableau de bord',
    footer:
      "Si vous avez des questions ou avez besoin d'aide, n'hésitez pas à répondre à cet e-mail. Nous sommes là pour vous aider !",
  },
  es: {
    subject: '¡Tu perfil de traductor en Intlayer ha sido aprobado!',
    heading: '¡Tu perfil ha sido **aprobado**!',
    body: '¡Buenas noticias! Tu perfil de traductor en **Intlayer** ha sido revisado y aprobado. Ahora apareces en el marketplace y puedes empezar a recibir misiones de traducción.',
    button: 'Ir a tu panel de control',
    footer:
      'Si tienes preguntas o necesitas ayuda, no dudes en responder a este correo. ¡Estamos aquí para ayudarte!',
  },
  ru: {
    subject: 'Ваш профиль переводчика на Intlayer одобрен!',
    heading: 'Ваш профиль **одобрен**!',
    greeting: 'Здравствуйте, {username}!',
    body: 'Отличная новость! Ваш профиль переводчика на **Intlayer** был проверен и одобрен. Вы теперь отображаетесь на маркетплейсе и можете начать получать задания на перевод.',
    button: 'Перейти к панели управления',
    footer:
      'Если у вас есть вопросы или нужна помощь, не стесняйтесь отвечать на это письмо. Мы здесь, чтобы помочь!',
  },
  ja: {
    subject: 'Intlayerの翻訳者プロフィールが承認されました！',
    heading: 'プロフィールが**承認**されました！',
    greeting: '{username}様、こんにちは',
    body: 'おめでとうございます！**Intlayer**での翻訳者プロフィールが審査され、承認されました。マーケットプレイスに掲載され、翻訳ミッションの受注を開始できます。',
    button: 'ダッシュボードへ',
    footer:
      'ご不明な点やサポートが必要な場合は、このメールに返信してください。私たちがサポートいたします！',
  },
  ko: {
    subject: 'Intlayer 번역가 프로필이 승인되었습니다!',
    heading: '프로필이 **승인**되었습니다!',
    body: '좋은 소식입니다! **Intlayer**에서 번역가 프로필이 검토되어 승인되었습니다. 이제 마켓플레이스에 등록되어 번역 미션을 받기 시작할 수 있습니다.',
    button: '대시보드로 이동',
    footer:
      '궁금한 점이 있거나 도움이 필요하시면 이 이메일에 답장해 주세요. 저희가 도와드리겠습니다!',
  },
  zh: {
    subject: '您的 Intlayer 译者档案已获批准！',
    heading: '您的档案已**获批准**！',
    body: '好消息！您在 **Intlayer** 上的译者档案已经过审核并获批准。您现在已列入市场，可以开始接受翻译任务。',
    button: '前往您的仪表板',
    footer:
      '如果您有任何问题或需要帮助，请随时回复此邮件。我们随时为您提供帮助！',
  },
  de: {
    subject: 'Ihr Intlayer Übersetzer-Profil wurde genehmigt!',
    heading: 'Ihr Profil wurde **genehmigt**!',
    body: 'Großartige Neuigkeiten! Ihr Übersetzer-Profil auf **Intlayer** wurde geprüft und genehmigt. Sie sind jetzt auf dem Marktplatz gelistet und können mit der Annahme von Übersetzungsaufträgen beginnen.',
    button: 'Zum Dashboard',
    footer:
      'Wenn Sie Fragen haben oder Hilfe benötigen, können Sie gerne auf diese E-Mail antworten. Wir sind für Sie da!',
  },
  ar: {
    subject: 'تمت الموافقة على ملف المترجم الخاص بك في Intlayer!',
    heading: 'تمت **الموافقة** على ملفك الشخصي!',
    body: 'أخبار رائعة! تمت مراجعة ملفك الشخصي كمترجم على **Intlayer** والموافقة عليه. أنت الآن مدرج في السوق ويمكنك البدء في استقبال مهام الترجمة.',
    button: 'الذهاب إلى لوحة التحكم',
    footer:
      'إذا كان لديك أي أسئلة أو كنت بحاجة إلى مساعدة، فلا تتردد في الرد على هذا البريد الإلكتروني. نحن هنا للمساعدة!',
  },
  it: {
    subject: 'Il tuo profilo traduttore su Intlayer è stato approvato!',
    heading: 'Il tuo profilo è stato **approvato**!',
    body: 'Ottime notizie! Il tuo profilo da traduttore su **Intlayer** è stato esaminato e approvato. Sei ora elencato nel marketplace e puoi iniziare a ricevere missioni di traduzione.',
    button: 'Vai alla tua dashboard',
    footer:
      'Se hai domande o hai bisogno di aiuto, non esitare a rispondere a questa e-mail. Siamo qui per aiutarti!',
  },
  'en-GB': englishCopy,
  pt: {
    subject: 'Seu perfil de tradutor no Intlayer foi aprovado!',
    heading: 'Seu perfil foi **aprovado**!',
    body: 'Ótimas notícias! Seu perfil de tradutor no **Intlayer** foi revisado e aprovado. Você agora está listado no marketplace e pode começar a receber missões de tradução.',
    button: 'Ir para o seu painel',
    footer:
      'Se você tiver alguma dúvida ou precisar de ajuda, sinta-se à vontade para responder a este e-mail. Estamos aqui para ajudar!',
  },
  hi: {
    subject: 'Intlayer पर आपकी अनुवादक प्रोफ़ाइल को अनुमोदित कर दिया गया है!',
    heading: 'आपकी प्रोफ़ाइल **अनुमोदित** हो गई!',
    body: 'बधाई हो! **Intlayer** पर आपकी अनुवादक प्रोफ़ाइल की समीक्षा की गई है और उसे अनुमोदित कर दिया गया है। आप अब मार्केटप्लेस पर सूचीबद्ध हैं और अनुवाद मिशन प्राप्त करना शुरू कर सकते हैं।',
    button: 'अपने डैशबोर्ड पर जाएं',
    footer:
      'यदि आपके कोई प्रश्न हैं या सहायता की आवश्यकता है, तो बेझिझक इस ईमेल का उत्तर दें। हम आपकी मदद के लिए यहाँ हैं!',
  },
  tr: {
    subject: 'Intlayer çevirmen profiliniz onaylandı!',
    heading: 'Profiliniz **onaylandı**!',
    body: "Harika haber! **Intlayer**'daki çevirmen profiliniz incelendi ve onaylandı. Artık pazaryerinde listelendiniz ve çeviri görevleri almaya başlayabilirsiniz.",
    button: 'Gösterge Paneline Git',
    copyLink: "veya bu URL'yi tarayıcınıza kopyalayıp yapıştırın:",
    footer:
      'Sorularınız veya yardıma ihtiyacınız varsa bu e-postayı yanıtlamaktan çekinmeyin. Yardım etmek için buradayız!',
  },
  pl: {
    subject: 'Twój profil tłumacza w Intlayer został zatwierdzony!',
    heading: 'Twój profil został **zatwierdzony**!',
    body: 'Świetna wiadomość! Twój profil tłumacza w **Intlayer** został sprawdzony i zatwierdzony. Jesteś teraz widoczny na marketplace i możesz zacząć otrzymywać zlecenia tłumaczeniowe.',
    button: 'Przejdź do panelu',
    copyLink: 'lub skopiuj i wklej ten URL do przeglądarki:',
    footer:
      'Jeśli masz pytania lub potrzebujesz pomocy, możesz odpowiedzieć na tego e-maila. Jesteśmy tutaj, żeby pomóc!',
  },
  id: {
    subject: 'Profil penerjemah Intlayer Anda telah disetujui!',
    heading: 'Profil Anda telah **disetujui**!',
    body: 'Kabar baik! Profil penerjemah Anda di **Intlayer** telah ditinjau dan disetujui. Anda sekarang terdaftar di marketplace dan dapat mulai menerima misi terjemahan.',
    button: 'Buka Dasbor Anda',
    footer:
      'Jika Anda memiliki pertanyaan atau membutuhkan bantuan, jangan ragu untuk membalas email ini. Kami siap membantu!',
  },
  vi: {
    subject: 'Hồ sơ dịch giả Intlayer của bạn đã được phê duyệt!',
    heading: 'Hồ sơ của bạn đã được **phê duyệt**!',
    body: 'Tin tuyệt vời! Hồ sơ dịch giả của bạn trên **Intlayer** đã được xem xét và phê duyệt. Bạn hiện đã được liệt kê trên marketplace và có thể bắt đầu nhận nhiệm vụ dịch thuật.',
    button: 'Đến trang tổng quan của bạn',
    footer:
      'Nếu bạn có bất kỳ câu hỏi nào hoặc cần hỗ trợ, hãy tự nhiên trả lời email này. Chúng tôi luôn sẵn sàng giúp đỡ!',
  },
  uk: {
    subject: 'Ваш профіль перекладача на Intlayer схвалено!',
    heading: 'Ваш профіль було **схвалено**!',
    greeting: 'Вітаємо, {username}!',
    body: 'Чудові новини! Ваш профіль перекладача на **Intlayer** було перевірено та схвалено. Тепер ви відображаєтесь на маркетплейсі та можете починати отримувати завдання на переклад.',
    button: 'Перейти до панелі керування',
    copyLink: 'або скопіюйте та вставте цей URL у браузер:',
    footer:
      'Якщо у вас є запитання або потрібна допомога, не соромтеся відповідати на цей лист. Ми тут, щоб допомогти!',
  },
  'he-IL': {
    subject: 'פרופיל המתרגם שלכם ב-Intlayer אושר!',
    heading: 'הפרופיל שלכם **אושר**!',
    body: 'חדשות טובות! פרופיל המתרגם שלכם ב-**Intlayer** נבדק ואושר. כעת אתם מופיעים בשוק ויכולים להתחיל לקבל משימות תרגום.',
    button: 'מעבר ללוח הבקרה',
    footer:
      'אם יש לכם שאלות או שאתם זקוקים לעזרה, אל תהססו להשיב להודעה זו. אנחנו כאן כדי לעזור!',
  },
};

/**
 * Localized subject of the reviewer approval email.
 *
 * @param locale - The recipient locale.
 */
export const getReviewerApprovedSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the reviewer approval email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createReviewerApprovedEmail = (locale?: Locale) => {
  const ReviewerApprovedEmail = ({
    username,
    dashboardLink,
  }: ReviewerApprovedEmailProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <ActionEmail
        locale={locale}
        copy={copy}
        username={username}
        actionUrl={dashboardLink}
      />
    );
  };

  ReviewerApprovedEmail.PreviewProps = {
    username: 'alanturing',
    dashboardLink: 'https://marketplace.intlayer.org/dashboard',
  } satisfies ReviewerApprovedEmailProps;

  return ReviewerApprovedEmail;
};

/** Preview of the react-email server. */
export default createReviewerApprovedEmail();
