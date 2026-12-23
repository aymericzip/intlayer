import type { Locale } from '@intlayer/types/allLocales';
import {
  type EmailLocale,
  renderCopy,
  resolveLocaleCopy,
  fillPlaceholders,
} from './components/emailCopy';
import {
  EmailButton,
  EmailFooter,
  EmailLayout,
  EmailText,
} from './components/EmailLayout';

export type MissionRequestedReviewerEmailProps = {
  reviewerUsername: string;
  clientName: string;
  sourceLocale: string;
  targetLocales: string[];
  notes?: string;
  missionLink: string;
};

type MissionRequestedReviewerCopy = {
  /** Supports the `{clientName}` placeholder. */
  preview: string;
  heading: string;
  /** Supports the `{username}` placeholder. */
  greeting: string;
  /** Supports the `{clientName}` placeholder. */
  body: string;
  fromLabel: string;
  toLabel: string;
  messageLabel: string;
  action: string;
  button: string;
  /** Supports the `{clientName}` placeholder. */
  footer: string;
};

const englishCopy: MissionRequestedReviewerCopy = {
  preview: '{clientName} sent you a translation request',
  heading: 'New **translation request**',
  greeting: 'Hello {username},',
  body: '**{clientName}** just sent you a translation request on **Intlayer**. Here are the details:',
  fromLabel: 'From:',
  toLabel: 'To:',
  messageLabel: 'Message:',
  action:
    'Review the request and make your own offer directly in your dashboard. The client is waiting to hear from you!',
  button: 'View request & make an offer',
  footer:
    'You are free to set your own price and terms for this mission. Intlayer simply connects you with clients — the deal is between you and {clientName}.',
};

