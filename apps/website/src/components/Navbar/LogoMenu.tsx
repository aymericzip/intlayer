import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import {
  CopyCheck,
  Copy as CopyIcon,
  Download,
  type IconComponent,
} from '@intlayer/design-system/icons';
import { playSound } from '@intlayer/design-system/utils';
import { type FC, type ReactNode, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

const LOGO_SVG_URL = '/logo.svg';
const LOGO_PNG_URL = '/android-chrome-512x512.png';
const COPIED_FEEDBACK_DURATION = 1500;

type LogoFormat = 'svg' | 'png';

const fetchFile = async (url: string): Promise<Response> => {
  const response = await fetch(url);

  if (!response.ok) throw new Error(`${url} answered ${response.status}`);

  return response;
};

/**
 * Copies a file to the clipboard. The clipboard receives the pending file:
 * Safari refuses a copy that starts after the download.
 */
const copyFile = (
  mimeType: string,
  content: Promise<Blob | string>
): Promise<void> =>
  navigator.clipboard.write([new ClipboardItem({ [mimeType]: content })]);

const copyLogo = (format: LogoFormat): Promise<void> =>
  format === 'svg'
    ? copyFile(
        'text/plain',
        fetchFile(LOGO_SVG_URL)
          .then((response) => response.text())
          .then((text) => new Blob([text], { type: 'text/plain' }))
      )
    : copyFile(
        'image/png',
        fetchFile(LOGO_PNG_URL).then((response) => response.blob())
      );

const downloadLogo = (format: LogoFormat): void => {
  const anchor = document.createElement('a');
  anchor.href = format === 'svg' ? LOGO_SVG_URL : LOGO_PNG_URL;
  anchor.download = `intlayer-logo.${format}`;
  anchor.click();
};

type LogoMenuItemProps = {
  label: string;
  Icon: IconComponent;
  onClick: () => void;
  children: ReactNode;
};

const LogoMenuItem: FC<LogoMenuItemProps> = ({
  label,
  Icon,
  onClick,
  children,
}) => (
  <Button
    variant="hoverable"
    color="custom"
    size="custom"
    roundedSize="lg"
    textAlign="left"
    isFullWidth
    label={label}
    onClick={onClick}
    className="px-2.5 py-2 text-text focus-visible:bg-text/5"
  >
    <span className="flex items-center gap-2.5 text-sm font-medium whitespace-nowrap">
      <Icon className="size-4 shrink-0 text-neutral" />
      {children}
    </span>
  </Button>
);

type LogoMenuProps = {
  /** Identifier of the parent `DropDown`. */
  identifier: string;
};

/** Menu of the navbar logo: copy or download it, as SVG or PNG. */
export const LogoMenu: FC<LogoMenuProps> = ({ identifier }) => {
  const { logo } = useIntlayer('navbar');
  const [copiedFormat, setCopiedFormat] = useState<LogoFormat | null>(null);

  useEffect(() => {
    if (!copiedFormat) return;

    const timer = setTimeout(
      () => setCopiedFormat(null),
      COPIED_FEEDBACK_DURATION
    );

    return () => clearTimeout(timer);
  }, [copiedFormat]);

  const handleCopy = async (format: LogoFormat) => {
    try {
      await copyLogo(format);
      setCopiedFormat(format);
      playSound('copy');
    } catch (error) {
      console.error('Failed to copy the logo: ', error);
    }
  };

  const copyItems = [
    { format: 'svg', label: logo.copyAsSvg.label },
    { format: 'png', label: logo.copyAsImage.label },
  ] as const;

  const downloadItems = [
    { format: 'svg', label: logo.downloadSvg.label },
    { format: 'png', label: logo.downloadPng.label },
  ] as const;

  return (
    <DropDown.Panel
      align="start"
      identifier={identifier}
      isOverable
      // Opens for the keyboard only: a click on the logo must not leave it open
      className="group-has-focus-visible/dropdown:pointer-events-auto group-has-focus-visible/dropdown:visible group-has-focus-visible/dropdown:translate-y-0 group-has-focus-visible/dropdown:scale-100 group-has-focus-visible/dropdown:opacity-100"
      smootherClassName="delay-0 group-hover/dropdown:delay-600"
    >
      <Container
        transparency="none"
        roundedSize="2xl"
        padding="none"
        className="min-w-48 border border-neutral/15 p-1.5 shadow-lg"
      >
        {copyItems.map(({ format, label }) => {
          const isCopied = copiedFormat === format;

          return (
            <LogoMenuItem
              key={format}
              label={label.value}
              Icon={isCopied ? CopyCheck : CopyIcon}
              onClick={() => handleCopy(format)}
            >
              {isCopied ? logo.copied : label}
            </LogoMenuItem>
          );
        })}

        <hr className="my-1.5 border-neutral/10" />

        {downloadItems.map(({ format, label }) => (
          <LogoMenuItem
            key={format}
            label={label.value}
            Icon={Download}
            onClick={() => downloadLogo(format)}
          >
            {label}
          </LogoMenuItem>
        ))}

        <output className="sr-only">{copiedFormat && logo.copied}</output>
      </Container>
    </DropDown.Panel>
  );
};
