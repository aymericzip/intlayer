import type { Locale } from '@intlayer/types/allLocales';
import {
  renderCopy,
  resolveLocaleCopy,
  resolveTransactionalCopy,
  type TransactionalCopies,
} from './components/emailCopy';
import {
  EmailButton,
  EmailFooter,
  EmailHighlight,
  EmailLayout,
  EmailText,
  EmailTextLink,
} from './components/EmailLayout';

export type OAuthTokenCreatedEmailProps = {
  username: string;
  applicationName: string;
  scopes: string[];
  tokenDetailsUrl: string;
  securityLogUrl: string;
  supportUrl: string;
};

type OAuthTokenCreatedCopy = {
  heading: string;
  /**
   * Supports the `{applicationName}` placeholder, and the permissions as a list
   * (`{scopeList}`) or inline (`{scopes}`).
   */
  body: string;
  button: string;
  /** Supports the `{link}` placeholder, labelled by `securityLogLink`. */
  securityLog: string;
  securityLogLink: string;
  /** Supports the `{link}` placeholder, labelled by `supportLink`. */
  support: string;
  supportLink: string;
  /** Supports the `{username}` placeholder. */
  footer: string;
};

const englishCopy: TransactionalCopies<OAuthTokenCreatedCopy>['en'] = {
  subject:
    'A third-party OAuth application has been added to your Intlayer account',
  preview:
    'A third-party OAuth access key has been added to your Intlayer account',
  heading: 'A third-party OAuth access key has been added to your account',
  greeting: 'Hey {username}!',
  body: 'A third-party OAuth access key (**{applicationName}**) with the following permissions was recently authorized to access your account:{scopeList}',
  button: 'View Application Details',
  securityLog:
    'To see this and other security events for your account, visit {link}.',
  securityLogLink: 'your security log',
  support:
    'If you run into problems, please contact support by visiting {link}.',
  supportLink: 'our support page',
  footer:
    "This email was intended for {username}. If you were not expecting this email, you can ignore it. If you are concerned about your account's safety, please reply to this email to get in touch with us.",
};

