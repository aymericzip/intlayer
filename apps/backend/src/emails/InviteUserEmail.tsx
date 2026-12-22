import type { Locale } from '@intlayer/types/allLocales';
import { Link } from 'react-email';
import { ActionEmail, type ActionEmailCopy } from './components/ActionEmail';
import {
  fillPlaceholders,
  renderCopy,
  resolveLocaleCopy,
  resolveTransactionalCopy,
  type TransactionalCopies,
} from './components/emailCopy';
import { EmailHighlight } from './components/EmailLayout';

export type InviteUserEmailProps = {
  username: string;
  invitedByUsername: string;
  invitedByEmail: string;
  organizationName: string;
  inviteLink: string;
  inviteFromIp: string;
  inviteFromLocation: string;
};

type InviteUserCopy = ActionEmailCopy & {
  /**
   * Fills the `{location}` placeholder of the footer when the location is
   * known. Supports the `{inviteFromLocation}` placeholder.
   */
  location: string;
};

const englishCopy: TransactionalCopies<InviteUserCopy>['en'] = {
  subject: 'You have been invited to join Intlayer',
  preview: 'Join {invitedByUsername} on Intlayer',
  heading: 'Join **{organizationName}** on **Intlayer**',
  body: '**{invitedByUsername}** ({invitedByEmail}) has invited you to the **{organizationName}** team on **Intlayer**.',
  button: 'Join the team',
  location: 'located in {inviteFromLocation}',
  footer:
    "This invitation was intended for {username}. This invite was sent from {inviteFromIp} {location}. If you were not expecting this invitation, you can ignore this email. If you are concerned about your account's safety, please reply to this email to get in touch with us.",
};

