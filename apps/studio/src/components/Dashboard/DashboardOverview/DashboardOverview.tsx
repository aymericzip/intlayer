import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import {
  useGetAIStats,
  useGetProjectInsights,
  useSession,
} from '@intlayer/design-system/api';
import {
  Bot,
  GitBranch,
  Languages,
  Layers,
  MessageSquare,
  ScanLine,
  Users,
  WandSparkles,
} from '@intlayer/design-system/icons';
import {
  App_Dashboard_Dictionaries_Path,
  App_Dashboard_Organization_Path,
  App_Dashboard_Projects_Path,
  App_Dashboard_Scanner_Path,
  App_Dashboard_Translate_Path,
} from '@intlayer/design-system/routes';
import {
  EmptyState,
  INSIGHTS_COLUMN_CLASS_NAME,
  INSIGHTS_COLUMNS_CLASS_NAME,
  INSIGHTS_PAGE_CLASS_NAME,
  INSIGHTS_SECTION_CLASS_NAME,
  InsightsSection,
  Stat,
  StatStrip,
} from '@intlayer/design-system/studio';
import { cn } from '@intlayer/design-system/utils';
import { getLocaleName } from 'intlayer';
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { Link } from '#components/Link/Link';
import { useSidebarSections } from '#hooks/useSidebarSections';
import type {
  SettingsScope,
  SettingsSectionId,
} from '../SettingsSectionLayout/settingsSections';
import { DashboardAudience } from './DashboardAudience';
import { DashboardOverviewSkeleton } from './DashboardOverviewSkeleton';
import { LocaleCompletionList } from './LocaleCompletionList';

const PERCENT_FORMAT = { style: 'percent' } as const;

/** Formats a `[0, 1]` ratio as an integer percentage (e.g. `0.5` → `50%`). */
const formatPercent = (ratio: number): string => `${Math.round(ratio * 100)}%`;

type ConfigRowProps = {
  icon: ReactNode;
  label: ReactNode;
  value: ReactNode;
  /** Whether the setting is active; inactive values read muted. */
  isActive?: boolean;
  /** Dashboard page the row navigates to, when the setting is editable there. */
  to?: string;
  /** Settings section of that page to open (`#repository`). */
  hash?: SettingsSectionId<SettingsScope>;
};

/** One key/value line of the team and configuration list. */
const ConfigRow: FC<ConfigRowProps> = ({
  icon,
  label,
  value,
  isActive,
  to,
  hash,
}) => {
  const rowContent = (
    <>
      <span className="flex size-4 shrink-0 items-center justify-center text-neutral">
        {icon}
      </span>
      <span className="flex-1 truncate text-neutral">{label}</span>
      <span
        className={cn(
          'shrink-0 tabular-nums',
          isActive ? 'font-medium text-text' : 'text-neutral'
        )}
      >
        {value}
      </span>
    </>
  );

  return (
    <li className="border-t border-neutral/10 first:border-t-0">
      {to ? (
        <Link
          to={to}
          hash={hash}
          label=""
          className="flex h-10 items-center gap-3 text-sm"
        >
          {rowContent}
        </Link>
      ) : (
        <div className="flex h-10 items-center gap-3 text-sm">{rowContent}</div>
      )}
    </li>
  );
};

/**
 * Project overview / insights dashboard. Centralizes the localization health of
 * the selected project: locale and key counts, per-locale completion, missing
 * translations, recent activity and team/configuration status. A section without
 * data is left out: a project without dictionaries only shows its configuration.
 */
