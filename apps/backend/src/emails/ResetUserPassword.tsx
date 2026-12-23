import type { Locale } from '@intlayer/types/allLocales';
import { ActionEmail, type ActionEmailCopy } from './components/ActionEmail';
import {
  resolveLocaleCopy,
  resolveTransactionalCopy,
  type TransactionalCopies,
} from './components/emailCopy';

export type ResetPasswordEmailProps = {
  username: string;
  resetLink: string;
};

const englishCopy: TransactionalCopies<ActionEmailCopy>['en'] = {
  subject: 'Reset your password for Intlayer',
  heading: 'Reset your password for **Intlayer**',
  body: 'We received a request to reset your password for your **Intlayer** account.',
  button: 'Reset Password',
  footer:
    "This password reset request was intended for {username}. If you did not request a password reset, you can ignore this email. If you are concerned about your account's safety, please reply to this email to get in touch with us.",
};

const localeCopies: TransactionalCopies<ActionEmailCopy> = {
  en: englishCopy,
  fr: {
    subject: 'Réinitialisez votre mot de passe pour Intlayer',
    heading: 'Réinitialisez votre mot de passe pour **Intlayer**',
    body: 'Nous avons reçu une demande de réinitialisation de votre mot de passe pour votre compte **Intlayer**.',
    button: 'Réinitialiser le mot de passe',
    footer:
      "Cette demande de réinitialisation de mot de passe était destinée à {username}. Si vous n'avez pas demandé une réinitialisation de mot de passe, vous pouvez ignorer cet email. Si vous êtes préoccupé par la sécurité de votre compte, veuillez répondre à cet email pour nous contacter.",
  },
  es: {
    subject: 'Restablece tu contraseña para Intlayer',
    heading: 'Restablece tu contraseña para **Intlayer**',
    body: 'Hemos recibido una solicitud para restablecer tu contraseña de tu cuenta en **Intlayer**.',
    button: 'Restablecer Contraseña',
    footer:
      'Esta solicitud de restablecimiento de contraseña estaba destinada a {username}. Si no solicitaste un restablecimiento de contraseña, puedes ignorar este correo. Si estás preocupado por la seguridad de tu cuenta, por favor responde a este correo para ponerte en contacto con nosotros.',
  },
  ru: {
    subject: 'Сброс пароля для Intlayer',
    heading: 'Сброс пароля для **Intlayer**',
    body: 'Мы получили запрос на сброс пароля для вашего аккаунта **Intlayer**.',
    button: 'Сбросить пароль',
    footer:
      'Этот запрос на сброс пароля предназначался для {username}. Если вы не запрашивали сброс пароля, вы можете проигнорировать это письмо. Если вы обеспокоены безопасностью своего аккаунта, пожалуйста, ответьте на это письмо, чтобы связаться с нами.',
  },
  ja: {
    subject: 'Intlayerのパスワードをリセットしてください',
    preview: 'Intlayerのパスワードをリセットする',
    heading: '**Intlayer**のパスワードをリセットする',
    body: 'あなたの**Intlayer**アカウントのパスワードリセットのリクエストを承りました。',
    button: 'パスワードをリセット',
    copyLink: 'または、以下のURLをコピーしてブラウザに貼り付けてください：',
    footer:
      'このパスワードリセットのリクエストは{username}様向けに送信されました。もしパスワードのリセットをリクエストしていない場合は、このメールを無視していただいて構いません。アカウントの安全性が気になる場合は、このメールに返信してご連絡ください。',
  },
  ko: {
    subject: 'Intlayer 비밀번호를 재설정해 주세요',
    preview: 'Intlayer 비밀번호 재설정',
    heading: '**Intlayer** 비밀번호 재설정',
    body: '귀하의 **Intlayer** 계정 비밀번호를 재설정해 달라는 요청을 받았습니다.',
    button: '비밀번호 재설정',
    copyLink: '또는 다음 URL을 복사하여 브라우저에 붙여넣으세요:',
    footer:
      '이 비밀번호 재설정 요청은 {username}님을 위해 발송되었습니다. 만약 비밀번호 재설정을 요청하지 않으셨다면 이 이메일을 무시하셔도 됩니다. 계정 보안이 걱정되신다면 이 이메일에 답장을 보내 저희에게 문의해 주세요.',
  },
  zh: {
    subject: '重置您的 Intlayer 密码',
    heading: '重置您的 **Intlayer** 密码',
    body: '我们收到了重置您 **Intlayer** 账户密码的请求。',
    button: '重置密码',
    copyLink: '或将此 URL 复制并粘贴到您的浏览器中：',
    footer:
      '此密码重置请求旨在发送给 {username}。如果您未请求重置密码，可以忽略此邮件。如果您担心账户安全，请回复此邮件与我们联系。',
  },
  de: {
    subject: 'Setzen Sie Ihr Passwort für Intlayer zurück',
    heading: 'Setzen Sie Ihr Passwort für **Intlayer** zurück',
    body: 'wir haben eine Anfrage zum Zurücksetzen Ihres Passworts für Ihr **Intlayer**-Konto erhalten.',
    button: 'Passwort zurücksetzen',
    copyLink:
      'oder kopieren Sie diese URL und fügen Sie sie in Ihren Browser ein:',
    footer:
      'Diese Anfrage zum Zurücksetzen des Passworts war für {username} gedacht. Wenn Sie kein Zurücksetzen des Passworts angefordert haben, können Sie diese E-Mail ignorieren. Wenn Sie Bedenken hinsichtlich der Sicherheit Ihres Kontos haben, antworten Sie bitte auf diese E-Mail, um mit uns in Kontakt zu treten.',
  },
  ar: {
    subject: 'إعادة تعيين كلمة المرور لـ Intlayer',
    preview: 'إعادة تعيين كلمة المرور الخاصة بك لـ Intlayer',
    heading: 'إعادة تعيين كلمة المرور الخاصة بك لـ **Intlayer**',
    body: 'لقد تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك في **Intlayer**.',
    button: 'إعادة تعيين كلمة المرور',
    footer:
      'كان هذا الطلب لإعادة تعيين كلمة المرور مخصصاً لـ {username}. إذا لم تكن قد طلبت إعادة تعيين كلمة المرور، يمكنك تجاهل هذا البريد الإلكتروني. إذا كنت قلقاً بشأن أمان حسابك، فيرجى الرد على هذا البريد الإلكتروني للتواصل معنا.',
  },
  it: {
    subject: 'Reimposta la tua password per Intlayer',
    heading: 'Reimposta la tua password per **Intlayer**',
    body: 'Abbiamo ricevuto una richiesta di reimpostazione della password per il tuo account **Intlayer**.',
    button: 'Reimposta password',
    footer:
      'Questa richiesta di reimpostazione della password era destinata a {username}. Se non hai richiesto la reimpostazione della password, puoi ignorare questa e-mail. Se sei preoccupato per la sicurezza del tuo account, rispondi a questa e-mail per metterti in contatto con noi.',
  },
  'en-GB': englishCopy,
  pt: {
    subject: 'Redefina sua senha para Intlayer',
    heading: 'Redefina sua senha para **Intlayer**',
    body: 'Recebemos uma solicitação para redefinir a senha da sua conta **Intlayer**.',
    button: 'Redefinir Senha',
    footer:
      'Esta solicitação de redefinição de senha foi destinada a {username}. Se você não solicitou uma redefinição de senha, pode ignorar este e-mail. Se estiver preocupado com a segurança da sua conta, responda a este e-mail para entrar em contacto connosco.',
  },
  hi: {
    subject: 'Intlayer के लिए अपना पासवर्ड रीसेट करें',
    heading: '**Intlayer** के लिए अपना पासवर्ड रीसेट करें',
    body: 'हमें आपके **Intlayer** खाते का पासवर्ड रीसेट करने का अनुरोध प्राप्त हुआ है।',
    button: 'पासवर्ड रीसेट करें',
    footer:
      'यह पासवर्ड रीसेट अनुरोध {username} के लिए था। यदि आपने पासवर्ड रीसेट का अनुरोध नहीं किया है, तो आप इस ईमेल को नज़रअंदाज़ कर सकते हैं। यदि आप अपने खाते की सुरक्षा को लेकर चिंतित हैं, तो कृपया हमसे संपर्क करने के लिए इस ईमेल का उत्तर दें।',
  },
  tr: {
    subject: 'Intlayer için şifrenizi sıfırlayın',
    heading: '**Intlayer** için şifrenizi sıfırlayın',
    body: '**Intlayer** hesabınız için şifre sıfırlama talebi aldık.',
    button: 'Şifreyi Sıfırla',
    footer:
      'Bu şifre sıfırlama talebi {username} için gönderilmiştir. Eğer şifre sıfırlama talebinde bulunmadıysanız, bu e-postayı dikkate almayabilirsiniz. Hesabınızın güvenliği konusunda endişeleriniz varsa, bizimle iletişime geçmek için lütfen bu e-postayı yanıtlayın.',
  },
  pl: {
    subject: 'Zresetuj swoje hasło do Intlayer',
    heading: 'Zresetuj swoje hasło do **Intlayer**',
    body: 'Otrzymaliśmy prośbę o zresetowanie hasła do Twojego konta **Intlayer**.',
    button: 'Resetuj hasło',
    footer:
      'Ta prośba o zresetowanie hasła była przeznaczona dla {username}. Jeśli nie prosiłeś o zresetowanie hasła, możesz zignorować tę wiadomość. Jeśli martwisz się o bezpieczeństwo swojego konta, odpowiedz na tę wiadomość, aby się z nami skontaktować.',
  },
  id: {
    subject: 'Reset kata sandi Anda untuk Intlayer',
    preview: 'Atur ulang kata sandi Anda untuk Intlayer',
    heading: 'Atur ulang kata sandi Anda untuk **Intlayer**',
    body: 'Kami menerima permintaan untuk mengatur ulang kata sandi untuk akun **Intlayer** Anda.',
    button: 'Atur Ulang Kata Sandi',
    footer:
      'Permintaan atur ulang kata sandi ini ditujukan untuk {username}. Jika Anda tidak meminta atur ulang kata sandi, Anda dapat mengabaikan email ini. Jika Anda khawatir tentang keamanan akun Anda, silakan balas email ini untuk menghubungi kami.',
  },
  vi: {
    subject: 'Đặt lại mật khẩu của bạn cho Intlayer',
    preview: 'Đặt lại mật khẩu Intlayer của bạn',
    heading: 'Đặt lại mật khẩu của bạn cho **Intlayer**',
    body: 'Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản **Intlayer** của bạn.',
    button: 'Đặt lại mật khẩu',
    footer:
      'Yêu cầu đặt lại mật khẩu này dành cho {username}. Nếu bạn không yêu cầu đặt lại mật khẩu, bạn có thể bỏ qua email này. Nếu bạn lo lắng về tính bảo mật của tài khoản, vui lòng phản hồi email này để liên hệ với chúng tôi.',
  },
  uk: {
    subject: 'Скидання пароля для Intlayer',
    heading: 'Скидання пароля для **Intlayer**',
    body: 'Ми отримали запит на скидання пароля до вашого облікового запису **Intlayer**.',
    button: 'Скинути пароль',
    footer:
      "Цей запит на скидання пароля був призначений для {username}. Якщо ви не запитували скидання пароля, ви можете ігнорувати цей лист. Якщо ви стурбовані безпекою свого облікового запису, будь ласка, дайте відповідь на цей лист, щоб зв'язатися з нами.",
  },
  'he-IL': {
    subject: 'איפוס הסיסמה שלכם ב-Intlayer',
    heading: 'איפוס הסיסמה שלכם ב-**Intlayer**',
    body: 'קיבלנו בקשה לאיפוס הסיסמה של חשבון **Intlayer** שלכם.',
    button: 'איפוס סיסמה',
    footer:
      'בקשת איפוס סיסמה זו נועדה עבור {username}. אם לא ביקשתם לאפס את הסיסמה, ניתן להתעלם מהודעה זו. אם אתם חוששים לאבטחת החשבון שלכם, השיבו להודעה זו כדי ליצור איתנו קשר.',
  },
};

/**
 * Localized subject of the password reset email.
 *
 * @param locale - The recipient locale.
 */
export const getResetPasswordSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the password reset email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createResetPasswordEmail = (locale?: Locale) => {
  const ResetPasswordEmail = ({
    username,
    resetLink,
  }: ResetPasswordEmailProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <ActionEmail
        locale={locale}
        copy={copy}
        username={username}
        actionUrl={resetLink}
      />
    );
  };

  ResetPasswordEmail.PreviewProps = {
    username: 'alanturing',
    resetLink: 'https://intlayer.org/reset/foo',
  } satisfies ResetPasswordEmailProps;

  return ResetPasswordEmail;
};

/** Preview of the react-email server. */
export default createResetPasswordEmail();
