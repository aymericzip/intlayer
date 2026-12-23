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

export type SubscriptionPaymentCancellationProps = {
  username: string; // The name of the user receiving the email
  email: string; // The email address of the user
  planName: string; // The name of the subscription plan
  organizationName: string; // The name of the organization
  cancellationDate: string; // The date when the subscription will end
  reactivateLink: string; // A link for the user to reactivate their subscription
  billingLink?: string; // A link for the user to see their billing
};

const englishCopy: TransactionalCopies<SubscriptionEmailCopy>['en'] = {
  subject: 'Your Intlayer subscription has been canceled',
  preview: 'Your {planName} subscription has been canceled',
  heading: 'Subscription Canceled',
  body: 'We’re sorry to see you go! Your subscription to the **{planName}** plan has been canceled. You will still have access until **{cancellationDate}**.',
  organization: 'Organization: **{organizationName}**',
  button: 'Reactivate Your Subscription',
  billing: 'See your billing',
};

const localeCopies: TransactionalCopies<SubscriptionEmailCopy> = {
  en: englishCopy,
  fr: {
    subject: 'Votre abonnement Intlayer a été annulé',
    preview: 'Votre abonnement {planName} a été annulé',
    heading: 'Abonnement Annulé',
    body: "Nous sommes désolés de vous voir partir ! Votre abonnement au plan **{planName}** a été annulé. Vous aurez toujours accès jusqu'au **{cancellationDate}**.",
    organization: 'Organisation : **{organizationName}**',
    button: 'Réactiver votre abonnement',
    billing: 'Voir votre facturation',
  },
  es: {
    subject: 'Tu suscripción de Intlayer ha sido cancelada',
    preview: 'Tu suscripción {planName} ha sido cancelada',
    heading: 'Suscripción Cancelada',
    body: 'Lamentamos verte partir. Tu suscripción al plan **{planName}** ha sido cancelada. Tendrás acceso hasta **{cancellationDate}**.',
    organization: 'Organización : **{organizationName}**',
    button: 'Reactivar tu suscripción',
    billing: 'Ver tu facturación',
  },
  ru: {
    subject: 'Ваша подписка Intlayer была отменена',
    preview: 'Ваша подписка на {planName} была отменена',
    heading: 'Подписка отменена',
    body: 'Нам жаль, что вы уходите! Ваша подписка на тарифный план **{planName}** была отменена. У вас по-прежнему будет доступ до **{cancellationDate}**.',
    organization: 'Организация: **{organizationName}**',
    button: 'Возобновить подписку',
    billing: 'Посмотреть счета и платежи',
  },
  ja: {
    subject: 'Intlayerサブスクリプションがキャンセルされました',
    preview: '{planName}のサブスクリプションがキャンセルされました',
    heading: 'サブスクリプションがキャンセルされました',
    body: 'ご利用ありがとうございました。あなたの**{planName}**プランのサブスクリプションがキャンセルされました。**{cancellationDate}**まで引き続きご利用いただけます。',
    organization: '組織: **{organizationName}**',
    button: 'サブスクリプションを再開する',
    billing: '請求情報を見る',
  },
  ko: {
    subject: 'Intlayer 구독이 취소되었습니다',
    preview: '{planName} 구독이 취소되었습니다',
    heading: '구독이 취소되었습니다',
    body: '함께해주셔서 감사했습니다! 귀하의 **{planName}** 플랜 구독이 취소되었습니다. **{cancellationDate}**까지는 계속 이용하실 수 있습니다.',
    organization: '조직: **{organizationName}**',
    button: '구독 재활성화하기',
    billing: '결제 정보 보기',
  },
  zh: {
    subject: '您的 Intlayer 订阅已取消',
    preview: '您的 {planName} 订阅已取消',
    heading: '订阅已取消',
    body: '很遗憾看到您离开！您的 **{planName}** 计划订阅已取消。在 **{cancellationDate}** 之前，您仍可访问相关服务。',
    organization: '组织：**{organizationName}**',
    button: '重新激活您的订阅',
    billing: '查看账单',
  },
  de: {
    subject: 'Ihr Intlayer-Abonnement wurde gekündigt',
    preview: 'Ihr {planName}-Abonnement wurde gekündigt',
    heading: 'Abonnement gekündigt',
    body: 'wir bedauern, dass Sie uns verlassen! Ihr Abonnement für den **{planName}**-Plan wurde gekündigt. Sie haben noch bis zum **{cancellationDate}** Zugriff.',
    organization: 'Organisation: **{organizationName}**',
    button: 'Ihr Abonnement reaktivieren',
    billing: 'Abrechnung ansehen',
  },
  ar: {
    subject: 'تم إلغاء اشتراك Intlayer الخاص بك',
    preview: 'تم إلغاء اشتراكك في {planName}',
    heading: 'تم إلغاء الاشتراك',
    body: 'نحن ناسف لرحيلك! لقد تم إلغاء اشتراكك في خطة **{planName}**. سيظل بإمكانك الوصول حتى تاريخ **{cancellationDate}**.',
    organization: 'المنظمة: **{organizationName}**',
    button: 'إعادة تفعيل اشتراكك',
    billing: 'عرض الفوترة',
  },
  it: {
    subject: 'Il tuo abbonamento Intlayer è stato annullato',
    preview: 'Il tuo abbonamento {planName} è stato annullato',
    heading: 'Abbonamento Annullato',
    body: 'Ci dispiace vederti andare via! Il tuo abbonamento al piano **{planName}** è stato annullato. Avrai ancora accesso fino al **{cancellationDate}**.',
    organization: 'Organizzazione: **{organizationName}**',
    button: 'Riattiva il tuo abbonamento',
    billing: 'Vedi la fatturazione',
  },
  'en-GB': {
    ...englishCopy,
    subject: 'Your Intlayer subscription has been cancelled',
    preview: 'Your {planName} subscription has been cancelled',
    heading: 'Subscription Cancelled',
    body: 'We’re sorry to see you go! Your subscription to the **{planName}** plan has been cancelled. You will still have access until **{cancellationDate}**.',
    organization: 'Organisation: **{organizationName}**',
  },
  pt: {
    subject: 'Sua assinatura do Intlayer foi cancelada',
    preview: 'Sua assinatura {planName} foi cancelada',
    heading: 'Assinatura Cancelada',
    body: 'Lamentamos ver você partir! Sua assinatura do plano **{planName}** foi cancelada. Você ainda terá acesso até **{cancellationDate}**.',
    organization: 'Organização: **{organizationName}**',
    button: 'Reativar sua assinatura',
    billing: 'Ver o seu faturamento',
  },
  hi: {
    subject: 'आपकी Intlayer सदस्यता रद्द कर दी गई है',
    preview: 'आपकी {planName} सदस्यता रद्द कर दी गई है',
    heading: 'सदस्यता रद्द कर दी गई',
    body: 'हमें आपको जाते हुए देखकर दुख हो रहा है! आपकी **{planName}** योजना की सदस्यता रद्द कर दी गई है। आपके पास अभी भी **{cancellationDate}** तक पहुँच होगी।',
    organization: 'संगठन: **{organizationName}**',
    button: 'अपनी सदस्यता को फिर से सक्रिय करें',
    billing: 'अपनी बिलिंग देखें',
  },
  tr: {
    subject: 'Intlayer aboneliğiniz iptal edildi',
    preview: '{planName} aboneliğiniz iptal edildi',
    heading: 'Abonelik İptal Edildi',
    body: 'Ayrıldığınız için üzgünüz! **{planName}** planına olan aboneliğiniz iptal edildi. **{cancellationDate}** tarihine kadar erişiminiz devam edecektir.',
    organization: 'Kuruluş: **{organizationName}**',
    button: 'Aboneliğinizi Yeniden Etkinleştirin',
    billing: 'Faturalandırmanızı görüntüleyin',
  },
  pl: {
    subject: 'Twoja subskrypcja Intlayer została anulowana',
    preview: 'Twoja subskrypcja {planName} została anulowana',
    heading: 'Subskrypcja Anulowana',
    body: 'Przykro nam, że odchodzisz! Twoja subskrypcja planu **{planName}** została anulowana. Nadal będziesz mieć dostęp do **{cancellationDate}**.',
    organization: 'Organizacja: **{organizationName}**',
    button: 'Reaktywuj swoją subskrypcję',
    billing: 'Zobacz swoje rozliczenia',
  },
  id: {
    subject: 'Langganan Intlayer Anda telah dibatalkan',
    preview: 'Langganan {planName} Anda telah dibatalkan',
    heading: 'Langganan Dibatalkan',
    body: 'Kami sedih melihat Anda pergi! Langganan Anda ke paket **{planName}** telah dibatalkan. Anda masih akan memiliki akses hingga **{cancellationDate}**.',
    organization: 'Organisasi: **{organizationName}**',
    button: 'Aktifkan Kembali Langganan Anda',
    billing: 'Lihat tagihan Anda',
  },
  vi: {
    subject: 'Gói thuê bao Intlayer của bạn đã bị hủy',
    preview: 'Gói thuê bao {planName} của bạn đã bị hủy',
    heading: 'Thuê Bao Đã Bị Hủy',
    body: 'Chúng tôi rất tiếc khi thấy bạn rời đi! Gói thuê bao **{planName}** của bạn đã bị hủy. Bạn vẫn sẽ có quyền truy cập cho đến ngày **{cancellationDate}**.',
    organization: 'Tổ chức: **{organizationName}**',
    button: 'Kích hoạt lại gói thuê bao của bạn',
    billing: 'Xem thông tin thanh toán của bạn',
  },
  uk: {
    subject: 'Вашу підписку Intlayer скасовано',
    preview: 'Вашу підписку на {planName} скасовано',
    heading: 'Підписку скасовано',
    body: 'Нам шкода, що ви йдете! Вашу підписку на тарифний план **{planName}** скасовано. У вас все ще буде доступ до **{cancellationDate}**.',
    organization: 'Організація: **{organizationName}**',
    button: 'Відновити підписку',
    billing: 'Переглянути рахунки та платежі',
  },
  'he-IL': {
    subject: 'המנוי שלכם ל-Intlayer בוטל',
    preview: 'המנוי שלכם לתוכנית {planName} בוטל',
    heading: 'המנוי בוטל',
    body: 'מצטערים לראות אתכם עוזבים! המנוי שלכם לתוכנית **{planName}** בוטל. הגישה שלכם תישאר פעילה עד **{cancellationDate}**.',
    organization: 'ארגון: **{organizationName}**',
    button: 'הפעלה מחדש של המנוי',
    billing: 'צפייה בחיובים',
  },
};