const localeCopies: TransactionalCopies<InviteUserCopy> = {
  en: englishCopy,
  fr: {
    subject: 'Vous êtes invité à rejoindre Intlayer',
    preview: 'Rejoignez {invitedByUsername} sur Intlayer',
    heading: 'Rejoignez **{organizationName}** sur **Intlayer**',
    body: "**{invitedByUsername}** ({invitedByEmail}) vous a invité à rejoindre l'équipe de **{organizationName}** sur **Intlayer**.",
    button: "Rejoindre l'équipe",
    location: ', située à {inviteFromLocation}',
    footer:
      "Cette invitation était destinée à {username}. Cette invitation a été envoyée depuis {inviteFromIp}{location}. Si vous n'attendiez pas cette invitation, vous pouvez ignorer cet email. Si vous êtes préoccupé par la sécurité de votre compte, veuillez répondre à cet email pour nous contacter.",
  },
  es: {
    subject: 'Has sido invitado a unirte a Intlayer',
    preview: 'Únete a {invitedByUsername} en Intlayer',
    heading: 'Únete a **{organizationName}** en **Intlayer**',
    body: '**{invitedByUsername}** ({invitedByEmail}) te ha invitado a unirte al equipo de **{organizationName}** en **Intlayer**.',
    button: 'Unirse al equipo',
    location: ', ubicada en {inviteFromLocation}',
    footer:
      'Esta invitación estaba destinada para {username}. Esta invitación fue enviada desde {inviteFromIp}{location}. Si no esperabas esta invitación, puedes ignorar este correo. Si estás preocupado por la seguridad de tu cuenta, por favor responde a este correo para contactarte con nosotros.',
  },
  ru: {
    subject: 'Вы были приглашены присоединиться к Intlayer',
    preview: 'Присоединяйтесь к {invitedByUsername} в Intlayer',
    heading: 'Присоединяйтесь к **{organizationName}** в **Intlayer**',
    body: '**{invitedByUsername}** ({invitedByEmail}) пригласил вас в команду **{organizationName}** в **Intlayer**.',
    button: 'Присоединиться к команде',
    location: ', находящегося в {inviteFromLocation}',
    footer:
      'Это приглашение предназначалось для {username}. Это приглашение было отправлено с IP {inviteFromIp}{location}. Если вы не ожидали этого приглашения, вы можете проигнорировать это письмо. Если вы обеспокоены безопасностью своего аккаунта, пожалуйста, ответьте на это письмо, чтобы связаться с нами.',
  },
  ja: {
    subject: 'Intlayerへの招待が届きました',
    preview: 'Intlayerで{invitedByUsername}に参加しましょう',
    heading: '**Intlayer**の**{organizationName}**に参加しましょう',
    body: '**{invitedByUsername}** ({invitedByEmail}) さんが、あなたを**Intlayer**の**{organizationName}**チームに招待しました。',
    button: 'チームに参加する',
    location: '（場所：{inviteFromLocation}）',
    footer:
      'この招待状は{username}様宛に送られました。この招待状は IP {inviteFromIp}{location}から送信されました。もしこの招待に心当たりがない場合は、このメールを無視してください。アカウントの安全性が気になる場合は、このメールに返信してご連絡ください。',
  },
  ko: {
    subject: 'Intlayer에 초대되었습니다',
    preview: 'Intlayer에서 {invitedByUsername}님과 함께하세요',
    heading: '**Intlayer**에서 **{organizationName}** 팀에 참여하세요',
    body: '**{invitedByUsername}** ({invitedByEmail})님이 당신을 **Intlayer**의 **{organizationName}** 팀으로 초대했습니다.',
    button: '팀 참여하기',
    location: '(위치: {inviteFromLocation})',
    footer:
      '이 초대는 {username}님을 위해 발송되었습니다. 이 초대는 IP {inviteFromIp}{location}에서 전송되었습니다. 만약 이 초대를 기다리지 않으셨다면 이 이메일을 무시하셔도 됩니다. 계정 보안이 걱정되신다면 이 이메일에 답장을 보내 저희에게 문의해 주세요.',
  },
  zh: {
    subject: '您已受邀加入 Intlayer',
    preview: '在 Intlayer 上加入 {invitedByUsername}',
    heading: '在 **Intlayer** 上加入 **{organizationName}**',
    body: '**{invitedByUsername}** ({invitedByEmail}) 邀请您加入 **Intlayer** 上的 **{organizationName}** 团队。',
    button: '加入团队',
    location: '（位于 {inviteFromLocation}）',
    footer:
      '此邀请旨在发送给 {username}。此邀请发送自 IP {inviteFromIp}{location}。如果您没有预料到此邀请，可以忽略此邮件。如果您担心账户安全，请回复此邮件与我们联系。',
  },
  de: {
    subject: 'Sie wurden eingeladen, Intlayer beizutreten',
    preview: 'Treten Sie {invitedByUsername} auf Intlayer bei',
    heading: 'Treten Sie **{organizationName}** auf **Intlayer** bei',
    body: '**{invitedByUsername}** ({invitedByEmail}) hat Sie eingeladen, dem Team **{organizationName}** auf **Intlayer** beizutreten.',
    button: 'Dem Team beitreten',
    location: ' aus {inviteFromLocation}',
    footer:
      'Diese Einladung war für {username} gedacht. Diese Einladung wurde von der IP-Adresse {inviteFromIp} gesendet{location}. Wenn Sie diese Einladung nicht erwartet haben, können Sie diese E-Mail ignorieren. Wenn Sie Bedenken hinsichtlich der Sicherheit Ihres Kontos haben, antworten Sie bitte auf diese E-Mail, um mit uns in Kontakt zu treten.',
  },
  ar: {
    subject: 'لقد تم دعوتك للانضمام إلى Intlayer',
    preview: 'انضم إلى {invitedByUsername} على Intlayer',
    heading: 'انضم إلى **{organizationName}** على **Intlayer**',
    body: 'قام **{invitedByUsername}** ({invitedByEmail}) بدعوتك للانضمام إلى فريق **{organizationName}** على **Intlayer**.',
    button: 'الانضمام إلى الفريق',
    location: ' الموجود في {inviteFromLocation}',
    footer:
      'كانت هذه الدعوة مخصصة لـ {username}. تم إرسال هذه الدعوة من عنوان IP {inviteFromIp}{location}. إذا لم تكن تتوقع هذه الدعوة، يمكنك تجاهل هذا البريد الإلكتروني. إذا كنت قلقاً بشأن أمان حسابك، فيرجى الرد على هذا البريد الإلكتروني للتواصل معنا.',
  },
  it: {
    subject: 'Sei stato invitato a unirti a Intlayer',
    preview: 'Unisciti a {invitedByUsername} su Intlayer',
    heading: 'Unisciti a **{organizationName}** su **Intlayer**',
    body: '**{invitedByUsername}** ({invitedByEmail}) ti ha invitato a unirti al team **{organizationName}** su **Intlayer**.',
    button: 'Unisciti al team',
    location: ' situato a {inviteFromLocation}',
    footer:
      "Questo invito era destinato a {username}. Questo invito è stato inviato dall'IP {inviteFromIp}{location}. Se non ti aspettavi questo invito, puoi ignorare questa e-mail. Se sei preoccupato per la sicurezza del tuo account, rispondi a questa e-mail per metterti in contatto con noi.",
  },
  'en-GB': englishCopy,
  pt: {
    subject: 'Você foi convidado a se juntar ao Intlayer',
    preview: 'Junte-se a {invitedByUsername} no Intlayer',
    heading: 'Junte-se a **{organizationName}** no **Intlayer**',
    body: '**{invitedByUsername}** ({invitedByEmail}) convidou você para a equipe **{organizationName}** no **Intlayer**.',
    button: 'Juntar-se à equipe',
    location: ' localizado em {inviteFromLocation}',
    footer:
      'Este convite foi destinado a {username}. Este convite foi enviado do IP {inviteFromIp}{location}. Se você não esperava este convite, pode ignorar este e-mail. Se estiver preocupado com a segurança da sua conta, responda a este e-mail para entrar em contato conosco.',
  },
  hi: {
    subject: 'आपको Intlayer में शामिल होने के लिए आमंत्रित किया गया है',
    preview: 'Intlayer पर {invitedByUsername} के साथ जुड़ें',
    heading: '**Intlayer** पर **{organizationName}** में शामिल हों',
    body: '**{invitedByUsername}** ({invitedByEmail}) ने आपको **Intlayer** पर **{organizationName}** टीम में शामिल होने के लिए आमंत्रित किया है।',
    button: 'टीम में शामिल हों',
    location: 'से भेजा गया था जो {inviteFromLocation} में स्थित है। ',
    footer:
      'यह आमंत्रण {username} के लिए था। यह आमंत्रण IP {inviteFromIp} {location}यदि आप इस आमंत्रण की अपेक्षा नहीं कर रहे थे, तो आप इस ईमेल को नज़रअंदाज़ कर सकते हैं। यदि आप अपने खाते की सुरक्षा को लेकर चिंतित हैं, तो कृपया हमसे संपर्क करने के लिए इस ईमेल का उत्तर दें।',
  },
  tr: {
    subject: "Intlayer'a katılmanız için davet edildiniz",
    preview: "Intlayer'da {invitedByUsername}'a katılın",
    heading: "**Intlayer**'da **{organizationName}** ekibine katılın",
    body: "**{invitedByUsername}** ({invitedByEmail}), sizi **Intlayer**'daki **{organizationName}** ekibine davet etti.",
    button: 'Ekibe katıl',
    location: '({inviteFromLocation})',
    footer:
      'Bu davet {username} için gönderilmiştir. Bu davet {inviteFromIp} IP adresinden {location}gönderilmiştir. Eğer bu daveti beklemiyorsanız, bu e-postayı dikkate almayabilirsiniz. Hesabınızın güvenliği konusunda endişeleriniz varsa, bizimle iletişime geçmek için lütfen bu e-postayı yanıtlayın.',
  },
  pl: {
    subject: 'Zostałeś zaproszony do dołączenia do Intlayer',
    preview: 'Dołącz do {invitedByUsername} w Intlayer',
    heading: 'Dołącz do **{organizationName}** w **Intlayer**',
    body: '**{invitedByUsername}** ({invitedByEmail}) zaprosił Cię do zespołu **{organizationName}** w **Intlayer**.',
    button: 'Dołącz do zespołu',
    location: ' z lokalizacji {inviteFromLocation}',
    footer:
      'To zaproszenie było przeznaczone dla {username}. Zaproszenie zostało wysłane z adresu IP {inviteFromIp}{location}. Jeśli nie spodziewałeś się tego zaproszenia, możesz zignorować tę wiadomość. Jeśli martwisz się o bezpieczeństwo swojego konta, odpowiedz na ten e-mail, aby się z nami skontaktować.',
  },
  id: {
    subject: 'Anda telah diundang untuk bergabung dengan Intlayer',
    preview: 'Bergabunglah dengan {invitedByUsername} di Intlayer',
    heading: 'Bergabunglah dengan **{organizationName}** di **Intlayer**',
    body: '**{invitedByUsername}** ({invitedByEmail}) telah mengundang Anda untuk bergabung dengan tim **{organizationName}** di **Intlayer**.',
    button: 'Bergabung dengan tim',
    location: ' yang berlokasi di {inviteFromLocation}',
    footer:
      'Undangan ini ditujukan untuk {username}. Undangan ini dikirim dari IP {inviteFromIp}{location}. Jika Anda tidak mengharapkan undangan ini, Anda dapat mengabaikan email ini. Jika Anda khawatir tentang keamanan akun Anda, silakan balas email ini untuk menghubungi kami.',
  },
  vi: {
    subject: 'Bạn đã được mời tham gia Intlayer',
    preview: 'Tham gia cùng {invitedByUsername} trên Intlayer',
    heading: 'Tham gia cùng **{organizationName}** trên **Intlayer**',
    body: '**{invitedByUsername}** ({invitedByEmail}) đã mời bạn tham gia đội ngũ **{organizationName}** trên **Intlayer**.',
    button: 'Tham gia đội ngũ',
    location: ' tại {inviteFromLocation}',
    footer:
      'Lời mời này dành cho {username}. Lời mời này đã được gửi từ IP {inviteFromIp}{location}. Nếu bạn không mong đợi lời mời này, bạn có thể bỏ qua email này. Nếu bạn lo lắng về tính bảo mật của tài khoản, vui lòng phản hồi email này để liên hệ với chúng tôi.',
  },
  uk: {
    subject: 'Вас запросили приєднатися до Intlayer',
    preview: 'Приєднуйтесь до {invitedByUsername} в Intlayer',
    heading: 'Приєднуйтесь до **{organizationName}** в **Intlayer**',
    body: '**{invitedByUsername}** ({invitedByEmail}) запросив вас до команди **{organizationName}** в **Intlayer**.',
    button: 'Приєднатися до команди',
    location: ', що знаходиться в {inviteFromLocation}',
    footer:
      "Це запрошення було призначене для {username}. Це запрошення було відправлено з IP-адреси {inviteFromIp}{location}. Якщо ви не очікували цього запрошення, ви можете проігнорувати цей лист. Якщо ви стурбовані безпекою свого облікового запису, будь ласка, дайте відповідь на цей лист, щоб зв'язатися з нами.",
  },
  'he-IL': {
    subject: 'הוזמנתם להצטרף ל-Intlayer',
    preview: 'הצטרפו אל {invitedByUsername} ב-Intlayer',
    heading: 'הצטרפו אל **{organizationName}** ב-**Intlayer**',
    body: '**{invitedByUsername}** ({invitedByEmail}) הזמין/ה אתכם להצטרף לצוות **{organizationName}** ב-**Intlayer**.',
    button: 'הצטרפות לצוות',
    location: 'הממוקם ב-{inviteFromLocation}',
    footer:
      'הזמנה זו נועדה עבור {username}. ההזמנה נשלחה מ-{inviteFromIp} {location}. אם לא ציפיתם להזמנה זו, ניתן להתעלם מהודעה זו. אם אתם חוששים לאבטחת החשבון שלכם, השיבו להודעה זו כדי ליצור איתנו קשר.',
  },
};

