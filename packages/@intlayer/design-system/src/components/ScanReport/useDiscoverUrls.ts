'use client';

import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useAuditAPI } from '../../api/useIntlayerAPI';

/**
 * Lists the pages of a site from its sitemap, or from its links without one.
 * When none is found, the page itself is returned, as it can always be scanned.
 * Leaving the page cancels the request.
 *
 * @param onDiscovered - Receives the URLs, never empty.
 */
export const useDiscoverUrls = (onDiscovered: (urls: string[]) => void) => {
  const auditAPI = useAuditAPI();
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return useMutation({
    mutationKey: ['audit-discover-urls'],
    mutationFn: async (siteUrl: string) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      const { urls } = await auditAPI.discoverUrls(
        { url: siteUrl },
        { signal: controller.signal }
      );
      return urls.length > 0 ? urls : [siteUrl];
    },
    onSuccess: onDiscovered,
  });
};
