'use client';

import { MarkdownProvider } from 'next-intlayer/markdown';
import type { FC, PropsWithChildren } from 'react';
import { Callout } from './Callout';

/**
 * Components available to every Markdown node of the app (MDX). A Client
 * Component: functions cannot be passed as props by a Server Component.
 */
export const ShowcaseMarkdownProvider: FC<PropsWithChildren> = ({
  children,
}) => <MarkdownProvider components={{ Callout }}>{children}</MarkdownProvider>;
