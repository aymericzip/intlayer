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

export type SubscriptionPaymentSuccessProps = {
  username: string; // The name of the user receiving the email
  email: string; // The email address of the user
  planName: string; // The name of the subscription plan
  organizationName: string; // The name of the organization
  subscriptionStartDate: string; // The start date of the subscription
  manageSubscriptionLink: string; // A link for the user to manage their subscription
  billingLink?: string; // A link for the user to see their billing
};

type SubscriptionPaymentSuccessCopy = SubscriptionEmailCopy & {
  /** Supports the `{subscriptionStartDate}` placeholder. */
  startDate: string;
};

const englishCopy: TransactionalCopies<SubscriptionPaymentSuccessCopy>['en'] = {
  subject: 'Your payment for Intlayer subscription is confirmed',
  preview: 'Your payment for {planName} subscription is confirmed',
  heading: 'Payment Confirmed',
  body: 'Thank you for your payment! Your subscription to the **{planName}** plan is now active.',
  startDate: 'Start Date: **{subscriptionStartDate}**',
  organization: 'Organization: **{organizationName}**',
  button: 'Manage Your Subscription',
  billing: 'See your billing',
};

const localeCopies: TransactionalCopies<SubscriptionPaymentSuccessCopy> = {
  en: englishCopy,
  fr: {
    subject: "Votre paiement pour l'abonnement Intlayer est confirmé",
    preview: "Votre paiement pour l'abonnement {planName} est confirmé",
    heading: 'Paiement Confirmé',
    body: 'Merci pour votre paiement ! Votre abonnement au plan **{planName}** est maintenant actif.',
    startDate: 'Date de début : **{subscriptionStartDate}**',
    organization: 'Organisation : **{organizationName}**',
    button: 'Gérer votre abonnement',
    billing: 'Voir votre facturation',
  },
  es: {
    subject: 'Tu pago por la suscripción de Intlayer ha sido confirmado',
    preview: 'Tu pago por la suscripción {planName} ha sido confirmado',
    heading: 'Pago Confirmado',
    body: '¡Gracias por tu pago! Tu suscripción al plan **{planName}** ya está activa.',
    startDate: 'Fecha de inicio: **{subscriptionStartDate}**',
    organization: 'Organización: **{organizationName}**',
    button: 'Gestionar tu suscripción',
    billing: 'Ver tu facturación',
  },
  ru: {
    subject: 'Ваш платеж за подписку Intlayer подтвержден',
    preview: 'Ваш платеж за подписку на {planName} подтвержден',
    heading: 'Платеж подтвержден',
    body: 'Спасибо за оплату! Ваша подписка на тарифный план **{planName}** теперь активна.',
    startDate: 'Дата начала: **{subscriptionStartDate}**',
    organization: 'Организация: **{organizationName}**',
    button: 'Управление подпиской',
    billing: 'Посмотреть счета и платежи',
  },
  ja: {
    subject: 'Intlayerサブスクリプションの支払いが確認されました',
    preview: '{planName}のサブスクリプション支払いが確認されました',
    heading: 'お支払いが確認されました',
    body: 'お支払いいありがとうございました！あなたの**{planName}**プランのサブスクリプションが有効になりました。',
    startDate: '開始日: **{subscriptionStartDate}**',
    organization: '組織: **{organizationName}**',
    button: 'サブスクリプションを管理する',
    billing: '請求情報を見る',
  },
  ko: {
    subject: 'Intlayer 구독 결제가 완료되었습니다',
    preview: '{planName} 구독 결제가 확인되었습니다',
    heading: '결제 확인됨',
    body: '결제해 주셔서 감사합니다! 귀하의 **{planName}** 플랜 구독이 이제 활성화되었습니다.',
    startDate: '시작일: **{subscriptionStartDate}**',
    organization: '조직: **{organizationName}**',
    button: '구독 관리하기',
    billing: '결제 정보 보기',
  },
  zh: {
    subject: '您的 Intlayer 订阅付款已确认',
    preview: '您的 {planName} 订阅支付已确认',
    heading: '支付已确认',
    body: '感谢您的支付！您的 **{planName}** 计划订阅现已激活。',
    startDate: '开始日期：**{subscriptionStartDate}**',
    organization: '组织：**{organizationName}**',
    button: '管理您的订阅',
    billing: '查看账单',
  },
  de: {
    subject: 'Ihre Zahlung für das Intlayer-Abonnement wurde bestätigt',
    preview: 'Ihre Zahlung für das {planName}-Abonnement wurde bestätigt',
    heading: 'Zahlung bestätigt',
    body: 'vielen Dank für Ihre Zahlung! Ihr Abonnement für den **{planName}**-Plan ist nun aktiv.',
    startDate: 'Startdatum: **{subscriptionStartDate}**',
    organization: 'Organisation: **{organizationName}**',
    button: 'Ihr Abonnement verwalten',
    billing: 'Abrechnung ansehen',
  },
  ar: {
    subject: 'تم تأكيد دفعك لاشتراك Intlayer',
    preview: 'تم تأكيد دفعتك لاشتراك {planName}',
    heading: 'تم تأكيد الدفع',
    body: 'شكراً لك على الدفع! اشتراكك في خطة **{planName}** أصبح نشطاً الآن.',
    startDate: 'تاريخ البدء: **{subscriptionStartDate}**',
    organization: 'المنظمة: **{organizationName}**',
    button: 'إدارة اشتراكك',
    billing: 'عرض الفوترة',
  },
  it: {
    subject: "Il tuo pagamento per l'abbonamento Intlayer è confermato",
    preview: "Il tuo pagamento per l'abbonamento {planName} è confermato",
    heading: 'Pagamento Confermato',
    body: 'Grazie per il tuo pagamento! Il tuo abbonamento al piano **{planName}** è ora attivo.',
    startDate: 'Data di inizio: **{subscriptionStartDate}**',
    organization: 'Organizzazione: **{organizationName}**',
    button: 'Gestisci il tuo abbonamento',
    billing: 'Vedi la fatturazione',
  },
  'en-GB': {
    ...englishCopy,
    organization: 'Organisation: **{organizationName}**',
  },
  pt: {
    subject: 'Seu pagamento para a assinatura Intlayer está confirmado',
    preview: 'Seu pagamento para a assinatura {planName} está confirmado',
    heading: 'Pagamento Confirmado',
    body: 'Obrigado pelo seu pagamento! Sua assinatura do plano **{planName}** está agora ativa.',
    startDate: 'Data de início: **{subscriptionStartDate}**',
    organization: 'Organização: **{organizationName}**',
    button: 'Gerencie sua assinatura',
    billing: 'Ver o seu faturamento',
  },
  hi: {
    subject: 'Intlayer सदस्यता के लिए आपका भुगतान पुष्ट हो गया है',
    preview: '{planName} सदस्यता के लिए आपका भुगतान पुष्ट हो गया है',
    heading: 'भुगतान पुष्ट',
    body: 'आपके भुगतान के लिए धन्यवाद! **{planName}** योजना की आपकी सदस्यता अब सक्रिय है।',
    startDate: 'प्रारंभ तिथि: **{subscriptionStartDate}**',
    organization: 'संगठन: **{organizationName}**',
    button: 'अपनी सदस्यता प्रबंधित करें',
    billing: 'अपनी बिलिंग देखें',
  },
  tr: {
    subject: 'Intlayer aboneliği için ödemeniz onaylandı',
    preview: '{planName} aboneliği için ödemeniz onaylandı',
    heading: 'Ödeme Onaylandı',
    body: 'Ödemeniz için teşekkür ederiz! **{planName}** planına olan aboneliğiniz artık aktif.',
    startDate: 'Başlangıç Tarihi: **{subscriptionStartDate}**',
    organization: 'Kuruluş: **{organizationName}**',
    button: 'Aboneliğinizi Yönetin',
    billing: 'Faturalandırmanızı görüntüleyin',
  },
  pl: {
    subject: 'Twoja płatność za subskrypcję Intlayer została potwierdzona',
    preview: 'Twoja płatność za subskrypcję {planName} została potwierdzona',
    heading: 'Płatność Potwierdzona',
    body: 'Dziękujemy za płatność! Twoja subskrypcja planu **{planName}** jest teraz aktywna.',
    startDate: 'Data rozpoczęcia: **{subscriptionStartDate}**',
    organization: 'Organizacja: **{organizationName}**',
    button: 'Zarządzaj swoją subskrypcją',
    billing: 'Zobacz swoje rozliczenia',
  },
  id: {
    subject: 'Pembayaran Anda untuk langganan Intlayer telah dikonfirmasi',
    preview: 'Pembayaran Anda untuk langganan {planName} telah dikonfirmasi',
    heading: 'Pembayaran Dikonfirmasi',
    body: 'Terima kasih atas pembayaran Anda! Langganan Anda ke paket **{planName}** sekarang sudah aktif.',
    startDate: 'Tanggal Mulai: **{subscriptionStartDate}**',
    organization: 'Organisasi: **{organizationName}**',
    button: 'Kelola Langganan Anda',
    billing: 'Lihat tagihan Anda',
  },
  vi: {
    subject: 'Thanh toán cho gói thuê bao Intlayer của bạn đã được xác nhận',
    preview: 'Thanh toán cho gói thuê bao {planName} của bạn đã được xác nhận',
    heading: 'Thanh Toán Đã Được Xác Nhận',
    body: 'Cảm ơn bạn đã thanh toán! Gói thuê bao **{planName}** của bạn hiện đã được kích hoạt.',
    startDate: 'Ngày bắt đầu: **{subscriptionStartDate}**',
    organization: 'Tổ chức: **{organizationName}**',
    button: 'Quản lý gói thuê bao của bạn',
    billing: 'Xem thông tin thanh toán của bạn',
  },
  uk: {
    subject: 'Ваш платіж за підписку Intlayer підтверджено',
    preview: 'Ваш платіж за підписку на {planName} підтверджено',
    heading: 'Платіж підтверджено',
    body: 'Дякуємо за оплату! Ваша підписка на тарифний план **{planName}** тепер активна.',
    startDate: 'Дата початку: **{subscriptionStartDate}**',
    organization: 'Організація: **{organizationName}**',
    button: 'Керувати підпискою',
    billing: 'Переглянути рахунки та платежі',
  },
  'he-IL': {
    subject: 'התשלום עבור המנוי שלכם ל-Intlayer אושר',
    preview: 'התשלום שלכם עבור המנוי לתוכנית {planName} אושר',
    heading: 'התשלום אושר',
    body: 'תודה על התשלום! המנוי שלכם לתוכנית **{planName}** פעיל כעת.',
    startDate: 'תאריך התחלה: **{subscriptionStartDate}**',
    organization: 'ארגון: **{organizationName}**',
    button: 'ניהול המנוי',
    billing: 'צפייה בחיובים',
  },
};