const localeCopies: TransactionalCopies<OAuthTokenCreatedCopy> = {
  en: englishCopy,
  fr: {
    subject:
      'Une application OAuth tierce a été ajoutée à votre compte Intlayer',
    heading: 'Une application OAuth tierce a été ajoutée à votre compte',
    greeting: 'Salut {username} !',
    body: 'Une application OAuth tierce (**{applicationName}**) avec les permissions {scopes} a récemment été autorisée à accéder à votre compte.',
    button: "Voir les détails de l'application",
    securityLog:
      "Pour voir cet événement et d'autres événements de sécurité pour votre compte, visitez {link}.",
    securityLogLink: 'votre journal de sécurité',
    support:
      'Si vous rencontrez des problèmes, veuillez contacter le support en visitant {link}.',
    supportLink: 'notre page de support',
    footer:
      "Cet e-mail était destiné à {username}. Si vous n'attendiez pas cet e-mail, vous pouvez l'ignorer. Si vous êtes préoccupé par la sécurité de votre compte, veuillez répondre à cet e-mail pour nous contacter.",
  },
  es: {
    subject:
      'Una aplicación OAuth de terceros ha sido añadida a tu cuenta de Intlayer',
    preview:
      'Se ha añadido una aplicación OAuth de terceros a tu cuenta de Intlayer',
    heading: 'Se ha añadido una aplicación OAuth de terceros a tu cuenta',
    greeting: '¡Hola {username}!',
    body: 'Una aplicación OAuth de terceros (**{applicationName}**) con permisos {scopes} fue recientemente autorizada para acceder a tu cuenta.',
    button: 'Ver detalles de la aplicación',
    securityLog:
      'Para ver este y otros eventos de seguridad para tu cuenta, visita {link}.',
    securityLogLink: 'tu registro de seguridad',
    support:
      'Si tienes problemas, por favor contacta al soporte visitando {link}.',
    supportLink: 'nuestra página de soporte',
    footer:
      'Este correo fue enviado a {username}. Si no esperabas este correo, puedes ignorarlo. Si estás preocupado por la seguridad de tu cuenta, por favor responde a este correo para contactarte con nosotros.',
  },
  ru: {
    subject: 'Стороннее приложение OAuth было добавлено в ваш аккаунт Intlayer',
    preview:
      'К вашему аккаунту Intlayer был добавлен сторонний ключ доступа OAuth',
    heading: 'К вашему аккаунту был добавлен сторонний ключ доступа OAuth',
    greeting: 'Привет, {username}!',
    body: 'Сторонний ключ доступа OAuth (**{applicationName}**) со следующими разрешениями был недавно авторизован для доступа к вашему аккаунту:{scopeList}',
    button: 'Просмотреть сведения о приложении',
    securityLog:
      'Чтобы просмотреть это и другие события безопасности для вашего аккаунта, посетите {link}.',
    securityLogLink: 'ваш журнал безопасности',
    support:
      'Если у вас возникнут проблемы, обратитесь в службу поддержки, посетив {link}.',
    supportLink: 'нашу страницу поддержки',
    footer:
      'Это письмо предназначалось для {username}. Если вы не ожидали этого письма, вы можете его проигнорировать. Если вы обеспокоены безопасностью своего аккаунта, пожалуйста, ответьте на это письмо, чтобы связаться с нами.',
  },
  ja: {
    subject:
      'サードパーティのOAuthアプリケーションがIntlayerアカウントに追加されました',
    preview:
      'IntlayerアカウントにサードパーティのOAuthアクセスキーが追加されました',
    heading: 'アカウントにサードパーティのOAuthアクセスキーが追加されました',
    body: '最近、以下の権限を持つサードパーティのOAuthアクセスキー（**{applicationName}**）があなたのアカウントへのアクセスを許可されました：{scopeList}',
    button: 'アプリケーションの詳細を表示',
    securityLog:
      'このイベントやその他のセキュリティイベントを確認するには、{link}をご覧ください。',
    securityLogLink: 'セキュリティログ',
    support: '問題が発生した場合は、{link}からお問い合わせください。',
    supportLink: 'サポートページ',
    footer:
      'このメールは{username}様に送信されました。もしこのメールに心当たりがない場合は、無視していただいて構いません。アカウントの安全性が気になる場合は、このメールに返信してご連絡ください。',
  },
  ko: {
    subject: '제3자 OAuth 애플리케이션이 Intlayer 계정에 추가되었습니다',
    preview: 'Intlayer 계정에 타사 OAuth 액세스 키가 추가되었습니다',
    heading: '계정에 타사 OAuth 액세스 키가 추가되었습니다',
    greeting: '안녕하세요, {username}님!',
    body: '최근 다음 권한을 가진 타사 OAuth 액세스 키(**{applicationName}**)가 귀하의 계정에 액세스하도록 허용되었습니다:{scopeList}',
    button: '애플리케이션 상세 정보 보기',
    securityLog:
      '이 이벤트와 기타 보안 이벤트를 확인하려면 {link}를 방문하세요.',
    securityLogLink: '보안 로그',
    support: '문제가 발생하면 {link}를 방문하여 문의해 주세요.',
    supportLink: '지원 페이지',
    footer:
      '이 이메일은 {username}님을 위해 발송되었습니다. 만약 이 이메일을 기다리지 않으셨다면 무시하셔도 됩니다. 계정 보안이 걱정되신다면 이 이메일에 답장을 보내 저희에게 문의해 주세요.',
  },
  zh: {
    subject: '一个第三方 OAuth 应用程序已添加到您的 Intlayer 帐户',
    preview: '您的 Intlayer 账户已添加第三方 OAuth 访问密钥',
    heading: '您的账户已添加第三方 OAuth 访问密钥',
    body: '最近，一个具有以下权限的第三方 OAuth 访问密钥（**{applicationName}**）被授权访问您的账户：{scopeList}',
    button: '查看应用详情',
    securityLog: '要查看此事件及账户的其他安全事件，请访问您的 {link}。',
    securityLogLink: '安全日志',
    support: '如果您遇到问题，请访问 {link} 联系支持团队。',
    supportLink: '我们的支持页面',
    footer:
      '此邮件旨在发送给 {username}。如果您未请求此邮件，可以忽略它。如果您担心账户安全，请回复此邮件与我们联系。',
  },
  de: {
    subject:
      'Eine OAuth-Anwendung eines Drittanbieters wurde Ihrem Intlayer-Konto hinzugefügt',
    preview:
      'Ein OAuth-Zugriffsschlüssel eines Drittanbieters wurde Ihrem Intlayer-Konto hinzugefügt',
    heading:
      'Ein OAuth-Zugriffsschlüssel eines Drittanbieters wurde Ihrem Konto hinzugefügt',
    greeting: 'Hallo {username}!',
    body: 'Ein OAuth-Zugriffsschlüssel eines Drittanbieters (**{applicationName}**) mit den folgenden Berechtigungen wurde kürzlich für den Zugriff auf Ihr Konto autorisiert:{scopeList}',
    button: 'Anwendungsdetails anzeigen',
    securityLog:
      'Um dieses und andere Sicherheitsereignisse für Ihr Konto anzusehen, besuchen Sie {link}.',
    securityLogLink: 'Ihr Sicherheitsprotokoll',
    support:
      'Wenn Sie auf Probleme stoßen, kontaktieren Sie bitte den Support, indem Sie {link} besuchen.',
    supportLink: 'unsere Support-Seite',
    footer:
      'Diese E-Mail war für {username} gedacht. Wenn Sie diese E-Mail nicht erwartet haben, können Sie sie ignorieren. Wenn Sie Bedenken hinsichtlich der Sicherheit Ihres Kontos haben, antworten Sie bitte auf diese E-Mail, um mit uns in Kontakt zu treten.',
  },
  ar: {
    subject: 'تمت إضافة تطبيق OAuth لجهة خارجية إلى حساب Intlayer الخاص بك',
    preview: 'تمت إضافة مفتاح وصول OAuth خارجي إلى حساب Intlayer الخاص بك',
    heading: 'تمت إضافة مفتاح وصول OAuth خارجي إلى حسابك',
    greeting: 'أهلاً {username}!',
    body: 'تم مؤخراً تفويض مفتاح وصول OAuth خارجي (**{applicationName}**) بالصلاحيات التالية للوصول إلى حسابك:{scopeList}',
    button: 'عرض تفاصيل التطبيق',
    securityLog:
      'لمشاهدة هذا الحدث وأحداث الأمان الأخرى لحسابك، قم بزيارة {link}.',
    securityLogLink: 'سجل الأمان الخاص بك',
    support: 'إذا واجهت أي مشاكل، يرجى الاتصال بالدعم من خلال زيارة {link}.',
    supportLink: 'صفحة الدعم الخاصة بنا',
    footer:
      'هذا البريد الإلكتروني مخصص لـ {username}. إذا لم تكن تتوقع هذا البريد، يمكنك تجاهله. إذا كنت قلقاً بشأن أمان حسابك، فيرجى الرد على هذا البريد الإلكتروني للتواصل معنا.',
  },
  it: {
    subject:
      "Un'applicazione OAuth di terze parti è stata aggiunta al tuo account Intlayer",
    preview:
      'È stata aggiunta una chiave di accesso OAuth di terze parti al tuo account Intlayer',
    heading:
      'È stata aggiunta una chiave di accesso OAuth di terze parti al tuo account',
    greeting: 'Ehi {username}!',
    body: 'Una chiave di accesso OAuth di terze parti (**{applicationName}**) con i seguenti permessi è stata recentemente autorizzata ad accedere al tuo account:{scopeList}',
    button: 'Visualizza dettagli applicazione',
    securityLog:
      'Per vedere questo e altri eventi di sicurezza per il tuo account, visita il {link}.',
    securityLogLink: 'tuo registro di sicurezza',
    support: 'Se riscontri problemi, contatta il supporto visitando la {link}.',
    supportLink: 'nostra pagina di supporto',
    footer:
      'Questa e-mail era destinata a {username}. Se non ti aspettavi questa e-mail, puoi ignorarla. Se sei preoccupato per la sicurezza del tuo account, rispondi a questa e-mail per metterti in contatto con noi.',
  },
  'en-GB': {
    ...englishCopy,
    body: 'A third-party OAuth access key (**{applicationName}**) with the following permissions was recently authorised to access your account:{scopeList}',
  },
  pt: {
    subject:
      'Um aplicativo OAuth de terceiros foi adicionado à sua conta do Intlayer',
    preview:
      'Uma chave de acesso OAuth de terceiros foi adicionada à sua conta Intlayer',
    heading:
      'Uma chave de acesso OAuth de terceiros foi adicionada à sua conta',
    greeting: 'Olá {username}!',
    body: 'Uma chave de acesso OAuth de terceiros (**{applicationName}**) com as seguintes permissões foi recentemente autorizada a aceder à sua conta:{scopeList}',
    button: 'Ver detalhes da aplicação',
    securityLog:
      'Para ver este e outros eventos de segurança da sua conta, visite {link}.',
    securityLogLink: 'o seu registo de segurança',
    support: 'Se encontrar problemas, contacte o suporte visitando {link}.',
    supportLink: 'a nossa página de suporte',
    footer:
      'Este e-mail foi destinado a {username}. Se não esperava este e-mail, pode ignorá-lo. Se estiver preocupado com a segurança da sua conta, responda a este e-mail para entrar em contacto connosco.',
  },
  hi: {
    subject: 'आपके Intlayer खाते में एक तृतीय-पक्ष OAuth एप्लिकेशन जोड़ा गया है',
    preview: 'आपके Intlayer खाते में एक तृतीय-पक्ष OAuth एक्सेस कुंजी जोड़ी गई है',
    heading: 'आपके खाते में एक तृतीय-पक्ष OAuth एक्सेस कुंजी जोड़ी गई है',
    greeting: 'नमस्ते {username}!',
    body: 'हाल ही में आपके खाते तक पहुँचने के लिए निम्नलिखित अनुमतियों के साथ एक तृतीय-पक्ष OAuth एक्सेस कुंजी (**{applicationName}**) को अधिकृत किया गया था:{scopeList}',
    button: 'एप्लिकेशन विवरण देखें',
    securityLog:
      'अपने खाते के लिए इस और अन्य सुरक्षा घटनाओं को देखने के लिए, {link} पर जाएँ।',
    securityLogLink: 'अपने सुरक्षा लॉग',
    support:
      'यदि आपको कोई समस्या आती है, तो कृपया {link} पर जाकर सहायता से संपर्क करें।',
    supportLink: 'हमारे सहायता पृष्ठ',
    footer:
      'यह ईमेल {username} के लिए था। यदि आप इस ईमेल की अपेक्षा नहीं कर रहे थे, तो आप इसे नज़रअंदाज़ कर सकते हैं। यदि आप अपने खाते की सुरक्षा को लेकर चिंतित हैं, तो कृपया हमसे संपर्क करने के लिए इस ईमेल का उत्तर दें।',
  },
  tr: {
    subject: 'Intlayer hesabınıza üçüncü taraf bir OAuth uygulaması eklendi',
    preview:
      'Intlayer hesabınıza üçüncü taraf bir OAuth erişim anahtarı eklendi',
    heading: 'Hesabınıza üçüncü taraf bir OAuth erişim anahtarı eklendi',
    greeting: 'Merhaba {username}!',
    body: 'Yakın zamanda, aşağıdaki izinlere sahip üçüncü taraf bir OAuth erişim anahtarının (**{applicationName}**) hesabınıza erişmesine yetki verildi:{scopeList}',
    button: 'Uygulama Detaylarını Görüntüle',
    securityLog:
      'Hesabınızla ilgili bu ve diğer güvenlik olaylarını görmek için {link} ziyaret edin.',
    securityLogLink: 'güvenlik günlüğünüzü',
    support:
      'Bir sorunla karşılaşırsanız, lütfen {link} ziyaret ederek destekle iletişime geçin.',
    supportLink: 'destek sayfamızı',
    footer:
      'Bu e-posta {username} için gönderilmiştir. Eğer bu e-postayı beklemiyorsanız, dikkate almayabilirsiniz. Hesabınızın güvenliği konusunda endişeleriniz varsa, bizimle iletişime geçmek için lütfen bu e-postayı yanıtlayın.',
  },
  pl: {
    subject: 'Do Twojego konta Intlayer dodano aplikację OAuth innej firmy',
    preview:
      'Do Twojego konta Intlayer dodano klucz dostępu OAuth strony trzeciej',
    heading: 'Do Twojego konta dodano klucz dostępu OAuth strony trzeciej',
    greeting: 'Cześć {username}!',
    body: 'Klucz dostępu OAuth strony trzeciej (**{applicationName}**) z następującymi uprawnieniami został niedawno autoryzowany do dostępu do Twojego konta:{scopeList}',
    button: 'Zobacz szczegóły aplikacji',
    securityLog:
      'Aby zobaczyć to i inne zdarzenia bezpieczeństwa dla Twojego konta, odwiedź {link}.',
    securityLogLink: 'swój dziennik bezpieczeństwa',
    support:
      'Jeśli napotkasz problemy, skontaktuj się z pomocą techniczną, odwiedzając {link}.',
    supportLink: 'naszą stronę pomocy',
    footer:
      'Ta wiadomość e-mail była przeznaczona dla {username}. Jeśli nie spodziewałeś się tej wiadomości, możesz ją zignorować. Jeśli martwisz się o bezpieczeństwo swojego konta, odpowiedz na ten e-mail, aby się с nami skontaktować.',
  },
  id: {
    subject:
      'Aplikasi OAuth pihak ketiga telah ditambahkan ke akun Intlayer Anda',
    preview:
      'Kunci akses OAuth pihak ketiga telah ditambahkan ke akun Intlayer Anda',
    heading: 'Kunci akses OAuth pihak ketiga telah ditambahkan ke akun Anda',
    greeting: 'Halo {username}!',
    body: 'Kunci akses OAuth pihak ketiga (**{applicationName}**) dengan izin berikut baru saja diotorisasi untuk mengakses akun Anda:{scopeList}',
    button: 'Lihat Detail Aplikasi',
    securityLog:
      'Untuk melihat ini dan peristiwa keamanan lainnya untuk akun Anda, kunjungi {link}.',
    securityLogLink: 'log keamanan Anda',
    support:
      'Jika Anda mengalami masalah, silakan hubungi dukungan dengan mengunjungi {link}.',
    supportLink: 'halaman dukungan kami',
    footer:
      'Email ini ditujukan untuk {username}. Jika Anda tidak mengharapkan email ini, Anda dapat mengabaikannya. Jika Anda khawatir tentang keamanan akun Anda, silakan balas email ini untuk menghubungi kami.',
  },
  vi: {
    subject:
      'Một ứng dụng OAuth của bên thứ ba đã được thêm vào tài khoản Intlayer của bạn',
    preview:
      'Một khóa truy cập OAuth của bên thứ ba đã được thêm vào tài khoản Intlayer của bạn',
    heading:
      'Một khóa truy cập OAuth của bên thứ ba đã được thêm vào tài khoản của bạn',
    greeting: 'Chào {username}!',
    body: 'Một khóa truy cập OAuth của bên thứ ba (**{applicationName}**) với các quyền sau gần đây đã được ủy quyền để truy cập vào tài khoản của bạn:{scopeList}',
    button: 'Xem chi tiết ứng dụng',
    securityLog:
      'Để xem sự kiện này và các sự kiện bảo mật khác cho tài khoản của bạn, hãy truy cập {link}.',
    securityLogLink: 'nhật ký bảo mật của bạn',
    support:
      'Nếu bạn gặp sự cố, vui lòng liên hệ với bộ phận hỗ trợ bằng cách truy cập {link}.',
    supportLink: 'trang hỗ trợ của chúng tôi',
    footer:
      'Email này dành cho {username}. Nếu bạn không mong đợi email này, bạn có thể bỏ qua nó. Nếu bạn lo lắng về tính bảo mật của tài khoản, vui lòng phản hồi email này để liên hệ với chúng tôi.',
  },
  uk: {
    subject:
      'До вашого облікового запису Intlayer додано сторонній додаток OAuth',
    preview:
      'До вашого облікового запису Intlayer додано сторонній ключ доступу OAuth',
    heading: 'До вашого облікового запису додано сторонній ключ доступу OAuth',
    greeting: 'Привіт, {username}!',
    body: 'Сторонній ключ доступу OAuth (**{applicationName}**) із наступними дозволами нещодавно отримав доступ до вашого облікового запису:{scopeList}',
    button: 'Переглянути деталі програми',
    securityLog:
      'Щоб переглянути цю та інші події безпеки для вашого облікового запису, відвідайте {link}.',
    securityLogLink: 'ваш журнал безпеки',
    support:
      'Якщо у вас виникнуть проблеми, будь ласка, зверніться до служби підтримки, відвідавши {link}.',
    supportLink: 'нашу сторінку підтримки',
    footer:
      "Цей електронний лист був призначений для {username}. Якщо ви не очікували цього листа, ви можете його ігнорувати. Якщо ви стурбовані безпекою свого облікового запису, будь ласка, дайте відповідь на цей лист, щоб зв'язатися з нами.",
  },
  'he-IL': {
    subject: 'אפליקציית OAuth של צד שלישי נוספה לחשבון Intlayer שלכם',
    preview: 'מפתח גישה OAuth של צד שלישי נוסף לחשבון Intlayer שלכם',
    heading: 'מפתח גישה OAuth של צד שלישי נוסף לחשבון שלכם',
    greeting: 'היי {username}!',
    body: 'מפתח גישה OAuth של צד שלישי (**{applicationName}**) עם ההרשאות הבאות קיבל לאחרונה הרשאת גישה לחשבון שלכם:{scopeList}',
    button: 'הצגת פרטי האפליקציה',
    securityLog:
      'כדי לראות אירוע זה ואירועי אבטחה נוספים בחשבון שלכם, בקרו ב {link}.',
    securityLogLink: 'יומן האבטחה שלכם',
    support: 'אם נתקלתם בבעיה, פנו לתמיכה דרך {link}.',
    supportLink: 'דף התמיכה שלנו',
    footer:
      'הודעה זו נועדה עבור {username}. אם לא ציפיתם להודעה זו, ניתן להתעלם ממנה. אם אתם חוששים לאבטחת החשבון שלכם, השיבו להודעה זו כדי ליצור איתנו קשר.',
  },
};

