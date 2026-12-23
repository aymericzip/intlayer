import type { Locale } from '@intlayer/types/allLocales';
import {
  type EmailLocale,
  renderCopy,
  resolveLocaleCopy,
  fillPlaceholders,
} from './components/emailCopy';
import {
  EmailButton,
  EmailFooter,
  EmailLayout,
  EmailText,
} from './components/EmailLayout';

export type MissionRequestedClientEmailProps = {
  clientUsername: string;
  reviewerName: string;
  missionLink: string;
};

type MissionRequestedClientCopy = {
  /** Supports the `{reviewerName}` placeholder. */
  preview: string;
  heading: string;
  /** Supports the `{username}` placeholder. */
  greeting: string;
  /** Supports the `{reviewerName}` placeholder. */
  body: string;
  tracking: string;
  button: string;
  footer: string;
};

const englishCopy: MissionRequestedClientCopy = {
  preview: 'Your request to {reviewerName} has been sent',
  heading: 'Your request has been **sent**',
  greeting: 'Hello {username},',
  body: 'Your contact request to **{reviewerName}** has been successfully sent. They will review your project details and get back to you with a custom offer.',
  tracking:
    'You can track the status of your request and communicate directly with the reviewer from your dashboard.',
  button: 'View your request',
  footer:
    'Intlayer connects you with professional reviewers. The final price will be agreed directly between you and the reviewer.',
};