const localeCopies: Record<EmailLocale, MissionRequestedReviewerCopy> = {
  en: englishCopy,
  fr: {
    preview: '{clientName} vous a envoyé une demande de traduction',
    heading: 'Nouvelle **demande de traduction**',
    greeting: 'Bonjour {username},',
    body: '**{clientName}** vient de vous envoyer une demande de traduction sur **Intlayer**. Voici les détails :',
    fromLabel: 'De :',
    toLabel: 'Vers :',
    messageLabel: 'Message :',
    action:
      'Examinez la demande et faites votre propre offre directement depuis votre tableau de bord. Le client attend votre réponse !',
    button: 'Voir la demande et faire une offre',
    footer:
      "Vous êtes libre de fixer votre propre prix et vos propres conditions. Intlayer vous met simplement en relation avec des clients — l'accord se fait directement entre vous et {clientName}.",
  },
  es: {
    preview: '{clientName} te envió una solicitud de traducción',
    heading: 'Nueva **solicitud de traducción**',
    greeting: 'Hola {username},',
    body: '**{clientName}** acaba de enviarte una solicitud de traducción en **Intlayer**. Aquí están los detalles:',
    fromLabel: 'De:',
    toLabel: 'A:',
    messageLabel: 'Mensaje:',
    action:
      'Revisa la solicitud y haz tu propia oferta directamente desde tu panel. ¡El cliente está esperando tu respuesta!',
    button: 'Ver solicitud y hacer oferta',
    footer:
      'Eres libre de establecer tu propio precio y condiciones. Intlayer simplemente te conecta con clientes — el acuerdo es entre tú y {clientName}.',
  },
  'en-GB': englishCopy,
  ru: {
    preview: '{clientName} отправил(а) вам запрос на перевод',
    heading: 'Новый **запрос на перевод**',
    greeting: 'Здравствуйте, {username},',
    body: '**{clientName}** только что отправил(а) вам запрос на перевод в **Intlayer**. Подробности:',
    fromLabel: 'С языка:',
    toLabel: 'На язык:',
    messageLabel: 'Сообщение:',
    action:
      'Изучите запрос и сделайте своё предложение прямо в панели управления. Клиент ждёт вашего ответа!',
    button: 'Посмотреть запрос и сделать предложение',
    footer:
      'Вы сами устанавливаете цену и условия этой работы. Intlayer лишь помогает найти клиентов: договорённость заключается между вами и {clientName}.',
  },
  ja: {
    preview: '{clientName}さんから翻訳リクエストが届きました',
    heading: '新しい**翻訳リクエスト**',
    greeting: '{username}様、こんにちは。',
    body: '**{clientName}**さんから**Intlayer**で翻訳リクエストが届きました。詳細は以下のとおりです：',
    fromLabel: '翻訳元：',
    toLabel: '翻訳先：',
    messageLabel: 'メッセージ：',
    action:
      'リクエストを確認し、ダッシュボードから直接オファーを送ってください。クライアントがお返事をお待ちしています！',
    button: 'リクエストを見てオファーする',
    footer:
      '価格と条件は自由に設定できます。Intlayerはクライアントをご紹介するだけで、契約はあなたと{clientName}さんの間で結ばれます。',
  },
  ko: {
    preview: '{clientName}님이 번역 요청을 보냈습니다',
    heading: '새 **번역 요청**',
    greeting: '안녕하세요 {username}님,',
    body: '**{clientName}**님이 방금 **Intlayer**에서 번역 요청을 보냈습니다. 세부 정보는 다음과 같습니다:',
    fromLabel: '원본 언어:',
    toLabel: '대상 언어:',
    messageLabel: '메시지:',
    action:
      '요청을 검토하고 대시보드에서 직접 제안을 보내세요. 고객이 답변을 기다리고 있습니다!',
    button: '요청 보기 및 제안하기',
    footer:
      '이 작업의 가격과 조건은 자유롭게 정할 수 있습니다. Intlayer는 고객과 연결해 드릴 뿐이며, 계약은 회원님과 {clientName}님 사이에 이루어집니다.',
  },
  zh: {
    preview: '{clientName} 向您发送了翻译请求',
    heading: '新的**翻译请求**',
    greeting: '{username}，您好！',
    body: '**{clientName}** 刚刚在 **Intlayer** 上向您发送了翻译请求。详情如下：',
    fromLabel: '源语言：',
    toLabel: '目标语言：',
    messageLabel: '留言：',
    action:
      '请查看该请求，并直接在控制台中提出您的报价。客户正在等待您的回复！',
    button: '查看请求并报价',
    footer:
      '您可以自由设定此任务的价格和条款。Intlayer 仅为您联系客户，协议由您与 {clientName} 直接达成。',
  },
  de: {
    preview: '{clientName} hat Ihnen eine Übersetzungsanfrage gesendet',
    heading: 'Neue **Übersetzungsanfrage**',
    greeting: 'Hallo {username},',
    body: '**{clientName}** hat Ihnen gerade eine Übersetzungsanfrage auf **Intlayer** gesendet. Hier sind die Details:',
    fromLabel: 'Von:',
    toLabel: 'Nach:',
    messageLabel: 'Nachricht:',
    action:
      'Prüfen Sie die Anfrage und machen Sie Ihr Angebot direkt in Ihrem Dashboard. Der Kunde wartet auf Ihre Antwort!',
    button: 'Anfrage ansehen und Angebot machen',
    footer:
      'Preis und Bedingungen für diesen Auftrag legen Sie selbst fest. Intlayer stellt nur den Kontakt zu Kunden her – die Vereinbarung besteht zwischen Ihnen und {clientName}.',
  },
  ar: {
    preview: 'أرسل إليك {clientName} طلب ترجمة',
    heading: '**طلب ترجمة** جديد',
    greeting: 'أهلاً {username}،',
    body: 'أرسل إليك **{clientName}** للتو طلب ترجمة على **Intlayer**. إليك التفاصيل:',
    fromLabel: 'من:',
    toLabel: 'إلى:',
    messageLabel: 'الرسالة:',
    action: 'راجع الطلب وقدّم عرضك مباشرة من لوحة التحكم. العميل في انتظار ردك!',
    button: 'عرض الطلب وتقديم عرض',
    footer:
      'لك حرية تحديد السعر والشروط لهذه المهمة. تكتفي Intlayer بوصلك بالعملاء، والاتفاق يكون بينك وبين {clientName}.',
  },
  it: {
    preview: '{clientName} ti ha inviato una richiesta di traduzione',
    heading: 'Nuova **richiesta di traduzione**',
    greeting: 'Ciao {username},',
    body: '**{clientName}** ti ha appena inviato una richiesta di traduzione su **Intlayer**. Ecco i dettagli:',
    fromLabel: 'Da:',
    toLabel: 'A:',
    messageLabel: 'Messaggio:',
    action:
      'Esamina la richiesta e fai la tua offerta direttamente dalla tua dashboard. Il cliente aspetta la tua risposta!',
    button: 'Vedi la richiesta e fai un’offerta',
    footer:
      'Sei libero di stabilire il prezzo e le condizioni di questo incarico. Intlayer ti mette semplicemente in contatto con i clienti: l’accordo è tra te e {clientName}.',
  },
  pt: {
    preview: '{clientName} enviou uma solicitação de tradução para você',
    heading: 'Nova **solicitação de tradução**',
    greeting: 'Olá {username},',
    body: '**{clientName}** acabou de enviar uma solicitação de tradução para você na **Intlayer**. Aqui estão os detalhes:',
    fromLabel: 'De:',
    toLabel: 'Para:',
    messageLabel: 'Mensagem:',
    action:
      'Analise a solicitação e faça sua oferta diretamente no seu painel. O cliente está esperando sua resposta!',
    button: 'Ver solicitação e fazer oferta',
    footer:
      'Você é livre para definir o preço e as condições deste trabalho. A Intlayer apenas conecta você a clientes: o acordo é entre você e {clientName}.',
  },
  hi: {
    preview: '{clientName} ने आपको अनुवाद अनुरोध भेजा है',
    heading: 'नया **अनुवाद अनुरोध**',
    greeting: 'नमस्ते {username},',
    body: '**{clientName}** ने अभी **Intlayer** पर आपको एक अनुवाद अनुरोध भेजा है। विवरण इस प्रकार है:',
    fromLabel: 'स्रोत भाषा:',
    toLabel: 'लक्ष्य भाषा:',
    messageLabel: 'संदेश:',
    action:
      'अनुरोध देखें और सीधे अपने डैशबोर्ड से अपना प्रस्ताव दें। क्लाइंट आपके जवाब का इंतज़ार कर रहा है!',
    button: 'अनुरोध देखें और प्रस्ताव दें',
    footer:
      'इस काम की कीमत और शर्तें आप स्वयं तय कर सकते हैं। Intlayer केवल आपको क्लाइंट से जोड़ता है, समझौता आपके और {clientName} के बीच होता है।',
  },
  tr: {
    preview: '{clientName} size bir çeviri talebi gönderdi',
    heading: 'Yeni **çeviri talebi**',
    greeting: 'Merhaba {username},',
    body: '**{clientName}** az önce **Intlayer** üzerinden size bir çeviri talebi gönderdi. Ayrıntılar:',
    fromLabel: 'Kaynak dil:',
    toLabel: 'Hedef dil:',
    messageLabel: 'Mesaj:',
    action:
      'Talebi inceleyin ve teklifinizi doğrudan kontrol panelinizden verin. Müşteri yanıtınızı bekliyor!',
    button: 'Talebi görüntüle ve teklif ver',
    footer:
      'Bu işin fiyatını ve koşullarını belirlemekte özgürsünüz. Intlayer yalnızca sizi müşterilerle buluşturur; anlaşma sizinle {clientName} arasındadır.',
  },
  pl: {
    preview: '{clientName} wysyła Ci zlecenie tłumaczenia',
    heading: 'Nowe **zlecenie tłumaczenia**',
    greeting: 'Witaj {username},',
    body: '**{clientName}** wysyła Ci zlecenie tłumaczenia w **Intlayer**. Oto szczegóły:',
    fromLabel: 'Z języka:',
    toLabel: 'Na język:',
    messageLabel: 'Wiadomość:',
    action:
      'Zapoznaj się ze zleceniem i złóż ofertę bezpośrednio w swoim panelu. Klient czeka na Twoją odpowiedź!',
    button: 'Zobacz zlecenie i złóż ofertę',
    footer:
      'Cenę i warunki tego zlecenia ustalasz samodzielnie. Intlayer jedynie łączy Cię z klientami – umowa jest między Tobą a {clientName}.',
  },
  id: {
    preview: '{clientName} mengirimi Anda permintaan terjemahan',
    heading: '**Permintaan terjemahan** baru',
    greeting: 'Halo {username},',
    body: '**{clientName}** baru saja mengirimi Anda permintaan terjemahan di **Intlayer**. Berikut detailnya:',
    fromLabel: 'Dari:',
    toLabel: 'Ke:',
    messageLabel: 'Pesan:',
    action:
      'Tinjau permintaan ini dan ajukan penawaran Anda langsung dari dasbor. Klien menunggu kabar dari Anda!',
    button: 'Lihat permintaan & ajukan penawaran',
    footer:
      'Anda bebas menentukan harga dan ketentuan untuk pekerjaan ini. Intlayer hanya menghubungkan Anda dengan klien; kesepakatan terjadi antara Anda dan {clientName}.',
  },
  vi: {
    preview: '{clientName} đã gửi cho bạn một yêu cầu dịch thuật',
    heading: '**Yêu cầu dịch thuật** mới',
    greeting: 'Xin chào {username},',
    body: '**{clientName}** vừa gửi cho bạn một yêu cầu dịch thuật trên **Intlayer**. Chi tiết như sau:',
    fromLabel: 'Từ:',
    toLabel: 'Sang:',
    messageLabel: 'Tin nhắn:',
    action:
      'Hãy xem yêu cầu và đưa ra đề nghị của bạn ngay trên bảng điều khiển. Khách hàng đang chờ phản hồi của bạn!',
    button: 'Xem yêu cầu và gửi đề nghị',
    footer:
      'Bạn được tự do đặt giá và điều khoản cho công việc này. Intlayer chỉ kết nối bạn với khách hàng; thỏa thuận là giữa bạn và {clientName}.',
  },
  uk: {
    preview: '{clientName} надсилає вам запит на переклад',
    heading: 'Новий **запит на переклад**',
    greeting: 'Вітаємо, {username},',
    body: '**{clientName}** надсилає вам запит на переклад в **Intlayer**. Подробиці:',
    fromLabel: 'З мови:',
    toLabel: 'На мову:',
    messageLabel: 'Повідомлення:',
    action:
      'Перегляньте запит і зробіть свою пропозицію безпосередньо в панелі керування. Клієнт чекає на вашу відповідь!',
    button: 'Переглянути запит і зробити пропозицію',
    footer:
      'Ви самі визначаєте ціну й умови цієї роботи. Intlayer лише допомагає знайти клієнтів: домовленість укладається між вами та {clientName}.',
  },
  'he-IL': {
    preview: 'התקבלה בקשת תרגום מאת {clientName}',
    heading: '**בקשת תרגום** חדשה',
    greeting: 'שלום {username},',
    body: 'התקבלה עבורכם בקשת תרגום מאת **{clientName}** ב-**Intlayer**. הנה הפרטים:',
    fromLabel: 'משפת:',
    toLabel: 'לשפת:',
    messageLabel: 'הודעה:',
    action:
      'עיינו בבקשה והגישו הצעה משלכם ישירות מלוח הבקרה. הלקוח מחכה לתשובתכם!',
    button: 'צפייה בבקשה והגשת הצעה',
    footer:
      'אתם חופשיים לקבוע את המחיר והתנאים למשימה זו. Intlayer רק מחברת אתכם ללקוחות; ההסכם הוא ביניכם לבין {clientName}.',
  },
};

