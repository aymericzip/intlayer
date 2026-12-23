import type { Locale } from '@intlayer/types/allLocales';
import { ActionEmail, type ActionEmailCopy } from './components/ActionEmail';
import {
  resolveLocaleCopy,
  resolveTransactionalCopy,
  type TransactionalCopies,
} from './components/emailCopy';

export type WelcomeEmailProps = {
  username: string;
  loginLink: string;
};

const englishCopy: TransactionalCopies<ActionEmailCopy>['en'] = {
  subject: 'Welcome to Intlayer!',
  heading: 'Welcome to **Intlayer**',
  body: "We're excited to have you on board! Get started by logging in to your **Intlayer** account.",
  button: 'Log In to Your Account',
  footer:
    "If you have any questions or need help getting started, feel free to reply to this email. We're here to help!",
};

const localeCopies: TransactionalCopies<ActionEmailCopy> = {
  en: englishCopy,
  fr: {
    subject: 'Bienvenue chez Intlayer!',
    preview: 'Bienvenue chez Intlayer !',
    heading: 'Bienvenue chez **Intlayer**',
    body: 'Nous sommes ravis de vous avoir parmi nous ! Commencez par vous connecter à votre compte **Intlayer**.',
    button: 'Connectez-vous à votre compte',
    footer:
      "Si vous avez des questions ou besoin d'aide pour commencer, n'hésitez pas à répondre à cet e-mail. Nous sommes là pour vous aider !",
  },
  es: {
    subject: '¡Bienvenido a Intlayer!',
    heading: 'Bienvenido a **Intlayer**',
    body: '¡Estamos emocionados de tenerte a bordo! Comienza iniciando sesión en tu cuenta de **Intlayer**.',
    button: 'Inicia sesión en tu cuenta',
    footer:
      'Si tienes preguntas o necesitas ayuda para comenzar, no dudes en responder a este correo electrónico. ¡Estamos aquí para ayudarte!',
  },
  ru: {
    subject: 'Добро пожаловать в Intlayer!',
    heading: 'Добро пожаловать в **Intlayer**',
    body: 'Мы рады видеть вас в нашей команде! Начните работу, войдя в свой аккаунт **Intlayer**.',
    button: 'Войти в свой аккаунт',
    footer:
      'Если у вас есть вопросы или нужна помощь, не стесняйтесь отвечать на это письмо. Мы здесь, чтобы помочь!',
  },
  ja: {
    subject: 'Intlayerへようこそ！',
    heading: '**Intlayer**へようこそ',
    greeting: '{username}様、こんにちは',
    body: 'Intlayerへようこそ！まずは**Intlayer**アカウントにログインして始めましょう。',
    button: 'アカウントにログイン',
    footer:
      'ご不明な点やサポートが必要な場合は、このメールに返信してください。私たちがサポートいたします！',
  },
  ko: {
    subject: 'Intlayer에 오신 것을 환영합니다!',
    heading: '**Intlayer**에 오신 것을 환영합니다',
    body: '가입을 진심으로 환영합니다! **Intlayer** 계정에 로그인하여 시작해 보세요.',
    button: '계정에 로그인하기',
    footer:
      '궁금한 점이 있거나 도움이 필요하시면 이 이메일에 답장해 주세요. 저희가 도와드리겠습니다!',
  },
  zh: {
    subject: '欢迎来到 Intlayer！',
    heading: '欢迎来到 **Intlayer**',
    body: '我们很高兴您的加入！请登录您的 **Intlayer** 账户开始使用。',
    button: '登录您的账户',
    footer:
      '如果您有任何问题或需要帮助，请随时回复此邮件。我们随时为您提供帮助！',
  },
  de: {
    subject: 'Willkommen bei Intlayer!',
    heading: 'Willkommen bei **Intlayer**',
    body: 'Wir freuen uns, Sie an Bord zu haben! Melden Sie sich in Ihrem**Intlayer**-Konto an, um loszulegen.',
    button: 'In Ihr Konto einloggen',
    footer:
      'Wenn Sie Fragen haben oder Hilfe beim Einstieg benötigen, können Sie gerne auf diese E-Mail antworten. Wir sind für Sie da!',
  },
  ar: {
    subject: 'مرحباً بك في Intlayer!',
    heading: 'مرحباً بك في **Intlayer**',
    body: 'نحن متحمسون لانضمامك إلينا! ابدأ بتسجيل الدخول إلى حساب**Intlayer** الخاص بك.',
    button: 'تسجيل الدخول إلى حسابك',
    footer:
      'إذا كان لديك أي أسئلة أو كنت بحاجة إلى مساعدة، فلا تتردد في الرد على هذا البريد الإلكتروني. نحن هنا للمساعدة!',
  },
  it: {
    subject: 'Benvenuto in Intlayer!',
    heading: 'Benvenuto in **Intlayer**',
    body: 'Siamo entusiasti di averti con noi! Inizia accedendo al tuo account **Intlayer**.',
    button: 'Accedi al tuo account',
    footer:
      'Se hai domande o hai bisogno di aiuto per iniziare, non esitare a rispondere a questa e-mail. Siamo qui per aiutarti!',
  },
  'en-GB': englishCopy,
  pt: {
    subject: 'Bem-vindo ao Intlayer!',
    heading: 'Bem-vindo ao **Intlayer**',
    body: 'Estamos felizes em ter você conosco! Comece fazendo login em sua conta **Intlayer**.',
    button: 'Entrar em sua conta',
    footer:
      'Se você tiver alguma dúvida ou precisar de ajuda para começar, sinta-se à vontade para responder a este e-mail. Estamos aqui para ajudar!',
  },
  hi: {
    subject: 'Intlayer में आपका स्वागत है!',
    heading: '**Intlayer** में आपका स्वागत है',
    body: 'हमें आपको अपने साथ जोड़कर खुशी हो रही है! अपने **Intlayer** खाते में लॉग इन करके शुरुआत करें।',
    button: 'अपने खाते में लॉग इन करें',
    footer:
      'यदि आपके कोई प्रश्न हैं या शुरुआत करने में मदद चाहिए, तो बेझिझक इस ईमेल का उत्तर दें। हम आपकी मदद के लिए यहाँ हैं!',
  },
  tr: {
    subject: "Intlayer'a hoş geldiniz!",
    preview: "Intlayer'a Hoş Geldiniz!",
    heading: "**Intlayer**'a Hoş Geldiniz",
    body: 'Sizi aramızda görmekten heyecan duyuyoruz! **Intlayer** hesabınıza giriş yaparak başlayın.',
    button: 'Hesabınıza Giriş Yapın',
    footer:
      'Herhangi bir sorunuz varsa veya başlamak için yardıma ihtiyacınız olursa, bu e-postayı yanıtlamaktan çekinmeyin. Yardım etmek için buradayız!',
  },
  pl: {
    subject: 'Witaj w Intlayer!',
    heading: 'Witaj w **Intlayer**',
    greeting: 'Cześć {username},',
    body: 'Cieszymy się, że jesteś z nami! Zacznij od zalogowania się na swoje konto **Intlayer**.',
    button: 'Zaloguj się do swojego konta',
    copyLink: 'lub skopiuj i wklej ten adres URL do swojej przeglądarki:',
    footer:
      'Jeśli masz jakieś pytania lub potrzebujesz pomocy na początek, śmiało odpowiedz na ten e-mail. Jesteśmy tutaj, aby pomóc!',
  },
  id: {
    subject: 'Selamat datang di Intlayer!',
    heading: 'Selamat datang di **Intlayer**',
    body: 'Kami senang Anda bergabung! Mulailah dengan masuk ke akun**Intlayer** Anda.',
    button: 'Masuk ke Akun Anda',
    footer:
      'Jika Anda memiliki pertanyaan atau butuh bantuan untuk memulai, jangan ragu untuk membalas email ini. Kami di sini untuk membantu!',
  },
  vi: {
    subject: 'Chào mừng bạn đến với Intlayer!',
    heading: 'Chào mừng bạn đến với **Intlayer**',
    body: 'Chúng tôi rất vui mừng khi có bạn đồng hành! Hãy bắt đầu bằng cách đăng nhập vào tài khoản **Intlayer** của bạn.',
    button: 'Đăng nhập vào tài khoản của bạn',
    footer:
      'Nếu bạn có bất kỳ câu hỏi nào hoặc cần trợ giúp để bắt đầu, đừng ngần ngại trả lời email này. Chúng tôi luôn sẵn sàng hỗ trợ bạn!',
  },
  uk: {
    subject: 'Ласкаво просимо до Intlayer!',
    heading: 'Ласкаво просимо до **Intlayer**',
    body: 'Ми раді бачити вас у нашій команді! Почніть роботу, увійшовши у свій аккаунт **Intlayer**.',
    button: 'Увійти у свій аккаунт',
    copyLink: 'або скопіюйте та вставте це посилання у ваш браузер:',
    footer:
      'Якщо у вас виникли запитання або потрібна допомога, не соромтеся відповідати на цей лист. Ми тут, щоб допомогти!',
  },
  'he-IL': {
    subject: 'ברוכים הבאים ל-Intlayer!',
    heading: 'ברוכים הבאים ל-**Intlayer**',
    body: 'אנחנו שמחים שהצטרפתם! התחילו בהתחברות לחשבון **Intlayer** שלכם.',
    button: 'התחברות לחשבון',
    footer:
      'אם יש לכם שאלות או שאתם זקוקים לעזרה בצעדים הראשונים, אל תהססו להשיב להודעה זו. אנחנו כאן כדי לעזור!',
  },
};

/**
 * Localized subject of the welcome email.
 *
 * @param locale - The recipient locale.
 */
export const getWelcomeSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the welcome email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createWelcomeEmail = (locale?: Locale) => {
  const WelcomeEmail = ({ username, loginLink }: WelcomeEmailProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <ActionEmail
        locale={locale}
        copy={copy}
        username={username}
        actionUrl={loginLink}
      />
    );
  };

  WelcomeEmail.PreviewProps = {
    username: 'alanturing',
    loginLink: 'https://intlayer.org/login',
  } satisfies WelcomeEmailProps;

  return WelcomeEmail;
};

/** Preview of the react-email server. */
export default createWelcomeEmail();
