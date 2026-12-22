import { type Dictionary, t } from 'intlayer';

const affiliationInvitationContent = {
  key: 'affiliation-invitation-page',
  content: {
    metadata: {
      description: t({
        en: 'Accept your Intlayer affiliate program invitation.',
        ar: 'اقبل دعوتك لبرنامج الشركاء التابعين لـ Intlayer.',
        de: 'Nehmen Sie Ihre Einladung zum Intlayer-Partnerprogramm an.',
        'en-GB': 'Accept your Intlayer affiliate program invitation.',
        es: 'Acepte su invitación al programa de afiliados de Intlayer.',
        fr: "Acceptez votre invitation au programme d'affiliation Intlayer.",
        'he-IL': 'קבלו את ההזמנה שלכם לתוכנית השותפים של Intlayer.',
        hi: 'अपना Intlayer संबद्ध कार्यक्रम निमंत्रण स्वीकार करें।',
        id: 'Terima undangan program afiliasi Intlayer Anda.',
        it: 'Accetta il tuo invito al programma di affiliazione Intlayer.',
        ja: 'Intlayerアフィリエイトプログラムへの招待を承諾します。',
        ko: 'Intlayer 제휴 프로그램 초대를 수락하세요.',
        pl: 'Zaakceptuj zaproszenie do programu partnerskiego Intlayer.',
        pt: 'Aceite seu convite para o programa de afiliados da Intlayer.',
        ru: 'Примите приглашение в партнерскую программу Intlayer.',
        tr: 'Intlayer ortaklık programı davetinizi kabul edin.',
        uk: 'Прийміть запрошення до партнерської програми Intlayer.',
        vi: 'Chấp nhận lời mời tham gia chương trình liên kết Intlayer của bạn.',
        zh: '接受您的 Intlayer 联盟计划邀请。',
      }),
      title: t({
        en: 'Affiliate Invitation — Intlayer Studio',
        ar: 'دعوة الشريك — Intlayer Studio',
        de: 'Partner-Einladung — Intlayer Studio',
        'en-GB': 'Affiliate Invitation — Intlayer Studio',
        es: 'Invitación de afiliado — Intlayer Studio',
        fr: "Invitation d'affiliation — Intlayer Studio",
        'he-IL': 'הזמנת שותף — Intlayer Studio',
        hi: 'संबद्ध निमंत्रण — Intlayer Studio',
        id: 'Undangan Afiliasi — Intlayer Studio',
        it: 'Invito affiliato — Intlayer Studio',
        ja: 'アフィリエイト招待 — Intlayer Studio',
        ko: '제휴 초대 — Intlayer Studio',
        pl: 'Zaproszenie partnerskie — Intlayer Studio',
        pt: 'Convite de Afiliado — Intlayer Studio',
        ru: 'Приглашение партнёра — Intlayer Studio',
        tr: 'Ortaklık Daveti — Intlayer Studio',
        uk: 'Запрошення партнера — Intlayer Studio',
        vi: 'Lời mời đại lý — Intlayer Studio',
        zh: '联盟邀请 — Intlayer Studio',
      }),
    },
  },
  title: 'Affiliation invitation page content',
  description:
    'Metadata for the affiliation invitation page, including title and description to support SEO and multilingual optimization.',
  tags: ['affiliation', 'invitation', 'page metadata'],
} satisfies Dictionary;

export default affiliationInvitationContent;
