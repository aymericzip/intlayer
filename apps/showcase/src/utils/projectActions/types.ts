import type { ScanCheckResult } from '@intlayer/design-system/scan-report';

/** Result of the i18n scanner (intlayer.org/scanner) on the project's site. */
export interface ScanDetails {
  /** i18n score, 0 to 100 */
  score: number;
  /** Status and data of each check, by key of the scan stream */
  results: Record<string, ScanCheckResult>;
}

export type ProjectStatus = 'pending_scan' | 'active' | 'scan_failed';

export interface ShowcaseProject {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  logoUrl?: string;
  websiteUrl: string;
  githubUrl?: string;
  tags: string[];
  upvotes: number;
  isUpVoted: boolean;
  downvotes: number;
  isDownVoted: boolean;
  isOpenSource: boolean;
  createdAt: string; // Dates are serialized as strings in server functions
  intlayerVersion?: string;
  libsUsed: string[];
  /** Map of package name → version for all detected intlayer-related packages */
  packageDetails?: Record<string, string>;
  lastScanDate?: string;
  scanDetails?: ScanDetails;
  owner?: string;
  status?: ProjectStatus;
  isOwner?: boolean;
}

export type SubmitStep = 'START' | 'SUCCESS' | 'ERROR' | 'UNAUTHENTICATED';

export type ScanStep =
  | 'SCANNING_START'
  | 'SCANNING_SUCCESS'
  | 'VERIFY_GITHUB_START'
  | 'VERIFY_GITHUB_SUCCESS'
  | 'SCREENSHOT_START'
  | 'SCREENSHOT_SUCCESS'
  | 'SUCCESS'
  | 'ERROR';

export type AllStep = SubmitStep | ScanStep;