const localeSubjects: Record<EmailLocale, string> = {
  en: 'You have a new translation request — Intlayer',
  fr: 'Vous avez une nouvelle demande de traduction — Intlayer',
  es: 'Tienes una nueva solicitud de traducción — Intlayer',
  ru: 'У вас новый запрос на перевод — Intlayer',
  ja: '新しい翻訳リクエストがあります — Intlayer',
  ko: '새 번역 요청이 있습니다 — Intlayer',
  zh: '您有一个新的翻译请求 — Intlayer',
  de: 'Sie haben eine neue Übersetzungsanfrage — Intlayer',
  ar: 'لديك طلب ترجمة جديد — Intlayer',
  it: 'Hai una nuova richiesta di traduzione — Intlayer',
  'en-GB': 'You have a new translation request — Intlayer',
  pt: 'Você tem uma nova solicitação de tradução — Intlayer',
  hi: 'आपके पास एक नया अनुवाद अनुरोध है — Intlayer',
  tr: 'Yeni bir çeviri talebiniz var — Intlayer',
  pl: 'Masz nowe zlecenie tłumaczenia — Intlayer',
  id: 'Anda memiliki permintaan terjemahan baru — Intlayer',
  vi: 'Bạn có một yêu cầu dịch thuật mới — Intlayer',
  uk: 'У вас новий запит на переклад — Intlayer',
  'he-IL': 'יש לכם בקשת תרגום חדשה — Intlayer',
};