/**
 * Localized subject of the OAuth access key creation email.
 *
 * @param locale - The recipient locale.
 */
export const getOAuthTokenCreatedSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the OAuth access key creation email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createOAuthTokenCreatedEmail = (locale?: Locale) => {
  const OAuthTokenCreatedEmail = ({
    username,
    applicationName,
    scopes,
    tokenDetailsUrl,
    securityLogUrl,
    supportUrl,
  }: OAuthTokenCreatedEmailProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <EmailLayout
        locale={locale}
        previewText={copy.preview}
        heading={copy.heading}
      >
        <EmailText>{renderCopy(copy.greeting, { username })}</EmailText>
        <EmailText>
          {renderCopy(copy.body, {
            applicationName,
            scopes: scopes.join(', '),
            scopeList: (
              <ul>
                {scopes.map((scope) => (
                  <li key={scope}>{scope}</li>
                ))}
              </ul>
            ),
          })}
        </EmailText>
        <EmailButton href={tokenDetailsUrl}>{copy.button}</EmailButton>
        <EmailText>
          {renderCopy(copy.securityLog, {
            link: (
              <EmailTextLink href={securityLogUrl}>
                {copy.securityLogLink}
              </EmailTextLink>
            ),
          })}
        </EmailText>
        <EmailText>
          {renderCopy(copy.support, {
            link: (
              <EmailTextLink href={supportUrl}>
                {copy.supportLink}
              </EmailTextLink>
            ),
          })}
        </EmailText>
        <EmailFooter>
          {renderCopy(copy.footer, {
            username: <EmailHighlight>{username}</EmailHighlight>,
          })}
        </EmailFooter>
      </EmailLayout>
    );
  };

  OAuthTokenCreatedEmail.PreviewProps = {
    username: 'aymericzip',
    applicationName: 'Postman',
    scopes: ['read:user', 'user:email'],
    tokenDetailsUrl:
      'https://intlayer.org/settings/connections/applications/Ov23li230j1cbJfa4SPW',
    securityLogUrl: 'https://intlayer.org/settings/security-log',
    supportUrl: 'https://intlayer.org/contact',
  } satisfies OAuthTokenCreatedEmailProps;

  return OAuthTokenCreatedEmail;
};

/** Preview of the react-email server. */
export default createOAuthTokenCreatedEmail();