/**
 * Localized subject of the subscription cancellation email.
 *
 * @param locale - The recipient locale.
 */
export const getSubscriptionPaymentCancellationSubject = (
  locale?: Locale
): string => resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the subscription cancellation email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createSubscriptionPaymentCancellationEmail = (locale?: Locale) => {
  const SubscriptionPaymentCancellationEmail = ({
    username,
    planName,
    organizationName,
    cancellationDate,
    reactivateLink,
    billingLink,
  }: SubscriptionPaymentCancellationProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <SubscriptionEmail
        locale={locale}
        copy={copy}
        paragraphs={[copy.body, copy.organization]}
        values={{ username, planName, organizationName, cancellationDate }}
        actionUrl={reactivateLink}
        billingUrl={billingLink}
      />
    );
  };

  SubscriptionPaymentCancellationEmail.PreviewProps = {
    username: 'John Doe',
    email: 'john.doe@example.com',
    planName: 'Pro Plan',
    organizationName: 'My Organization',
    cancellationDate: 'November 30, 2024',
    reactivateLink: 'https://intlayer.org/reactivate-subscription',
  } satisfies SubscriptionPaymentCancellationProps;

  return SubscriptionPaymentCancellationEmail;
};

/** Preview of the react-email server. */
export default createSubscriptionPaymentCancellationEmail();
