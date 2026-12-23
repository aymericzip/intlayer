'use client';

import { useMutation } from '@tanstack/react-query';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useAuditAPI } from '../../api/useIntlayerAPI';
import { Button } from '../Button';
import { AuditedPages } from './AuditedPages';
import { PagePicker } from './PagePicker';
import { useFullSiteAudit } from './useFullSiteAudit';

type FullSiteAuditProps = {
  /** URL of the site, whose sitemap lists the pages to choose from. */
  url: string;
  /** Pages already known, instead of reading them from the sitemap. */
  knownUrls?: string[];
  /** Shown in place of the audit button to a visitor who has to sign in. */
  signInAction?: ReactNode;
};

/** Audit of several pages: choose them, then follow their results. */
export const FullSiteAudit: FC<FullSiteAuditProps> = ({
  url,
  knownUrls,
  signInAction,
}) => {
  const { wantToAnalyzeFullSite, fullSiteAudit, discoveringUrlsButton } =
    useIntlayer('full-site-audit');
  const auditAPI = useAuditAPI();
  const [isPicking, setIsPicking] = useState(false);
  const { audit, isActive, isStarting, start, ...controls } =
    useFullSiteAudit();

  const {
    data: discoveredUrls,
    mutate: discoverUrls,
    isPending: isDiscovering,
  } = useMutation({
    mutationKey: ['audit-discover-urls'],
    mutationFn: async (siteUrl: string) => {
      const { urls } = await auditAPI.discoverUrls({ url: siteUrl });
      return urls.length > 0 ? urls : [siteUrl];
    },
    onSuccess: () => setIsPicking(true),
  });

  const urls = knownUrls ?? discoveredUrls ?? [];

  if (isPicking) {
    return (
      <PagePicker
        urls={urls}
        isStarting={isStarting}
        onCancel={() => setIsPicking(false)}
        onStart={(selectedUrls) =>
          start(
            { url, urls: selectedUrls },
            { onSuccess: () => setIsPicking(false) }
          )
        }
      />
    );
  }

  return (
    <>
      {audit && (
        <AuditedPages audit={audit} isActive={isActive} {...controls} />
      )}
      {!isActive && (
        <section className="flex flex-wrap items-center justify-between gap-4 border-t border-text/10 p-6 @3xl:px-10 @3xl:py-8">
          <p className="text-lg font-medium text-text">
            {wantToAnalyzeFullSite}
          </p>
          {signInAction ?? (
            <Button
              label={fullSiteAudit.value}
              color="text"
              size="md"
              roundedSize="full"
              isLoading={isDiscovering}
              onClick={() =>
                urls.length > 0 ? setIsPicking(true) : discoverUrls(url)
              }
            >
              {isDiscovering ? discoveringUrlsButton : fullSiteAudit}
            </Button>
          )}
        </section>
      )}
    </>
  );
};
