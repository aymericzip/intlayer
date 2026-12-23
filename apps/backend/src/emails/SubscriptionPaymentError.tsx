import type { Locale } from '@intlayer/types/allLocales';
import {
  resolveLocaleCopy,
  resolveTransactionalCopy,
  type TransactionalCopies,
} from './components/emailCopy';
import {
  SubscriptionEmail,
  type SubscriptionEmailCopy,
} from './components/SubscriptionEmail';

export type SubscriptionPaymentErrorProps = {
  username: string; // The name of the user receiving the email
  email: string; // The email address of the user
  planName: string; // The name of the subscription plan
  organizationName: string; // The name of the organization
  errorDate: string; // The date the payment error occurred
  retryPaymentLink: string; // A link for the user to retry their payment
  billingLink?: string; // A link for the user to see their billing
};

const englishCopy: TransactionalCopies<SubscriptionEmailCopy>['en'] = {
  subject: 'There was an issue with your Intlayer subscription payment',
  preview: 'There was an issue with your {planName} subscription payment',
  heading: 'Payment Issue Detected',
  body: 'We encountered an issue processing your payment for the **{planName}** plan on **{errorDate}**. Please update your payment information to ensure continued access to your subscription.',
  organization: 'Organization: **{organizationName}**',
  button: 'Retry Payment',
  billing: 'See your billing',
};