/**
 * Localized subject of the translation request email.
 *
 * @param locale - The recipient locale.
 */
export const getMissionRequestedReviewerSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeSubjects, locale);

/**
 * Builds the translation request email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createMissionRequestedReviewerEmail = (locale?: Locale) => {
  const MissionRequestedReviewerEmail = ({
    reviewerUsername,
    clientName,
    sourceLocale,
    targetLocales,
    notes,
    missionLink,
  }: MissionRequestedReviewerEmailProps) => {
    const copy = resolveLocaleCopy(localeCopies, locale);

    return (
      <EmailLayout
        locale={locale}
        previewText={fillPlaceholders(copy.preview, { clientName })}
        heading={renderCopy(copy.heading)}
      >
        <EmailText>
          {renderCopy(copy.greeting, { username: reviewerUsername })}
        </EmailText>
        <EmailText>{renderCopy(copy.body, { clientName })}</EmailText>
        <EmailText>
          <strong>{copy.fromLabel}</strong> {sourceLocale.toUpperCase()}
          <br />
          <strong>{copy.toLabel}</strong>{' '}
          {targetLocales
            .map((targetLocale) => targetLocale.toUpperCase())
            .join(', ')}
          {notes && (
            <>
              <br />
              <strong>{copy.messageLabel}</strong> {notes}
            </>
          )}
        </EmailText>
        <EmailText>{copy.action}</EmailText>
        <EmailButton href={missionLink}>{copy.button}</EmailButton>
        <EmailFooter>{renderCopy(copy.footer, { clientName })}</EmailFooter>
      </EmailLayout>
    );
  };

  MissionRequestedReviewerEmail.PreviewProps = {
    reviewerUsername: 'ada',
    clientName: 'Alan Turing',
    sourceLocale: 'en',
    targetLocales: ['fr', 'es'],
    notes: 'Please keep the brand names in English.',
    missionLink: 'https://marketplace.intlayer.org/missions/foo',
  } satisfies MissionRequestedReviewerEmailProps;

  return MissionRequestedReviewerEmail;
};

/** Preview of the react-email server. */
export default createMissionRequestedReviewerEmail();