const localeCopies: Record<EmailLocale, MissionRequestedClientCopy> = {
  en: englishCopy,
  fr: {
    preview: 'Votre demande à {reviewerName} a été envoyée',
    heading: 'Votre demande a été **envoyée**',
    greeting: 'Bonjour {username},',
    body: 'Votre demande de contact à **{reviewerName}** a bien été envoyée. Il/elle va examiner les détails de votre projet et vous recontacter avec une offre personnalisée.',
    tracking:
      "Vous pouvez suivre l'état de votre demande et communiquer directement avec le traducteur depuis votre tableau de bord.",
    button: 'Voir ma demande',
    footer:
      'Intlayer vous met en relation avec des traducteurs professionnels. Le prix final sera convenu directement entre vous et le traducteur.',
  },
  es: {
    preview: 'Tu solicitud a {reviewerName} ha sido enviada',
    heading: 'Tu solicitud ha sido **enviada**',
    greeting: 'Hola {username},',
    body: 'Tu solicitud de contacto a **{reviewerName}** ha sido enviada con éxito. Revisará los detalles de tu proyecto y te responderá con una oferta personalizada.',
    tracking:
      'Puedes seguir el estado de tu solicitud y comunicarte directamente con el revisor desde tu panel.',
    button: 'Ver mi solicitud',
    footer:
      'Intlayer te conecta con revisores profesionales. El precio final se acordará directamente entre tú y el revisor.',
  },
  'en-GB': englishCopy,
  ru: {
    preview: 'Ваш запрос для {reviewerName} отправлен',
    heading: 'Ваш запрос **отправлен**',
    greeting: 'Здравствуйте, {username},',
    body: 'Ваш запрос для **{reviewerName}** успешно отправлен. Рецензент изучит детали вашего проекта и вернётся к вам с индивидуальным предложением.',
    tracking:
      'Вы можете следить за статусом запроса и общаться с рецензентом напрямую в своей панели управления.',
    button: 'Посмотреть запрос',
    footer:
      'Intlayer помогает найти профессиональных рецензентов. Окончательную цену вы согласуете напрямую с рецензентом.',
  },
  ja: {
    preview: '{reviewerName}さんへのリクエストが送信されました',
    heading: 'リクエストが**送信されました**',
    greeting: '{username}様、こんにちは。',
    body: '**{reviewerName}**さんへのお問い合わせリクエストが送信されました。プロジェクトの詳細を確認のうえ、個別のオファーをお送りします。',
    tracking:
      'リクエストの状況確認やレビュアーとの直接のやり取りは、ダッシュボードから行えます。',
    button: 'リクエストを見る',
    footer:
      'Intlayerはプロのレビュアーをご紹介します。最終的な価格は、お客様とレビュアーの間で直接取り決めていただきます。',
  },
  ko: {
    preview: '{reviewerName}님에게 요청이 전송되었습니다',
    heading: '요청이 **전송되었습니다**',
    greeting: '안녕하세요 {username}님,',
    body: '**{reviewerName}**님에게 문의 요청이 성공적으로 전송되었습니다. 프로젝트 세부 정보를 검토한 후 맞춤 제안을 보내 드릴 예정입니다.',
    tracking:
      '대시보드에서 요청 상태를 확인하고 리뷰어와 직접 소통할 수 있습니다.',
    button: '요청 보기',
    footer:
      'Intlayer는 전문 리뷰어와 연결해 드립니다. 최종 가격은 리뷰어와 직접 합의하게 됩니다.',
  },
  zh: {
    preview: '您发送给 {reviewerName} 的请求已发送',
    heading: '您的请求**已发送**',
    greeting: '{username}，您好！',
    body: '您发送给 **{reviewerName}** 的联系请求已成功发送。对方将查看您的项目详情，并向您提供定制报价。',
    tracking: '您可以在控制台中跟踪请求状态，并直接与审校人员沟通。',
    button: '查看我的请求',
    footer: 'Intlayer 为您联系专业审校人员。最终价格由您与审校人员直接商定。',
  },
  de: {
    preview: 'Ihre Anfrage an {reviewerName} wurde gesendet',
    heading: 'Ihre Anfrage wurde **gesendet**',
    greeting: 'Hallo {username},',
    body: 'Ihre Kontaktanfrage an **{reviewerName}** wurde erfolgreich gesendet. Ihre Projektdetails werden geprüft und Sie erhalten ein individuelles Angebot.',
    tracking:
      'In Ihrem Dashboard können Sie den Status Ihrer Anfrage verfolgen und direkt mit dem Reviewer kommunizieren.',
    button: 'Anfrage ansehen',
    footer:
      'Intlayer bringt Sie mit professionellen Reviewern zusammen. Den endgültigen Preis vereinbaren Sie direkt mit dem Reviewer.',
  },
  ar: {
    preview: 'تم إرسال طلبك إلى {reviewerName}',
    heading: 'تم **إرسال** طلبك',
    greeting: 'أهلاً {username}،',
    body: 'تم إرسال طلب التواصل إلى **{reviewerName}** بنجاح. ستتم مراجعة تفاصيل مشروعك ثم ستتلقى عرضًا مخصصًا.',
    tracking:
      'يمكنك متابعة حالة طلبك والتواصل مباشرة مع المراجع من لوحة التحكم.',
    button: 'عرض الطلب',
    footer:
      'تصلك Intlayer بمراجعين محترفين. يتم الاتفاق على السعر النهائي مباشرة بينك وبين المراجع.',
  },
  it: {
    preview: 'La tua richiesta a {reviewerName} è stata inviata',
    heading: 'La tua richiesta è stata **inviata**',
    greeting: 'Ciao {username},',
    body: 'La tua richiesta di contatto a **{reviewerName}** è stata inviata correttamente. Esaminerà i dettagli del tuo progetto e ti risponderà con un’offerta personalizzata.',
    tracking:
      'Puoi seguire lo stato della richiesta e comunicare direttamente con il revisore dalla tua dashboard.',
    button: 'Vedi la richiesta',
    footer:
      'Intlayer ti mette in contatto con revisori professionisti. Il prezzo finale sarà concordato direttamente tra te e il revisore.',
  },
  pt: {
    preview: 'Sua solicitação para {reviewerName} foi enviada',
    heading: 'Sua solicitação foi **enviada**',
    greeting: 'Olá {username},',
    body: 'Sua solicitação de contato para **{reviewerName}** foi enviada com sucesso. Os detalhes do seu projeto serão analisados e você receberá uma oferta personalizada.',
    tracking:
      'Você pode acompanhar o status da solicitação e se comunicar diretamente com o revisor pelo seu painel.',
    button: 'Ver minha solicitação',
    footer:
      'A Intlayer conecta você a revisores profissionais. O preço final será combinado diretamente entre você e o revisor.',
  },
  hi: {
    preview: '{reviewerName} को आपका अनुरोध भेज दिया गया है',
    heading: 'आपका अनुरोध **भेज दिया गया** है',
    greeting: 'नमस्ते {username},',
    body: '**{reviewerName}** को आपका संपर्क अनुरोध सफलतापूर्वक भेज दिया गया है। वे आपके प्रोजेक्ट का विवरण देखकर आपको एक विशेष प्रस्ताव भेजेंगे।',
    tracking:
      'आप अपने डैशबोर्ड से अनुरोध की स्थिति देख सकते हैं और समीक्षक से सीधे बात कर सकते हैं।',
    button: 'अनुरोध देखें',
    footer:
      'Intlayer आपको पेशेवर समीक्षकों से जोड़ता है। अंतिम कीमत सीधे आपके और समीक्षक के बीच तय होगी।',
  },
  tr: {
    preview: '{reviewerName} için isteğiniz gönderildi',
    heading: 'İsteğiniz **gönderildi**',
    greeting: 'Merhaba {username},',
    body: '**{reviewerName}** için iletişim isteğiniz başarıyla gönderildi. Proje ayrıntılarınız incelenecek ve size özel bir teklif sunulacak.',
    tracking:
      'İsteğinizin durumunu kontrol panelinizden takip edebilir ve inceleyiciyle doğrudan iletişim kurabilirsiniz.',
    button: 'İsteği görüntüle',
    footer:
      'Intlayer sizi profesyonel inceleyicilerle buluşturur. Nihai fiyat doğrudan sizinle inceleyici arasında kararlaştırılır.',
  },
  pl: {
    preview: 'Twoje zgłoszenie do {reviewerName} zostało wysłane',
    heading: 'Twoje zgłoszenie zostało **wysłane**',
    greeting: 'Witaj {username},',
    body: 'Twoja prośba o kontakt do **{reviewerName}** została wysłana. Szczegóły projektu zostaną przeanalizowane i otrzymasz indywidualną ofertę.',
    tracking:
      'W panelu możesz śledzić status zgłoszenia i komunikować się bezpośrednio z recenzentem.',
    button: 'Zobacz zgłoszenie',
    footer:
      'Intlayer łączy Cię z profesjonalnymi recenzentami. Ostateczną cenę ustalasz bezpośrednio z recenzentem.',
  },
  id: {
    preview: 'Permintaan Anda kepada {reviewerName} telah dikirim',
    heading: 'Permintaan Anda telah **dikirim**',
    greeting: 'Halo {username},',
    body: 'Permintaan kontak Anda kepada **{reviewerName}** berhasil dikirim. Detail proyek Anda akan ditinjau dan Anda akan menerima penawaran khusus.',
    tracking:
      'Anda dapat memantau status permintaan dan berkomunikasi langsung dengan peninjau dari dasbor Anda.',
    button: 'Lihat permintaan',
    footer:
      'Intlayer menghubungkan Anda dengan peninjau profesional. Harga akhir disepakati langsung antara Anda dan peninjau.',
  },
  vi: {
    preview: 'Yêu cầu của bạn tới {reviewerName} đã được gửi',
    heading: 'Yêu cầu của bạn đã được **gửi**',
    greeting: 'Xin chào {username},',
    body: 'Yêu cầu liên hệ của bạn tới **{reviewerName}** đã được gửi thành công. Chi tiết dự án sẽ được xem xét và bạn sẽ nhận được một đề nghị riêng.',
    tracking:
      'Bạn có thể theo dõi trạng thái yêu cầu và trao đổi trực tiếp với người hiệu đính từ bảng điều khiển.',
    button: 'Xem yêu cầu',
    footer:
      'Intlayer kết nối bạn với những người hiệu đính chuyên nghiệp. Giá cuối cùng do bạn và người hiệu đính thỏa thuận trực tiếp.',
  },
  uk: {
    preview: 'Ваш запит до {reviewerName} надіслано',
    heading: 'Ваш запит **надіслано**',
    greeting: 'Вітаємо, {username},',
    body: 'Ваш запит до **{reviewerName}** успішно надіслано. Рецензент перегляне деталі вашого проєкту й повернеться до вас з індивідуальною пропозицією.',
    tracking:
      'Ви можете стежити за статусом запиту та спілкуватися з рецензентом безпосередньо у своїй панелі керування.',
    button: 'Переглянути запит',
    footer:
      'Intlayer допомагає знайти професійних рецензентів. Остаточну ціну ви узгоджуєте безпосередньо з рецензентом.',
  },
  'he-IL': {
    preview: 'הבקשה שלכם אל {reviewerName} נשלחה',
    heading: 'הבקשה שלכם **נשלחה**',
    greeting: 'שלום {username},',
    body: 'בקשת יצירת הקשר שלכם אל **{reviewerName}** נשלחה בהצלחה. פרטי הפרויקט ייבדקו ותקבלו הצעה מותאמת אישית.',
    tracking: 'אפשר לעקוב אחר מצב הבקשה ולתקשר ישירות עם הסוקר מלוח הבקרה.',
    button: 'צפייה בבקשה',
    footer:
      'Intlayer מחברת אתכם לסוקרים מקצועיים. המחיר הסופי נקבע ישירות ביניכם לבין הסוקר.',
  },
};

