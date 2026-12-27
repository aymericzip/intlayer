import { ArrowRight } from '@intlayer/design-system/icons';
import { MaxHeightSmoother } from '@intlayer/design-system/max-height-smoother';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type PropsWithChildren, type ReactNode, useId } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { Link } from '~/components/Link/Link';
import { CompatLibraryPicker } from './CompatLibraryPicker';
import {
  STARTING_POINTS,
  type StartingPoint,
  useStartingPoint,
} from './StartingPointContext';
import { useCompatSelection } from './useCompatSelection';

type GuideLinkProps = PropsWithChildren<{
  to: `/doc/${string}`;
  label: string;
}>;

/** Link to the documentation of a starting point. */
const GuideLink: FC<GuideLinkProps> = ({ to, label, children }) => (
  <Link
    to={to}
    signal="get_started_click"
    label={label}
    color="text"
    className="inline-flex items-center gap-1 whitespace-nowrap"
  >
    {children}
    <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
  </Link>
);

type StartingPointItemProps = {
  value: StartingPoint;
  label: ReactNode;
  description: ReactNode;
  /** Under the description. */
  children?: ReactNode;
  onSelect: (partIndex: number) => void;
};

const StartingPointItem: FC<StartingPointItemProps> = ({
  value,
  label,
  description,
  children,
  onSelect,
}) => {
  const { startingPoint, setStartingPoint } = useStartingPoint();
  const { track } = useTracker();
  const panelId = useId();
  const isSelected = startingPoint === value;

  return (
    <li className="py-3">
      <h3>
        <button
          type="button"
          aria-expanded={isSelected}
          aria-controls={panelId}
          onClick={() => {
            track(`starting_point_${value}_selected`);
            setStartingPoint(value);
            onSelect(STARTING_POINTS.indexOf(value));
          }}
          className={cn(
            'w-full cursor-pointer text-start text-base font-medium transition-colors hover:text-foreground md:text-lg',
            isSelected ? 'text-foreground' : 'text-muted-foreground'
          )}
        >
          {label}
        </button>
      </h3>
      <MaxHeightSmoother
        id={panelId}
        isHidden={!isSelected}
        inert={!isSelected}
        className="motion-reduce:transition-none"
      >
        <div className="pt-1.5 text-sm leading-relaxed text-muted-foreground md:text-base">
          {description}
        </div>
        {/* The padding leaves room for the ring of a selected library */}
        {children && <div className="px-px pt-3 pb-px">{children}</div>}
      </MaxHeightSmoother>
    </li>
  );
};

type StartingPointSelectorProps = {
  /** Called with the index of the starting point picked. */
  onSelect: (partIndex: number) => void;
};

/** Kinds of projects, each with its own way into Intlayer. */
export const StartingPointSelector: FC<StartingPointSelectorProps> = ({
  onSelect,
}) => {
  const { startingPoints, librariesLabel, compilerLink, migrationLink } =
    useIntlayer('features-story');
  const { library } = useCompatSelection();

  return (
    <ul className="flex max-w-md flex-col divide-y divide-neutral/40 border-y border-neutral/40">
      <StartingPointItem
        value="not-translated"
        onSelect={onSelect}
        label={startingPoints.notTranslated.label}
        description={
          <>
            {startingPoints.notTranslated.description}{' '}
            <GuideLink to="/doc/compiler" label={compilerLink.value}>
              {compilerLink}
            </GuideLink>
          </>
        }
      />
      <StartingPointItem
        value="translated"
        onSelect={onSelect}
        label={startingPoints.translated.label}
        description={startingPoints.translated.description}
      >
        <CompatLibraryPicker label={librariesLabel.value} />
        <div className="-ms-1 mt-3 text-sm md:text-base">
          <GuideLink
            to={library.migrationPath}
            label={`${migrationLink.value} ${library.name}`}
          >
            {migrationLink}
          </GuideLink>
        </div>
      </StartingPointItem>
    </ul>
  );
};
