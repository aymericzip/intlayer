import type { Locale } from '@intlayer/types/allLocales';
import { ActionEmail, type ActionEmailCopy } from './components/ActionEmail';
import {
  resolveLocaleCopy,
  resolveTransactionalCopy,
  type TransactionalCopies,
} from './components/emailCopy';

export type MagicLinkEmailProps = {
  username: string;
  magicLink: string;
};

const englishCopy: TransactionalCopies<ActionEmailCopy>['en'] = {
  subject: 'Sign in to Intlayer',
  heading: 'Sign in to **Intlayer**',
  body: 'Click the button below to sign in to your **Intlayer** account. This link will expire in 10 minutes.',
  button: 'Sign In',
  footer:
    "This sign-in link was intended for {username}. If you did not request this link, you can safely ignore this email. If you are concerned about your account's safety, please reply to this email to get in touch with us.",
};

const localeCopies: TransactionalCopies<ActionEmailCopy> = {
  en: englishCopy,
  fr: {
    subject: 'Connectez-vous à Intlayer',
    heading: 'Connectez-vous à **Intlayer**',
    body: 'Cliquez sur le bouton ci-dessous pour vous connecter à votre compte **Intlayer**. Ce lien expirera dans 10 minutes.',
    button: 'Se connecter',
    footer:
      "Ce lien de connexion était destiné à {username}. Si vous n'avez pas demandé ce lien, vous pouvez ignorer cet email en toute sécurité. Si vous êtes préoccupé par la sécurité de votre compte, veuillez répondre à cet email pour nous contacter.",
  },
  es: {
    subject: 'Inicia sesión en Intlayer',
    heading: 'Inicia sesión en **Intlayer**',
    body: 'Haz clic en el botón de abajo para iniciar sesión en tu cuenta de **Intlayer**. Este enlace expirará en 10 minutos.',
    button: 'Iniciar Sesión',
    footer:
      'Este enlace de inicio de sesión estaba destinado a {username}. Si no solicitaste este enlace, puedes ignorar este correo de forma segura. Si estás preocupado por la seguridad de tu cuenta, por favor responde a este correo para ponerte en contacto con nosotros.',
  },
  ru: {
    subject: 'Войти в Intlayer',
    preview: 'Войдите в Intlayer',
    heading: 'Войдите в **Intlayer**',
    body: 'Нажмите кнопку ниже, чтобы войти в свой аккаунт **Intlayer**. Эта ссылка истечет через 10 минут.',
    button: 'Войти',
    footer:
      'Эта ссылка для входа предназначалась для {username}. Если вы не запрашивали эту ссылку, вы можете спокойно проигнорировать это письмо. Если вы обеспокоены безопасностью своего аккаунта, пожалуйста, ответьте на это письмо, чтобы связаться с нами.',
  },
  ja: {
    subject: 'Intlayerにサインイン',
    heading: '**Intlayer**にサインイン',
    body: '以下のボタンをクリックして、**Intlayer**アカウントにサインインしてください。このリンクの有効期限は10分間です。',
    button: 'サインイン',
    footer:
      'このサインインリンクは{username}様宛に送られました。もしこのリンクに心当たりがない場合は、このメールを無視してください。アカウントの安全性が気になる場合は、このメールに返信してご連絡ください。',
  },
  ko: {
    subject: 'Intlayer에 로그인하기',
    preview: 'Intlayer 로그인',
    heading: '**Intlayer** 로그인',
    body: '아래 버튼을 클릭하여 **Intlayer** 계정에 로그인하세요. 이 링크는 10분 후에 만료됩니다.',
    button: '로그인',
    footer:
      '이 로그인 링크는 {username}님을 위해 발송되었습니다. 만약 이 링크를 요청하지 않으셨다면 이 이메일을 무시하셔도 됩니다. 계정 보안이 걱정되신다면 이 이메일에 답장을 보내 저희에게 문의해 주세요.',
  },
  zh: {
    subject: '登录到 Intlayer',
    heading: '登录到 **Intlayer**',
    body: '点击下方按钮登录您的 **Intlayer** 账户。此链接将在 10 分钟后过期。',
    button: '登录',
    footer:
      '此登录链接旨在发送给 {username}。如果您未请求此链接，可以放心忽略此邮件。如果您担心账户安全，请回复此邮件与我们联系。',
  },
  de: {
    subject: 'Bei Intlayer anmelden',
    heading: 'Bei **Intlayer** anmelden',
    body: 'Klicken Sie auf die Schaltfläche unten, um sich bei Ihrem **Intlayer**-Konto anzumelden. Dieser Link läuft in 10 Minuten ab.',
    button: 'Anmelden',
    footer:
      'Dieser Anmelde-Link war für {username} gedacht. Wenn Sie diesen Link nicht angefordert haben, können Sie diese E-Mail sicher ignorieren. Wenn Sie Bedenken hinsichtlich der Sicherheit Ihres Kontos haben, antworten Sie bitte auf diese E-Mail, um mit uns in Kontakt zu treten.',
  },
  ar: {
    subject: 'تسجيل الدخول إلى Intlayer',
    heading: 'تسجيل الدخول إلى **Intlayer**',
    body: 'انقر فوق الزر أدناه لتسجيل الدخول إلى حساب **Intlayer** الخاص بك. ستنتهي صلاحية هذا الرابط خلال 10 دقائق.',
    button: 'تسجيل الدخول',
    footer:
      'كان رابط تسجيل الدخول هذا مخصصاً لـ {username}. إذا لم تكن قد طلبت هذا الرابط، يمكنك تجاهل هذا البريد الإلكتروني بأمان. إذا كنت قلقاً بشأن أمان حسابك، فيرجى الرد على هذا البريد الإلكتروني للتواصل معنا.',
  },
  it: {
    subject: 'Accedi a Intlayer',
    heading: 'Accedi a **Intlayer**',
    body: 'Clicca sul pulsante qui sotto per accedere al tuo account **Intlayer**. Questo link scadrà tra 10 minuti.',
    button: 'Accedi',
    footer:
      'Questo link di accesso era destinato a {username}. Se non hai richiesto questo link, puoi tranquillamente ignorare questa e-mail. Se sei preoccupato per la sicurezza del tuo account, rispondi a questa e-mail per metterti in contatto con noi.',
  },
  'en-GB': englishCopy,
  pt: {
    subject: 'Entrar no Intlayer',
    heading: 'Entrar no **Intlayer**',
    body: 'Clique no botão abaixo para entrar em sua conta **Intlayer**. Este link expirará em 10 minutos.',
    button: 'Entrar',
    footer:
      'Este link de acesso foi destinado a {username}. Se você não solicitou este link, pode ignorar este e-mail com segurança. Se estiver preocupado com a segurança da sua conta, responda a este e-mail para entrar em contato conosco.',
  },
  hi: {
    subject: 'Intlayer में साइन इन करें',
    heading: '**Intlayer** में साइन इन करें',
    body: 'अपने **Intlayer** खाते में साइन इन करने के लिए नीचे दिए गए बटन पर क्लिक करें। यह लिंक 10 मिनट में समाप्त हो जाएगा।',
    button: 'साइन इन करें',
    footer:
      'यह साइन-इन लिंक {username} के लिए था। यदि आपने इस लिंक का अनुरोध नहीं किया है, तो आप इस ईमेल को नज़रअंदाज़ कर सकते हैं। यदि आप अपने खाते की सुरक्षा को लेकर चिंतित हैं, तो कृपया हमसे संपर्क करने के लिए इस ईमेल का उत्तर दें।',
  },
  tr: {
    subject: "Intlayer'a giriş yapın",
    preview: "Intlayer'a Giriş Yap",
    heading: "**Intlayer**'a Giriş Yap",
    body: '**Intlayer** hesabınıza giriş yapmak için aşağıdaki butona tıklayın. Bu bağlantı 10 dakika içinde sona erecektir.',
    button: 'Giriş Yap',
    footer:
      'Bu giriş bağlantısı {username} için gönderilmiştir. Eğer bu bağlantıyı siz istemediyseniz, bu e-postayı güvenle görmezden gelebilirsiniz. Hesabınızın güvenliği konusunda endişeleriniz varsa, bizimle iletişime geçmek için lütfen bu e-postayı yanıtlayın.',
  },
  pl: {
    subject: 'Zaloguj się do Intlayer',
    heading: 'Zaloguj się do **Intlayer**',
    body: 'Kliknij poniższy przycisk, aby zalogować się do swojego konta **Intlayer**. Ten link wygaśnie za 10 minut.',
    button: 'Zaloguj się',
    footer:
      'Ten link do logowania był przeznaczony dla {username}. Jeśli nie prosiłeś o ten link, możesz bezpiecznie zignorować tę wiadomość. Jeśli martwisz się o bezpieczeństwo swojego konta, odpowiedz na ten e-mail, aby się z nami skontaktować.',
  },
  id: {
    subject: 'Masuk ke Intlayer',
    heading: 'Masuk ke **Intlayer**',
    body: 'Klik tombol di bawah ini untuk masuk ke akun **Intlayer** Anda. Tautan ini akan kedaluwarsa dalam 10 menit.',
    button: 'Masuk',
    footer:
      'Tautan masuk ini ditujukan untuk {username}. Jika Anda tidak meminta tautan ini, Anda dapat mengabaikan email ini dengan aman. Jika Anda khawatir tentang keamanan akun Anda, silakan balas email ini untuk menghubungi kami.',
  },
  vi: {
    subject: 'Đăng nhập vào Intlayer',
    heading: 'Đăng nhập vào **Intlayer**',
    body: 'Nhấp vào nút bên dưới để đăng nhập vào tài khoản **Intlayer** của bạn. Liên kết này sẽ hết hạn sau 10 phút.',
    button: 'Đăng nhập',
    footer:
      'Liên kết đăng nhập này dành cho {username}. Nếu bạn không yêu cầu liên kết này, bạn có thể bỏ qua email này một cách an toàn. Nếu bạn lo lắng về tính bảo mật của tài khoản, vui lòng phản hồi email này để liên hệ với chúng tôi.',
  },
  uk: {
    subject: 'Увійти в Intlayer',
    preview: 'Увійдіть в Intlayer',
    heading: 'Увійдіть в **Intlayer**',
    body: 'Натисніть кнопку нижче, щоб увійти у свій обліковий запис **Intlayer**. Це посилання дійсне протягом 10 хвилин.',
    button: 'Увійти',
    footer:
      "Це посилання для входу було призначене для {username}. Якщо ви не запитували це посилання, ви можете спокійно ігнорувати цей лист. Якщо ви стурбовані безпекою свого облікового запису, будь ласка, дайте відповідь на цей лист, щоб зв'язатися з нами.",
  },
  'he-IL': {
    subject: 'התחברות ל-Intlayer',
    heading: 'התחברות ל-**Intlayer**',
    body: 'לחצו על הכפתור למטה כדי להתחבר לחשבון **Intlayer** שלכם. הקישור יפוג בעוד 10 דקות.',
    button: 'התחברות',
    footer:
      'קישור התחברות זה נועד עבור {username}. אם לא ביקשתם קישור זה, ניתן להתעלם מהודעה זו בבטחה. אם אתם חוששים לאבטחת החשבון שלכם, השיבו להודעה זו כדי ליצור איתנו קשר.',
  },
};

/**
 * Localized subject of the sign-in link email.
 *
 * @param locale - The recipient locale.
 */
export const getMagicLinkSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the sign-in link email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createMagicLinkEmail = (locale?: Locale) => {
  const MagicLinkEmail = ({ username, magicLink }: MagicLinkEmailProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <ActionEmail
        locale={locale}
        copy={copy}
        username={username}
        actionUrl={magicLink}
      />
    );
  };

  MagicLinkEmail.PreviewProps = {
    username: 'alanturing',
    magicLink: 'https://intlayer.org/auth/magic-link/verify?token=foo',
  } satisfies MagicLinkEmailProps;

  return MagicLinkEmail;
};

/** Preview of the react-email server. */
export default createMagicLinkEmail();