const localeCopies: TransactionalCopies<SubscriptionEmailCopy> = {
  en: englishCopy,
  fr: {
    subject:
      "Un problème est survenu avec votre paiement pour l'abonnement Intlayer",
    preview:
      "Un problème est survenu avec votre paiement pour l'abonnement {planName}",
    heading: 'Problème de Paiement',
    body: 'Nous avons rencontré un problème lors du traitement de votre paiement pour le plan **{planName}** le **{errorDate}**. Veuillez mettre à jour vos informations de paiement pour garantir un accès continu à votre abonnement.',
    organization: 'Organisation : **{organizationName}**',
    button: 'Réessayer le Paiement',
    billing: 'Voir votre facturation',
  },
  es: {
    subject: 'Hubo un problema con el pago de tu suscripción de Intlayer',
    preview: 'Hubo un problema con el pago de tu suscripción {planName}',
    heading: 'Problema de Pago',
    body: 'Hubo un problema al procesar tu pago para el plan **{planName}** el **{errorDate}**. Por favor, actualiza tu información de pago para garantizar el acceso continuo a tu suscripción.',
    organization: 'Organización : **{organizationName}**',
    button: 'Reintentar el Pago',
    billing: 'Ver tu facturación',
  },
  ru: {
    subject: 'Возникла проблема с оплатой подписки Intlayer',
    preview: 'Возникла проблема с оплатой вашей подписки на {planName}',
    heading: 'Обнаружена проблема с оплатой',
    body: 'При обработке вашего платежа за тарифный план **{planName}** от **{errorDate}** возникла проблема. Пожалуйста, обновите свою платежную информацию, чтобы обеспечить непрерывный доступ к вашей подписке.',
    organization: 'Организация: **{organizationName}**',
    button: 'Повторить попытку оплаты',
    billing: 'Посмотреть счета и платежи',
  },
  ja: {
    subject: 'Intlayerサブスクリプションの支払いに問題が発生しました',
    preview: '{planName}のサブスクリプション支払いに問題が発生しました',
    heading: '支払いの問題が検出されました',
    body: '**{errorDate}**に行われた**{planName}**プランのお支払い処理中に問題が発生しました。サブスクリプションへのアクセスを継続するために、お支払い情報を更新してください。',
    organization: '組織: **{organizationName}**',
    button: '支払いを再試行する',
    billing: '請求情報を見る',
  },
  ko: {
    subject: 'Intlayer 구독 결제 중 문제가 발생했습니다',
    preview: '{planName} 구독 결제에 문제가 발생했습니다',
    heading: '결제 문제 발생',
    body: '**{errorDate}**에 귀하의 **{planName}** 플랜 결제를 처리하는 도중 문제가 발생했습니다. 구독을 계속 유지하시려면 결제 정보를 업데이트해 주세요.',
    organization: '조직: **{organizationName}**',
    button: '결제 재시도하기',
    billing: '결제 정보 보기',
  },
  zh: {
    subject: '您的 Intlayer 订阅付款出现问题',
    preview: '您的 {planName} 订阅支付出现问题',
    heading: '检测到支付问题',
    body: '我们在处理您 **{errorDate}** 的 **{planName}** 计划支付时遇到问题。请更新您的支付信息， 以确保能够持续访问您的订阅。',
    organization: '组织：**{organizationName}**',
    button: '重试支付',
    billing: '查看账单',
  },
  de: {
    subject: 'Es gab ein Problem mit Ihrer Intlayer-Abonnementzahlung',
    preview:
      'Es gab ein Problem mit Ihrer Zahlung für das {planName}-Abonnement',
    heading: 'Zahlungsproblem erkannt',
    body: 'beim Verarbeiten Ihrer Zahlung für den **{planName}**-Plan am **{errorDate}** ist ein Problem aufgetreten. Bitte aktualisieren Sie Ihre Zahlungsinformationen, um den fortlaufenden Zugriff auf Ihr Abonnement zu gewährleisten.',
    organization: 'Organisation: **{organizationName}**',
    button: 'Zahlung erneut versuchen',
    billing: 'Abrechnung ansehen',
  },
  ar: {
    subject: 'كانت هناك مشكلة في دفع اشتراك Intlayer الخاص بك',
    preview: 'كانت هناك مشكلة في دفع اشتراكك في {planName}',
    heading: 'تم اكتشاف مشكلة في الدفع',
    body: 'لقد واجهنا مشكلة في معالجة دفعتك لخطة **{planName}** بتاريخ **{errorDate}**. يرجى تحديث معلومات الدفع الخاصة بك لضمان استمرار الوصول إلى اشتراكك.',
    organization: 'المنظمة: **{organizationName}**',
    button: 'إعادة محاولة الدفع',
    billing: 'عرض الفوترة',
  },
  it: {
    subject: "C'è stato un problema con il pagamento dell'abbonamento Intlayer",
    preview:
      'Si è verificato un problema con il pagamento del tuo abbonamento {planName}',
    heading: 'Problema di Pagamento Rilevato',
    body: "Abbiamo riscontrato un problema durante l'elaborazione del tuo pagamento per il piano **{planName}** il **{errorDate}**. Aggiorna le tue informazioni di pagamento per garantire l'accesso continuo al tuo abbonamento.",
    organization: 'Organizzazione: **{organizationName}**',
    button: 'Riprova il Pagamento',
    billing: 'Vedi la fatturazione',
  },
  'en-GB': {
    ...englishCopy,
    organization: 'Organisation: **{organizationName}**',
  },
  pt: {
    subject: 'Houve um problema com o pagamento da sua assinatura Intlayer',
    preview: 'Houve um problema com o pagamento da sua assinatura {planName}',
    heading: 'Problema de Pagamento Detetado',
    body: 'Encontramos um problema ao processar o seu pagamento para o plano **{planName}** em **{errorDate}**. Por favor, atualize as suas informações de pagamento para garantir o acesso contínuo à sua assinatura.',
    organization: 'Organização: **{organizationName}**',
    button: 'Repetir Pagamento',
    billing: 'Ver o seu faturamento',
  },
  hi: {
    subject: 'आपकी Intlayer सदस्यता के भुगतान में कोई समस्या थी',
    preview: 'आपकी {planName} सदस्यता के भुगतान में समस्या आई थी',
    heading: 'भुगतान समस्या का पता चला',
    body: 'हमें **{errorDate}** को आपके **{planName}** प्लान के भुगतान को संसाधित करने में एक समस्या आई। अपनी सदस्यता तक निरंतर पहुँच सुनिश्चित करने के लिए कृपया अपनी भुगतान जानकारी अपडेट करें।',
    organization: 'संगठन: **{organizationName}**',
    button: 'भुगतान पुनः प्रयास करें',
    billing: 'अपनी बिलिंग देखें',
  },
  tr: {
    subject: 'Intlayer abonelik ödemenizde bir sorun oluştu',
    preview: '{planName} abonelik ödemenizde bir sorun oluştu',
    heading: 'Ödeme Sorunu Tespit Edildi',
    body: '**{errorDate}** tarihinde **{planName}** planı için ödemenizi işleme koyarken bir sorunla karşılaştık. Aboneliğinize kesintisiz erişim sağlamak için lütfen ödeme bilgilerinizi güncelleyin.',
    organization: 'Kuruluş: **{organizationName}**',
    button: 'Ödemeyi Tekrar Dene',
    billing: 'Faturalandırmanızı görüntüleyin',
  },
  pl: {
    subject: 'Wystąpił problem z płatnością za subskrypcję Intlayer',
    preview: 'Wystąpił problem z płatnością za Twoją subskrypcję {planName}',
    heading: 'Wykryto Problem z Płatnością',
    body: 'Napotkaliśmy problem podczas przetwarzania płatności za plan **{planName}** w dniu **{errorDate}**. Zaktualizuj swoje dane płatnicze, aby zapewnić nieprzerwany dostęp do subskrypcji.',
    organization: 'Organizacja: **{organizationName}**',
    button: 'Ponów Płatność',
    billing: 'Zobacz swoje rozliczenia',
  },
  id: {
    subject: 'Terjadi masalah dengan pembayaran langganan Intlayer Anda',
    preview: 'Ada masalah dengan pembayaran langganan {planName} Anda',
    heading: 'Masalah Pembayaran Terdeteksi',
    body: 'Kami mengalami masalah saat memproses pembayaran Anda untuk paket **{planName}** pada **{errorDate}**. Harap perbarui informasi pembayaran Anda untuk memastikan akses berlanjut ke langganan Anda.',
    organization: 'Organisasi: **{organizationName}**',
    button: 'Coba Lagi Pembayaran',
    billing: 'Lihat tagihan Anda',
  },
  vi: {
    subject:
      'Đã xảy ra vấn đề với việc thanh toán gói thuê bao Intlayer của bạn',
    preview: 'Đã xảy ra vấn đề với thanh toán gói thuê bao {planName} của bạn',
    heading: 'Phát Hiện Vấn Đề Thanh Toán',
    body: 'Chúng tôi đã gặp sự cố khi xử lý thanh toán của bạn cho gói **{planName}** vào ngày **{errorDate}**. Vui lòng cập nhật thông tin thanh toán của bạn để đảm bảo quyền truy cập liên tục vào gói thuê bao của bạn.',
    organization: 'Tổ chức: **{organizationName}**',
    button: 'Thử lại Thanh toán',
    billing: 'Xem thông tin thanh toán của bạn',
  },
  uk: {
    subject: 'Виникла проблема з оплатою підписки Intlayer',
    preview: 'Виникла проблема з оплатою вашої підписки на {planName}',
    heading: 'Виявлено проблему з оплатою',
    body: 'Ми зіткнулися з проблемою під час обробки вашого платежу за тарифний план **{planName}** від **{errorDate}**. Будь ласка, оновіть свою платіжну інформацію, щоб забезпечити безперервний доступ до вашої підписки.',
    organization: 'Організація: **{organizationName}**',
    button: 'Повторити спробу оплати',
    billing: 'Переглянути рахунки та платежі',
  },
  'he-IL': {
    subject: 'אירעה בעיה בתשלום המנוי שלכם ל-Intlayer',
    preview: 'אירעה בעיה בתשלום המנוי שלכם לתוכנית {planName}',
    heading: 'זוהתה בעיה בתשלום',
    body: 'נתקלנו בבעיה בעיבוד התשלום שלכם עבור תוכנית **{planName}** בתאריך **{errorDate}**. עדכנו את פרטי התשלום כדי להבטיח גישה רציפה למנוי שלכם.',
    organization: 'ארגון: **{organizationName}**',
    button: 'ניסיון תשלום חוזר',
    billing: 'צפייה בחיובים',
  },
};

/**
 * Localized subject of the payment failure email.
 *
 * @param locale - The recipient locale.
 */
export const getSubscriptionPaymentErrorSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the payment failure email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createSubscriptionPaymentErrorEmail = (locale?: Locale) => {
  const SubscriptionPaymentErrorEmail = ({
    username,
    planName,
    organizationName,
    errorDate,
    retryPaymentLink,
    billingLink,
  }: SubscriptionPaymentErrorProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <SubscriptionEmail
        locale={locale}
        copy={copy}
        paragraphs={[copy.body, copy.organization]}
        values={{ username, planName, organizationName, errorDate }}
        actionUrl={retryPaymentLink}
        billingUrl={billingLink}
      />
    );
  };

  SubscriptionPaymentErrorEmail.PreviewProps = {
    username: 'John Doe',
    email: 'john.doe@example.com',
    planName: 'Pro Plan',
    organizationName: 'My Organization',
    errorDate: 'November 18, 2024',
    retryPaymentLink: 'https://intlayer.org/retry-payment',
  } satisfies SubscriptionPaymentErrorProps;

  return SubscriptionPaymentErrorEmail;
};

/** Preview of the react-email server. */
export default createSubscriptionPaymentErrorEmail();