export const DashboardOverview: FC = () => {
  const content = useIntlayer('dashboard-overview');
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const { session } = useSession();
  const { sections } = useSidebarSections();
  const hasProject = Boolean(session?.project);

  const { data, isLoading } = useGetProjectInsights({ enabled: hasProject });
  const insights = data?.data;

  const { data: aiStatsData } = useGetAIStats({ enabled: hasProject });
  const aiStats = aiStatsData?.data;
  const hasAIUsage = Boolean(aiStats && aiStats.totalTokens > 0);

  if (!hasProject) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 py-10 md:px-10">
        <EmptyState glyph="folder" title={content.noProjectSelected} />
      </div>
    );
  }

  if (isLoading || !insights) {
    return <DashboardOverviewSkeleton />;
  }

  const hasDictionaries = insights.dictionaryCount > 0;
  const hasTranslations = insights.keyCount > 0;
  const hasMissing = insights.missingTranslationCount > 0;

  return (
    <div className={cn(INSIGHTS_PAGE_CLASS_NAME, 'px-4 py-8 sm:px-10')}>
      {/* Headline metrics, completion leads */}
      {hasDictionaries && (
        <StatStrip>
          <Stat
            label={content.statCompletion}
            value={
              <AnimatedNumber
                value={insights.overallCompletionRate}
                format={PERCENT_FORMAT}
              />
            }
            hint={
              <>
                {formatNumber(insights.translatedUnitCount)} /{' '}
                {formatNumber(insights.translationUnitCount)}{' '}
                {content.translatedSuffix}
              </>
            }
          />
          <Stat
            label={content.statLocales}
            value={<AnimatedNumber value={insights.localeCount} />}
            hint={
              insights.defaultLocale
                ? getLocaleName(insights.defaultLocale, locale)
                : undefined
            }
          />
          <Stat
            label={content.statDictionaries}
            value={<AnimatedNumber value={insights.dictionaryCount} />}
          />
          <Stat
            label={content.statKeys}
            value={<AnimatedNumber value={insights.keyCount} />}
          />
        </StatStrip>
      )}

      {/* Completion by locale: the main chart, carrying translation health */}
      {hasTranslations && (
        <InsightsSection
          title={content.completionByLocale}
          description={
            <span className="flex flex-wrap gap-x-6 gap-y-1">
              <span>
                {content.missingTranslations}{' '}
                <span
                  className={cn(
                    'font-medium tabular-nums',
                    hasMissing ? 'text-warning' : 'text-text'
                  )}
                >
                  {formatNumber(insights.missingTranslationCount)}
                </span>
              </span>
              <span>
                {content.dictionariesWithMissing}{' '}
                <span className="font-medium text-text tabular-nums">
                  {formatNumber(insights.dictionariesWithMissingTranslations)}
                </span>
              </span>
              <span>
                {content.fullyTranslatedLocales}{' '}
                <span className="font-medium text-text tabular-nums">
                  {formatNumber(insights.fullyTranslatedLocaleCount)} /{' '}
                  {formatNumber(insights.localeCount)}
                </span>
              </span>
            </span>
          }
          actions={
            hasMissing && (
              <Link
                to={App_Dashboard_Translate_Path}
                variant="button"
                color="text"
                label={content.fillMissingAction.value}
              >
                <WandSparkles className="size-4 shrink-0" aria-hidden />
                {content.fillMissingAction}
              </Link>
            )
          }
        >
          <LocaleCompletionList localeInsights={insights.localeInsights} />
        </InsightsSection>
      )}

      {/* AI usage, only when there is something to show */}
      {hasAIUsage && aiStats && (
        <InsightsSection title={content.aiUsage}>
          <StatStrip>
            <Stat
              label={content.aiTotalConversations}
              value={<AnimatedNumber value={aiStats.totalDiscussions} />}
            />
            <Stat
              label={content.aiTotalTokens}
              value={<AnimatedNumber value={aiStats.totalTokens} />}
            />
            <Stat
              label={content.aiInputTokens}
              value={<AnimatedNumber value={aiStats.totalInputTokens} />}
            />
            <Stat
              label={content.aiOutputTokens}
              value={<AnimatedNumber value={aiStats.totalOutputTokens} />}
            />
          </StatStrip>

          {aiStats.modelUsage.length > 0 && (
            <ul className="flex flex-col">
              {aiStats.modelUsage.map((modelEntry) => {
                const ratio = modelEntry.totalTokens / aiStats.totalTokens;

                return (
                  <li
                    key={modelEntry.aiModel}
                    className="grid h-10 grid-cols-[minmax(0,14rem)_1fr_auto] items-center gap-4 border-t border-neutral/10 text-xs first:border-t-0"
                  >
                    <span
                      dir="ltr"
                      className="truncate text-start font-mono text-text"
                    >
                      {modelEntry.aiModel}
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-neutral/10">
                      <span
                        className="block h-full rounded-full bg-text/70"
                        style={{ width: formatPercent(ratio) }}
                      />
                    </span>
                    <span className="flex items-center gap-3 text-neutral tabular-nums">
                      <span>
                        {formatNumber(modelEntry.discussionCount)}{' '}
                        {content.aiConversations}
                      </span>
                      <span className="font-medium text-text">
                        {formatNumber(modelEntry.totalTokens)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </InsightsSection>
      )}

      {/* Recent activity + team & config */}
      <div
        className={
          hasDictionaries
            ? INSIGHTS_COLUMNS_CLASS_NAME
            : INSIGHTS_SECTION_CLASS_NAME
        }
      >
        {hasDictionaries && (
          <InsightsSection
            title={content.recentActivity}
            actions={
              <Link
                to={App_Dashboard_Dictionaries_Path}
                variant="invisible-link"
                color="text"
                label={content.viewDictionariesAction.value}
                className="text-sm text-neutral transition-colors hover:text-text"
              >
                {content.viewDictionariesAction}
              </Link>
            }
            className={INSIGHTS_COLUMN_CLASS_NAME}
          >
            <ul className="flex flex-col">
              {insights.recentlyUpdated.map((item) => (
                <li
                  key={item.key}
                  className="flex h-10 items-center justify-between gap-4 border-t border-neutral/10 first:border-t-0"
                >
                  <span
                    dir="ltr"
                    className="truncate font-mono text-sm text-text"
                  >
                    {item.key}
                  </span>
                  <span className="shrink-0 text-xs text-neutral tabular-nums">
                    {new Date(item.updatedAt).toLocaleDateString(locale, {
                      dateStyle: 'medium',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </InsightsSection>
        )}

        <InsightsSection
          title={content.teamAndConfig}
          className={hasDictionaries ? INSIGHTS_COLUMN_CLASS_NAME : undefined}
        >
          <ul className="flex flex-col">
            <ConfigRow
              to={App_Dashboard_Organization_Path}
              hash="members"
              isActive
              icon={<Users className="size-4" />}
              label={content.members}
              value={formatNumber(insights.memberCount)}
            />
            <ConfigRow
              to={App_Dashboard_Translate_Path}
              isActive
              icon={<Layers className="size-4" />}
              label={content.environments}
              value={formatNumber(insights.environmentCount)}
            />
            <ConfigRow
              to={App_Dashboard_Projects_Path}
              hash="ai"
              isActive={insights.autoFill}
              icon={<Languages className="size-4" />}
              label={content.autoFill}
              value={insights.autoFill ? content.enabled : content.disabled}
            />
            <ConfigRow
              to={App_Dashboard_Projects_Path}
              hash="ai"
              isActive={insights.aiConfigured}
              icon={<Bot className="size-4" />}
              label={content.aiAssistant}
              value={
                insights.aiConfigured ? content.enabled : content.notConfigured
              }
            />
            {!hasAIUsage && (
              <ConfigRow
                to={App_Dashboard_Projects_Path}
                hash="usage"
                icon={<MessageSquare className="size-4" />}
                label={content.aiUsage}
                value={content.aiNoData}
              />
            )}
            <ConfigRow
              to={App_Dashboard_Projects_Path}
              hash="repository"
              isActive={Boolean(insights.repositoryProvider)}
              icon={<GitBranch className="size-4" />}
              label={content.repository}
              value={insights.repositoryProvider ?? content.notConnected}
            />
            {sections.scanner && (
              <ConfigRow
                to={App_Dashboard_Scanner_Path}
                isActive={Boolean(insights.applicationURL)}
                icon={<ScanLine className="size-4" />}
                label={content.scanner}
                value={
                  insights.applicationURL
                    ? content.enabled
                    : content.notConfigured
                }
              />
            )}
          </ul>
        </InsightsSection>
      </div>

      {/* Audience analytics, after the localization health the page is for */}
      <DashboardAudience isOverview />
    </div>
  );
};
