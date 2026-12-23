import type { Locale } from '@intlayer/types/allLocales';
import type { ReactNode } from 'react';
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  pixelBasedPreset,
  Section,
  Tailwind,
  Text,
} from 'react-email';

type ChildrenProps = { children: ReactNode };

/** Body paragraph. */
export const EmailText = ({ children }: ChildrenProps) => (
  <Text className="text-sm leading-6 text-black">{children}</Text>
);

/** Small grey paragraph. */
export const EmailSmallText = ({ children }: ChildrenProps) => (
  <Text className="text-xs leading-6 text-[#666666]">{children}</Text>
);

/** Black text that stands out in the grey footer. */
export const EmailHighlight = ({ children }: ChildrenProps) => (
  <span className="text-black">{children}</span>
);

/** Horizontal rule. */
export const EmailSeparator = () => (
  <Hr className="mx-0 my-6.5 w-full border border-solid border-[#eaeaea]" />
);

/** Separator followed by the small print. */
export const EmailFooter = ({ children }: ChildrenProps) => (
  <>
    <EmailSeparator />
    <EmailSmallText>{children}</EmailSmallText>
  </>
);

const buttonClassNames = {
  default:
    'rounded-md bg-[#000000] px-5 py-3 text-center text-xs font-semibold text-white no-underline',
  affiliate:
    'rounded bg-[#000000] px-5 py-3 text-center text-xs text-white no-underline',
  affiliateOutline:
    'rounded border border-solid border-[#000000] bg-white px-5 py-3 text-center text-xs text-black no-underline',
} as const;

export type EmailButtonProps = ChildrenProps & {
  href: string;
  variant?: keyof typeof buttonClassNames;
  /** Vertical margins of the button. */
  spacing?: string;
};

/** Centered call to action. */
export const EmailButton = ({
  href,
  variant = 'default',
  spacing = 'my-8',
  children,
}: EmailButtonProps) => (
  <Section className={`${spacing} text-center`}>
    <Button className={buttonClassNames[variant]} href={href}>
      {children}
    </Button>
  </Section>
);

/** Plain link in the text color. */
export const EmailTextLink = ({
  href,
  children,
}: ChildrenProps & { href: string }) => (
  <Link href={href} className="text-[#000000] no-underline">
    {children}
  </Link>
);

/** Visible URL, for the clients that do not open the button. */
export const EmailCopyLink = ({
  url,
  children = 'or copy and paste this URL into your browser:',
}: Partial<ChildrenProps> & { url: string }) => (
  <>
    <EmailText>{children}</EmailText>
    <Link href={url} className="text-xs text-[#8a8a8a] no-underline">
      {url}
    </Link>
  </>
);

export type EmailLayoutProps = ChildrenProps & {
  /** Locale of the copy, right-to-left for Arabic and Hebrew. */
  locale?: Locale;
  /** `lang` of the document. By default, only Hebrew declares its own. */
  lang?: string;
  previewText: string;
  heading: ReactNode;
};

/** Frame every email shares: document, inbox preview, logo and heading. */
export const EmailLayout = ({
  locale,
  lang = locale === 'he-IL' ? 'he' : 'en',
  previewText,
  heading,
  children,
}: EmailLayoutProps) => (
  <Html lang={lang} dir={locale === 'ar' || locale === 'he-IL' ? 'rtl' : 'ltr'}>
    <Head />
    <Preview>{previewText}</Preview>
    <Tailwind config={{ presets: [pixelBasedPreset] }}>
      <Body className="m-auto px-2 font-sans">
        <Container className="mx-auto my-10 max-w-116.25 rounded-xl border border-solid border-[#eaeaea] bg-white p-5">
          <Section className="mt-8">
            <Img
              src="https://intlayer.org/apple-touch-icon.png"
              width="40"
              height="37"
              alt="Intlayer"
              className="mx-auto my-0"
            />
          </Section>
          <Heading className="mx-0 my-7.5 p-0 text-center text-2xl font-normal text-black">
            {heading}
          </Heading>
          {children}
        </Container>
      </Body>
    </Tailwind>
  </Html>
);
