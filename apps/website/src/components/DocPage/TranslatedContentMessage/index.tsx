import { Button } from '@intlayer/design-system/button';
import { Popover, type PopoverXAlign } from '@intlayer/design-system/popover';
import { getLocalizedUrl } from 'intlayer';
import { Languages } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer, useLocale, useLocaleStorage } from 'react-intlayer';
import { Link } from '~/components/Link/Link';

type TranslatedContentMessageProps = {
  pageUrl: string;
  xAlign?: PopoverXAlign;
};

export const TranslatedContentMessage: FC<TranslatedContentMessageProps> = ({
  pageUrl,
  xAlign = 'end',
}) => {
  const { setLocale } = useLocaleStorage();
  const { locale, defaultLocale } = useLocale();
  const localizedUrl = getLocalizedUrl(pageUrl, defaultLocale);
  const { message, link } = useIntlayer('translated-content-message');

  if (locale === defaultLocale) return <></>;

  return (
    <Popover identifier="language">
      <Button
        label={message.value}
        Icon={Languages}
        variant="hoverable"
        size="custom"
        color="text"
        className="p-2"
        iconClassName="size-4"
      />
      <Popover.Detail
        identifier="language"
        className="flex min-w-64 flex-1 flex-col gap-2 p-3 text-sm text-muted-foreground"
        xAlign={xAlign}
      >
        <p>{message}</p>
        <Link
          to={localizedUrl}
          locale={defaultLocale}
          label={link.label.value}
          color="text"
          onClick={() => setLocale(defaultLocale)}
        >
          {link.content}
        </Link>
      </Popover.Detail>
    </Popover>
  );
};