const localeSubjects: Record<EmailLocale, string> = {
  en: 'Your request has been sent — Intlayer',
  fr: 'Votre demande a été envoyée — Intlayer',
  es: 'Tu solicitud ha sido enviada — Intlayer',
  ru: 'Ваш запрос отправлен — Intlayer',
  ja: 'リクエストが送信されました — Intlayer',
  ko: '요청이 전송되었습니다 — Intlayer',
  zh: '您的请求已发送 — Intlayer',
  de: 'Ihre Anfrage wurde gesendet — Intlayer',
  ar: 'تم إرسال طلبك — Intlayer',
  it: 'La tua richiesta è stata inviata — Intlayer',
  'en-GB': 'Your request has been sent — Intlayer',
  pt: 'Sua solicitação foi enviada — Intlayer',
  hi: 'आपका अनुरोध भेज दिया गया — Intlayer',
  tr: 'İsteğiniz gönderildi — Intlayer',
  pl: 'Twoje zgłoszenie zostało wysłane — Intlayer',
  id: 'Permintaan Anda telah dikirim — Intlayer',
  vi: 'Yêu cầu của bạn đã được gửi — Intlayer',
  uk: 'Ваш запит надіслано — Intlayer',
  'he-IL': 'הבקשה שלכם נשלחה — Intlayer',
};

