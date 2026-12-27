import {
  PopoverStatic,
  type PopoverXAlign,
} from '@intlayer/design-system/popover';
import { GitHubLogo } from '@intlayer/design-system/social-networks';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '~/components/Link/Link';

export const ContributionMessage: FC<{
  githubUrl: string;
  xAlign?: PopoverXAlign;
}> = ({ githubUrl, xAlign = 'end' }) => {
  const { contribution } = useIntlayer('contribution-message');

  return (
    <PopoverStatic identifier="contribute">
      <Link
        to={githubUrl}
        signal="documentation_edit_click"
        label={contribution.title.value}
        color="text"
        className="flex p-2"
        variant="hoverable"
      >
        <GitHubLogo className="size-4" />
      </Link>
      <PopoverStatic.Detail
        identifier="contribute"
        className="flex min-w-64 flex-1 flex-col gap-2 p-3 text-sm"
        xAlign={xAlign}
      >
        <strong>{contribution.title}</strong>
        <p className="text-muted-foreground">{contribution.text}</p>
        <Link
          to={githubUrl}
          signal="documentation_edit_click"
          label={contribution.title.value}
          color="text"
        >
          {contribution.button}
        </Link>
      </PopoverStatic.Detail>
    </PopoverStatic>
  );
};
