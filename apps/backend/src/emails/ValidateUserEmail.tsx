import type { Locale } from '@intlayer/types/allLocales';
import { ActionEmail, type ActionEmailCopy } from './components/ActionEmail';
import {
  resolveLocaleCopy,
  resolveTransactionalCopy,
  type TransactionalCopies,
} from './components/emailCopy';

export type ValidateUserEmailProps = {
  username: string;
  validationLink: string;
};

const englishCopy: TransactionalCopies<ActionEmailCopy>['en'] = {
  subject: 'Validate your email for Intlayer',
  heading: 'Validate your email for **Intlayer**',
  body: 'Please validate your email address to complete your registration on **Intlayer**.',
  button: 'Validate Email',
  footer:
    "This email was intended for {username}. If you were not expecting this email, you can ignore it. If you are concerned about your account's safety, please reply to this email to get in touch with us.",
};

const localeCopies: TransactionalCopies<ActionEmailCopy> = {
  en: englishCopy,
  fr: {
    subject: 'Validez votre email pour Intlayer',
    preview: 'Validez votre e-mail pour Intlayer',
    heading: 'Validez votre e-mail pour **Intlayer**',
    body: 'Veuillez valider votre adresse e-mail pour compléter votre inscription sur **Intlayer**.',
    button: "Valider l'e-mail",
    footer:
      "Cet e-mail était destiné à {username}. Si vous n'attendiez pas cet e-mail, vous pouvez l'ignorer. Si vous êtes préoccupé par la sécurité de votre compte, veuillez répondre à cet e-mail pour nous contacter.",
  },
  es: {
    subject: 'Valida tu correo electrónico para Intlayer',
    heading: 'Valida tu correo electrónico para **Intlayer**',
    body: 'Por favor valida tu dirección de correo electrónico para completar tu registro en **Intlayer**.',
    button: 'Validar Email',
    footer:
      'Este correo fue enviado a {username}. Si no esperabas este correo, puedes ignorarlo. Si estás preocupado por la seguridad de tu cuenta, por favor responde a este correo para contactarte con nosotros.',
  },
  ru: {
    subject: 'Подтвердите свой адрес электронной почты для Intlayer',
    heading: 'Подтвердите свой адрес электронной почты для **Intlayer**',
    body: 'Пожалуйста, подтвердите свой адрес электронной почты, чтобы завершить регистрацию на **Intlayer**.',
    button: 'Подтвердить почту',
    footer:
      'Это письмо было предназначено для {username}. Если вы не ожидали этого письма, вы можете проигнорировать его. Если вы обеспокоены безопасностью своего аккаунта, пожалуйста, ответьте на это письмо, чтобы связаться с нами.',
  },
  ja: {
    subject: 'Intlayerのメールアドレスを認証してください',
    heading: '**Intlayer**のメールアドレスを認証する',
    body: '**Intlayer**への登録を完了するために、メールアドレスを認証してください。',
    button: 'メールを認証する',
    copyLink: 'または、以下のURLをコピーしてブラウザに貼り付けてください：',
    footer:
      'このメールは{username}様宛に送信されました。もしこのメールに心当たりがない場合は、無視していただいて構いません。アカウントのセキュリティについて懸念がある場合は、このメールに返信してご連絡ください。',
  },
  ko: {
    subject: 'Intlayer 이메일 주소를 인증해 주세요',
    heading: '**Intlayer** 이메일 주소 인증',
    body: '**Intlayer** 가입을 완료하려면 이메일 주소를 인증해 주세요.',
    button: '이메일 인증하기',
    copyLink: '또는 아래 URL을 복사하여 브라우저에 붙여넣으세요:',
    footer:
      '이 이메일은 {username}님에게 발송되었습니다. 이 이메일을 요청하지 않으셨다면 무시하셔도 됩니다. 계정 보안이 우려되신다면 이 이메일에 답장하여 저희에게 문의해 주세요.',
  },
  zh: {
    subject: '验证您的 Intlayer 电子邮件',
    heading: '验证您的 **Intlayer** 电子邮件',
    body: '请验证您的电子邮件地址，以完成在 **Intlayer** 的注册。',
    button: '验证电子邮件',
    copyLink: '或将此 URL 复制并粘贴到您的浏览器中：',
    footer:
      '此电子邮件发送给 {username}。如果您没有预料到收到此邮件，可以忽略它。如果您担心帐户安全，请回复此邮件与我们联系。',
  },
  de: {
    subject: 'Bestätigen Sie Ihre E-Mail für Intlayer',
    heading: 'Bestätigen Sie Ihre E-Mail für **Intlayer**',
    body: 'bitte bestätigen Sie Ihre E-Mail-Adresse, um Ihre Registrierung bei **Intlayer** abzuschließen.',
    button: 'E-Mail bestätigen',
    copyLink:
      'oder kopieren Sie diese URL und fügen Sie sie in Ihren Browser ein:',
    footer:
      'Diese E-Mail war für {username} bestimmt. Wenn Sie diese E-Mail nicht erwartet haben, können Sie sie ignorieren. Wenn Sie um die Sicherheit Ihres Kontos besorgt sind, antworten Sie bitte auf diese E-Mail, um mit uns in Kontakt zu treten.',
  },
  ar: {
    subject: 'تأكيد بريدك الإلكتروني لـ Intlayer',
    heading: 'تأكيد بريدك الإلكتروني لـ **Intlayer**',
    body: 'يرجى تأكيد عنوان بريدك الإلكتروني لإكمال تسجيلك في **Intlayer**.',
    button: 'تأكيد البريد الإلكتروني',
    copyLink: 'أو انسخ هذا الرابط وألصقه في متصفحك:',
    footer:
      'تم إرسال هذا البريد الإلكتروني إلى {username}. إذا لم تكن تتوقع هذا البريد، يمكنك تجاهله. إذا كنت قلقاً بشأن أمان حسابك، يرجى الرد على هذا البريد للتواصل معنا.',
  },
  it: {
    subject: 'Conferma la tua email per Intlayer',
    heading: 'Conferma la tua email per **Intlayer**',
    body: 'Conferma il tuo indirizzo email per completare la tua registrazione su **Intlayer**.',
    button: 'Conferma Email',
    footer:
      'Questa email è stata inviata a {username}. Se non ti aspettavi questa email, puoi ignorarla. Se sei preoccupato per la sicurezza del tuo account, rispondi a questa email per metterti in contatto con noi.',
  },
  'en-GB': englishCopy,
  pt: {
    subject: 'Valide seu e-mail para Intlayer',
    heading: 'Valide seu e-mail para **Intlayer**',
    body: 'Por favor, valide seu endereço de e-mail para concluir seu registro no **Intlayer**.',
    button: 'Validar E-mail',
    copyLink: 'ou copie e cole este URL no seu navegador:',
    footer:
      'Este e-mail foi enviado para {username}. Se você não esperava este e-mail, pode ignorá-lo. Se estiver preocupado com a segurança da sua conta, responda a este e-mail para entrar em contato conosco.',
  },
  hi: {
    subject: 'Intlayer के लिए अपना ईमेल सत्यापित करें',
    heading: '**Intlayer** के लिए अपना ईमेल सत्यापित करें',
    body: '**Intlayer** पर अपना पंजीकरण पूरा करने के लिए कृपया अपना ईमेल पता सत्यापित करें।',
    button: 'ईमेल सत्यापित करें',
    footer:
      'यह ईमेल {username} के लिए था। यदि आप इस ईमेल की प्रतीक्षा नहीं कर रहे थे, तो आप इसे अनदेखा कर सकते हैं। यदि आप अपने खाते की सुरक्षा के बारे में चिंतित हैं, तो कृपया हमसे संपर्क करने के लिए इस ईमेल का उत्तर दें।',
  },
  tr: {
    subject: 'Intlayer için e-postanızı doğrulayın',
    heading: '**Intlayer** için e-postanızı doğrulayın',
    body: '**Intlayer** kaydınızı tamamlamak için lütfen e-posta adresinizi doğrulayın.',
    button: 'E-postayı Doğrula',
    footer:
      'Bu e-posta {username} için gönderilmiştir. Bu e-postayı beklemiyorsanız görmezden gelebilirsiniz. Hesabınızın güvenliği konusunda endişeniz varsa, lütfen bizimle iletişime geçmek için bu e-postayı yanıtlayın.',
  },
  pl: {
    subject: 'Zweryfikuj swój e-mail dla Intlayer',
    heading: 'Zweryfikuj swój e-mail dla **Intlayer**',
    body: 'Zweryfikuj swój adres e-mail, aby dokończyć rejestrację w **Intlayer**.',
    button: 'Zweryfikuj E-mail',
    copyLink: 'lub skopiuj i wklej ten URL do swojej przeglądarki:',
    footer:
      'Ta wiadomość była przeznaczona dla {username}. Jeśli nie oczekiwałeś tej wiadomości, możesz ją zignorować. Jeśli obawiasz się o bezpieczeństwo swojego konta, odpowiedz na ten e-mail, aby się z nami skontaktować.',
  },
  id: {
    subject: 'Validasi email Anda per Intlayer',
    heading: 'Validasi email Anda per **Intlayer**',
    body: 'Harap validasi alamat email Anda untuk menyelesaikan pendaftaran Anda di **Intlayer**.',
    button: 'Validasi Email',
    footer:
      'Email ini ditujukan untuk {username}. Jika Anda tidak mengharapkan email ini, Anda dapat mengabaikannya. Jika Anda khawatir tentang keamanan akun Anda, harap balas email ini untuk menghubungi kami.',
  },
  vi: {
    subject: 'Xác thực email của bạn cho Intlayer',
    heading: 'Xác thực email của bạn cho **Intlayer**',
    body: 'Vui lòng xác thực địa chỉ email của bạn để hoàn tất đăng ký trên **Intlayer**.',
    button: 'Xác thực Email',
    footer:
      'Email này dành cho {username}. Nếu bạn không mong đợi email này, bạn có thể bỏ qua nó. Nếu bạn lo lắng về tính bảo mật của tài khoản, vui lòng trả lời email này để liên hệ với chúng tôi.',
  },
  uk: {
    subject: 'Підтвердьте свою електронну пошту для Intlayer',
    heading: 'Підтвердьте свою електронну пошту для **Intlayer**',
    body: 'Будь ласка, підтвердьте свою адресу електронної пошти, щоб завершити реєстрацію на **Intlayer**.',
    button: 'Підтвердити пошту',
    footer:
      "Цей електронний лист призначений для {username}. Якщо ви не очікували цього листа, ви можете проігнорувати його. Якщо ви турбуєтеся про безпеку свого облікового запису, будь ласка, дайте відповідь на цей лист, щоб зв'язатися з нами.",
  },
  'he-IL': {
    subject: 'אימות כתובת הדוא״ל שלכם ב-Intlayer',
    heading: 'אימות כתובת הדוא״ל שלכם ב-**Intlayer**',
    body: 'אנא אמתו את כתובת הדוא״ל שלכם כדי להשלים את ההרשמה ל-**Intlayer**.',
    button: 'אימות דוא״ל',
    footer:
      'הודעה זו נועדה עבור {username}. אם לא ציפיתם להודעה זו, ניתן להתעלם ממנה. אם אתם חוששים לאבטחת החשבון שלכם, השיבו להודעה זו כדי ליצור איתנו קשר.',
  },
};

/**
 * Localized subject of the address validation email.
 *
 * @param locale - The recipient locale.
 */
export const getValidateUserSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the address validation email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createValidateUserEmail = (locale?: Locale) => {
  const ValidateUserEmail = ({
    username,
    validationLink,
  }: ValidateUserEmailProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <ActionEmail
        locale={locale}
        copy={copy}
        username={username}
        actionUrl={validationLink}
      />
    );
  };

  ValidateUserEmail.PreviewProps = {
    username: 'alanturing',
    validationLink: 'https://intlayer.org/validate/foo',
  } satisfies ValidateUserEmailProps;

  return ValidateUserEmail;
};

/** Preview of the react-email server. */
export default createValidateUserEmail();