/**
 * Localized subject of the organization invitation email.
 *
 * @param locale - The recipient locale.
 */
export const getInviteUserSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeCopies, locale).subject;

/**
 * Builds the organization invitation email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createInviteUserEmail = (locale?: Locale) => {
  const InviteUserEmail = ({
    username,
    invitedByUsername,
    invitedByEmail,
    organizationName,
    inviteLink,
    inviteFromIp,
    inviteFromLocation,
  }: InviteUserEmailProps) => {
    const copy = resolveTransactionalCopy(localeCopies, locale);

    return (
      <ActionEmail
        locale={locale}
        copy={copy}
        username={username}
        actionUrl={inviteLink}
        previewText={fillPlaceholders(copy.preview, { invitedByUsername })}
        values={{
          organizationName,
          invitedByUsername,
          invitedByEmail: (
            <Link
              href={`mailto:${invitedByEmail}`}
              className="text-[#8a8a8a] no-underline"
            >
              {invitedByEmail}
            </Link>
          ),
          inviteFromIp: <EmailHighlight>{inviteFromIp}</EmailHighlight>,
          location:
            inviteFromLocation &&
            renderCopy(copy.location, {
              inviteFromLocation: (
                <EmailHighlight>{inviteFromLocation}</EmailHighlight>
              ),
            }),
        }}
      />
    );
  };

  InviteUserEmail.PreviewProps = {
    username: 'alanturing',
    invitedByUsername: 'Alan',
    invitedByEmail: 'alan.turing@example.com',
    organizationName: 'Enigma',
    inviteLink: 'https://intlayer.org/teams/invite/foo',
    inviteFromIp: '204.13.x.x',
    inviteFromLocation: 'São Paulo, Brazil',
  } satisfies InviteUserEmailProps;

  return InviteUserEmail;
};

/** Preview of the react-email server. */
export default createInviteUserEmail();
