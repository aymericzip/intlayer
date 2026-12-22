import type { Locale } from '@intlayer/types/allLocales';
import {
  renderCopy,
  resolveLocaleCopy,
  resolveTransactionalCopy,
  type TransactionalCopies,
} from './components/emailCopy';
import { EmailFooter, EmailLayout, EmailText } from './components/EmailLayout';

export type PasswordChangeConfirmationEmailProps = {
  username: string;
};

type PasswordChangeConfirmationCopy = {
  heading: string;
  body: string;
  warning: string;
  footer: string;
};

const englishCopy: TransactionalCopies<PasswordChangeConfirmationCopy>['en'] = {
  subject: 'Your Intlayer password has been changed',
  heading: 'Your password has been changed',
  body: 'This email is to confirm that your password for your **Intlayer** account has been successfully changed.',
  warning:
    'If you did not make this change or believe an unauthorized person has accessed your account, please contact us immediately by replying to this email.',
  footer:
    "If you have any questions or need further assistance, feel free to reach out to us. We're here to help!",
};

const localeCopies: TransactionalCopies<PasswordChangeConfirmationCopy> = {
  en: englishCopy,
  fr: {
    subject: 'Votre mot de passe Intlayer a été modifié',
    heading: 'Votre mot de passe a été modifié',
    body: 'Cet email confirme que votre mot de passe pour votre compte **Intlayer** a été changé avec succès.',
    warning:
      "Si vous n'avez pas effectué ce changement ou si vous pensez qu'une personne non autorisée a accédé à votre compte, veuillez nous contacter immédiatement en répondant à cet email.",
    footer:
      "Si vous avez des questions ou avez besoin d'assistance supplémentaire, n'hésitez pas à nous contacter. Nous sommes là pour vous aider !",
  },
  es: {
    subject: 'Tu contraseña de Intlayer ha sido cambiada',
    heading: 'Tu contraseña ha sido cambiada',
    body: 'Este correo es para confirmar que la contraseña de tu cuenta en **Intlayer** ha sido cambiada exitosamente.',
    warning:
      'Si no realizaste este cambio o crees que una persona no autorizada ha accedido a tu cuenta, por favor contáctanos inmediatamente respondiendo a este correo electrónico.',
    footer:
      'Si tienes alguna pregunta o necesitas asistencia adicional, no dudes en ponerte en contacto con nosotros. ¡Estamos aquí para ayudarte!',
  },
  ru: {
    subject: 'Ваш пароль Intlayer был изменен',
    heading: 'Ваш пароль был изменен',
    body: 'Это письмо подтверждает, что пароль для вашего аккаунта **Intlayer** был успешно изменен.',
    warning:
      'Если вы не вносили эти изменения или считаете, что постороннее лицо получило доступ к вашему аккаунту, пожалуйста, немедленно свяжитесь с нами, ответив на это письмо.',
    footer:
      'Если у вас есть вопросы или вам нужна дополнительная помощь, не стесняйтесь обращаться к нам. Мы здесь, чтобы помочь!',
  },
  ja: {
    subject: 'Intlayerのパスワードが変更されました',
    heading: 'パスワードが変更されました',
    body: 'このメールは、あなたの**Intlayer**アカウントのパスワードが正常に変更されたことを確認するためのものです。',
    warning:
      'もしこの変更に心当たりがない場合や、不正アクセスが疑われる場合は、このメールに返信してすぐにご連絡ください。',
    footer:
      'ご質問やサポートが必要な場合は、お気軽にお問い合わせください。喜んでお手伝いさせていただきます！',
  },
  ko: {
    subject: 'Intlayer 비밀번호가 변경되었습니다',
    heading: '비밀번호가 변경되었습니다',
    body: '귀하의 **Intlayer** 계정 비밀번호가 성공적으로 변경되었음을 알려드립니다.',
    warning:
      '만약 본인이 직접 변경하지 않았거나 무단 액세스가 의심되는 경우, 이 이메일에 답장을 보내 즉시 저희에게 연락해 주세요.',
    footer:
      '궁금한 점이 있거나 도움이 필요하시면 언제든지 문의해 주세요. 저희가 도와드리겠습니다!',
  },
  zh: {
    subject: '您的 Intlayer 密码已更改',
    heading: '您的密码已更改',
    body: '此邮件旨在确认您的 **Intlayer** 账户密码已成功更改。',
    warning:
      '如果您未进行此更改，或认为有未经授权的人员访问了您的账户，请立即回复此邮件与我们联系。',
    footer:
      '如果您有任何疑问或需要进一步的帮助，请随时联系我们。我们随时为您提供支持！',
  },
  de: {
    subject: 'Ihr Intlayer-Passwort wurde geändert',
    heading: 'Ihr Passwort wurde geändert',
    body: 'Diese E-Mail bestätigt, dass Ihr Passwort für Ihr **Intlayer**-Konto erfolgreich geändert wurde.',
    warning:
      'Wenn Sie diese Änderung nicht vorgenommen haben oder vermuten, dass eine unbefugte Person auf Ihr Konto zugegriffen hat, kontaktieren Sie uns bitte umgehend, indem Sie auf diese E-Mail antworten.',
    footer:
      'Wenn Sie Fragen haben oder weitere Unterstützung benötigen, können Sie sich gerne an uns wenden. Wir sind für Sie da!',
  },
  ar: {
    subject: 'تم تغيير كلمة مرور Intlayer الخاصة بك',
    heading: 'تم تغيير كلمة المرور الخاصة بك',
    body: 'هذا البريد الإلكتروني لتأكيد أنه قد تم تغيير كلمة المرور الخاصة بحسابك في **Intlayer** بنجاح.',
    warning:
      'إذا لم تقم بإجراء هذا التغيير أو كنت تعتقد أن شخصاً غير مصرح له قد دخل إلى حسابك، فيرجى الاتصال بنا على الفور من خلال الرد على هذا البريد الإلكتروني.',
    footer:
      'إذا كان لديك أي أسئلة أو كنت بحاجة إلى مزيد من المساعدة، فلا تتردد في التواصل معنا. نحن هنا للمساعدة!',
  },
  it: {
    subject: 'La tua password Intlayer è stata modificata',
    heading: 'La tua password è stata modificata',
    body: 'Questa e-mail conferma che la password del tuo account **Intlayer** è stata modificata con successo.',
    warning:
      "Se non hai effettuato tu questa modifica o ritieni che una persona non autorizzata abbia effettuato l'accesso al tuo account, contattaci immediatamente rispondendo a questa e-mail.",
    footer:
      'Se hai domande o hai bisogno di ulteriore assistenza, non esitare a contattarci. Siamo qui per aiutarti!',
  },
  'en-GB': {
    ...englishCopy,
    warning:
      'If you did not make this change or believe an unauthorised person has accessed your account, please contact us immediately by replying to this email.',
  },
  pt: {
    subject: 'Sua senha do Intlayer foi alterada',
    heading: 'Sua senha foi alterada',
    body: 'Este e-mail é para confirmar que a senha da sua conta **Intlayer** foi alterada com sucesso.',
    warning:
      'Se você não realizou essa alteração ou acredita que uma pessoa não autorizada acessou sua conta, entre em contato conosco imediatamente respondendo a este e-mail.',
    footer:
      'Se você tiver alguma dúvida ou precisar de mais assistência, sinta-se à vontade para nos contactar. Estamos aqui para ajudar!',
  },
  hi: {
    subject: 'आपका Intlayer पासवर्ड बदल दिया गया है',
    heading: 'आपका पासवर्ड बदल दिया गया है',
    body: 'यह ईमेल पुष्टि करने के लिए है कि आपके **Intlayer** खाते का पासवर्ड सफलतापूर्वक बदल दिया गया है।',
    warning:
      'यदि आपने यह परिवर्तन नहीं किया है या आपको लगता है कि किसी अनधिकृत व्यक्ति ने आपके खाते तक पहुँच प्राप्त कर ली है, तो कृपया इस ईमेल का उत्तर देकर तुरंत हमसे संपर्क करें।',
    footer:
      'यदि आपके कोई प्रश्न हैं या आपको और सहायता की आवश्यकता है, तो बेझिझक हमसे संपर्क करें। हम यहाँ आपकी सहायता के लिए हैं!',
  },
  tr: {
    subject: 'Intlayer şifreniz değiştirildi',
    heading: 'Şifreniz değiştirildi',
    body: 'Bu e-posta, **Intlayer** hesabınızın şifresinin başarıyla değiştirildiğini onaylamak içindir.',
    warning:
      'Eğer bu değişikliği siz yapmadıysanız veya yetkisiz bir kişinin hesabınıza eriştiğine inanıyorsanız, lütfen bu e-postayı yanıtlayarak hemen bizimle iletişime geçin.',
    footer:
      'Herhangi bir sorunuz varsa veya daha fazla yardıma ihtiyacınız olursa, bizimle iletişime geçmekten çekinmeyin. Size yardımcı olmak için buradayız!',
  },
  pl: {
    subject: 'Twoje hasło do Intlayer zostało zmienione',
    preview: 'Twoje hasło Intlayer zostało zmienione',
    heading: 'Twoje hasło zostało zmienione',
    body: 'Ta wiadomość e-mail potwierdza, że hasło do Twojego konta **Intlayer** zostało pomyślnie zmienione.',
    warning:
      'Jeśli nie dokonałeś tej zmiany lub uważasz, że nieupoważniona osoba uzyskała dostęp do Twojego konta, skontaktuj się z nami natychmiast, odpowiadając na tę wiadomość e-mail.',
    footer:
      'Jeśli masz jakiekolwiek pytania lub potrzebujesz dalszej pomocy, skontaktuj się z nami. Jesteśmy tutaj, aby pomóc!',
  },
  id: {
    subject: 'Kata sandi Intlayer Anda telah diubah',
    heading: 'Kata sandi Anda telah diubah',
    body: 'Email ini mengonfirmasi bahwa kata sandi untuk akun **Intlayer** Anda telah berhasil diubah.',
    warning:
      'Jika Anda tidak melakukan perubahan ini atau yakin orang yang tidak berwenang telah mengakses akun Anda, silakan hubungi kami segera dengan membalas email ini.',
    footer:
      'Jika Anda memiliki pertanyaan atau butuh bantuan lebih lanjut, jangan ragu untuk menghubungi kami. Kami di sini untuk membantu!',
  },
  vi: {
    subject: 'Mật khẩu Intlayer của bạn đã được thay đổi',
    heading: 'Mật khẩu của bạn đã được thay đổi',
    body: 'Email này nhằm xác nhận rằng mật khẩu cho tài khoản **Intlayer** của bạn đã được thay đổi thành công.',
    warning:
      'Nếu bạn không thực hiện thay đổi này hoặc tin rằng một người không được phép đã truy cập vào tài khoản của bạn, vui lòng liên hệ với chúng tôi ngay lập tức bằng cách trả lời email này.',
    footer:
      'Nếu bạn có bất kỳ câu hỏi nào hoặc cần hỗ trợ thêm, đừng ngần ngại liên hệ với chúng tôi. Chúng tôi luôn sẵn sàng giúp đỡ!',
  },
  uk: {
    subject: 'Ваш пароль Intlayer було змінено',
    heading: 'Ваш пароль було змінено',
    body: 'Цей електронний лист підтверджує, що пароль до вашого облікового запису **Intlayer** було успішно змінено.',
    warning:
      "Якщо ви не здійснювали цих змін або вважаєте, що сторонні особи отримали доступ до вашого облікового запису, будь ласка, негайно зв'яжіться з нами, відповівши на цей лист.",
    footer:
      'Якщо у вас виникли запитання або потрібна додаткова допомога, не соромтеся звертатися до нас. Ми тут, щоб допомогти!',
  },
  'he-IL': {
    subject: 'הסיסמה שלכם ב-Intlayer שונתה',
    heading: 'הסיסמה שלכם שונתה',
    body: 'הודעה זו מאשרת שהסיסמה של חשבון **Intlayer** שלכם שונתה בהצלחה.',
    warning:
      'אם לא ביצעתם שינוי זה או שאתם חושדים שגורם לא מורשה ניגש לחשבון שלכם, צרו איתנו קשר מיד על ידי מענה להודעה זו.',
    footer:
      'אם יש לכם שאלות או שאתם זקוקים לעזרה נוספת, אל תהססו לפנות אלינו. אנחנו כאן כדי לעזור!',
  },
};

/**
 * Localized subject of the password change confirmation email.
 *
 * @param locale - The recipient locale.
 */
export const getPasswordChangeConfirmationSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the password change confirmation email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createPasswordChangeConfirmationEmail = (locale?: Locale) => {
  const PasswordChangeConfirmationEmail = ({
    username,
  }: PasswordChangeConfirmationEmailProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <EmailLayout
        locale={locale}
        previewText={copy.preview}
        heading={copy.heading}
      >
        <EmailText>{renderCopy(copy.greeting, { username })}</EmailText>
        <EmailText>{renderCopy(copy.body)}</EmailText>
        <EmailText>{copy.warning}</EmailText>
        <EmailFooter>{copy.footer}</EmailFooter>
      </EmailLayout>
    );
  };

  PasswordChangeConfirmationEmail.PreviewProps = {
    username: 'alanturing',
  } satisfies PasswordChangeConfirmationEmailProps;

  return PasswordChangeConfirmationEmail;
};

/** Preview of the react-email server. */
export default createPasswordChangeConfirmationEmail();