/**
 * Localized subject of the translation request confirmation email.
 *
 * @param locale - The recipient locale.
 */
export const getMissionRequestedClientSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeSubjects, locale);

/**
 * Builds the translation request confirmation email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createMissionRequestedClientEmail = (locale?: Locale) => {
  const MissionRequestedClientEmail = ({
    clientUsername,
    reviewerName,
    missionLink,
  }: MissionRequestedClientEmailProps) => {
    const copy = resolveLocaleCopy(localeCopies, locale);

    return (
      <EmailLayout
        locale={locale}
        previewText={fillPlaceholders(copy.preview, { reviewerName })}
        heading={renderCopy(copy.heading)}
      >
        <EmailText>
          {renderCopy(copy.greeting, { username: clientUsername })}
        </EmailText>
        <EmailText>{renderCopy(copy.body, { reviewerName })}</EmailText>
        <EmailText>{copy.tracking}</EmailText>
        <EmailButton href={missionLink}>{copy.button}</EmailButton>
        <EmailFooter>{copy.footer}</EmailFooter>
      </EmailLayout>
    );
  };

  MissionRequestedClientEmail.PreviewProps = {
    clientUsername: 'alanturing',
    reviewerName: 'Ada Lovelace',
    missionLink: 'https://marketplace.intlayer.org/missions/foo',
  } satisfies MissionRequestedClientEmailProps;

  return MissionRequestedClientEmail;
};

/** Preview of the react-email server. */
export default createMissionRequestedClientEmail();