/**
 * Localized subject of the payment confirmation email.
 *
 * @param locale - The recipient locale.
 */
export const getSubscriptionPaymentSuccessSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the payment confirmation email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createSubscriptionPaymentSuccessEmail = (locale?: Locale) => {
  const SubscriptionPaymentSuccessEmail = ({
    username,
    planName,
    organizationName,
    subscriptionStartDate,
    manageSubscriptionLink,
    billingLink,
  }: SubscriptionPaymentSuccessProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <SubscriptionEmail
        locale={locale}
        copy={copy}
        paragraphs={[copy.body, copy.startDate, copy.organization]}
        values={{ username, planName, organizationName, subscriptionStartDate }}
        actionUrl={manageSubscriptionLink}
        billingUrl={billingLink}
      />
    );
  };

  SubscriptionPaymentSuccessEmail.PreviewProps = {
    username: 'John Doe',
    email: 'john.doe@example.com',
    planName: 'Pro Plan',
    organizationName: 'My Organization',
    subscriptionStartDate: 'November 20, 2024',
    manageSubscriptionLink: 'https://intlayer.org/manage-subscription',
  } satisfies SubscriptionPaymentSuccessProps;

  return SubscriptionPaymentSuccessEmail;
};

/** Preview of the react-email server. */
export default createSubscriptionPaymentSuccessEmail();
