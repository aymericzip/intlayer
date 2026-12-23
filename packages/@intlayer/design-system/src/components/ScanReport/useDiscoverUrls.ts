'use client';

import { useMutation } from '@tanstack/react-query';
import { useAuditAPI } from '../../api/useIntlayerAPI';

/**
 * Lists the pages of a site from its sitemap. Without a sitemap, the page
 * itself is returned, as it can always be scanned.
 *
 * @param onDiscovered - Receives the URLs, never empty.
 */
export const useDiscoverUrls = (onDiscovered: (urls: string[]) => void) => {
  const auditAPI = useAuditAPI();

  return useMutation({
    mutationKey: ['audit-discover-urls'],
    mutationFn: async (siteUrl: string) => {
      const { urls } = await auditAPI.discoverUrls({ url: siteUrl });
      return urls.length > 0 ? urls : [siteUrl];
    },
    onSuccess: onDiscovered,
  });
};
