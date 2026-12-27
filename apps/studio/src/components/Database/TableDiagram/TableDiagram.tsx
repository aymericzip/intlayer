import type { DatabaseTableAPI } from '@intlayer/backend-contract/database';
import { Button } from '@intlayer/design-system/button';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import {
  KeyRound,
  ListTree,
  type IconComponent,
  Maximize,
  Minus,
  Plus,
  Workflow,
} from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import { cn } from '@intlayer/design-system/utils';
import {
  type FC,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { useDatabaseSession } from '../useDatabaseSession';
import {
  buildDiagramModel,
  type DiagramEdge,
  type DiagramFieldMode,
  type DiagramModel,
  type DiagramPosition,
  type DiagramPositions,
  type EdgeEndpoint,
  getDiagramBounds,
  getEdgeGeometry,
  resolvePositions,
} from './diagramLayout';
import { TableNode } from './TableNode';
import { useDiagramViewport } from './useDiagramViewport';

/** Prefix of the saved positions, followed by project and environment. */
const POSITIONS_STORAGE_KEY = 'intlayer:database-diagram:positions';
/** Fields listed by the nodes, shared by every project. */
const FIELD_MODE_STORAGE_KEY = 'intlayer:database-diagram:fields';
/** Spacing of the background dots at 100 %. */
const GRID_SIZE = 24;

/** Multiplicity label of one end of an edge. */
const MultiplicityLabel: FC<{
  endpoint: EdgeEndpoint;
  /** Distance from the node border, past the marker for the target end. */
  offset: number;
  children: ReactNode;
}> = ({ endpoint, offset, children }) => {
  const direction = endpoint.side === 'right' ? 1 : -1;

  return (
    <text
      x={endpoint.x + direction * offset}
      y={endpoint.y - 6}
      textAnchor={direction > 0 ? 'start' : 'end'}
      className="fill-current font-mono text-[11px]"
    >
      {children}
    </text>
  );
};

/** Ids of the four edge markers of a canvas. */
type MarkerIds = {
  arrow: string;
  arrowHighlighted: string;
  diamond: string;
  diamondHighlighted: string;
};

/**
 * Ends of the edges: an open arrow for a reference, a filled diamond (UML
 * composition) when deleting the referenced record deletes this one. A
 * marker does not inherit the color of its path, hence one per color.
 */
const EdgeMarkers: FC<{ ids: MarkerIds }> = ({ ids }) => (
  <defs>
    {[
      { id: ids.arrow, className: 'text-neutral', isDiamond: false },
      { id: ids.arrowHighlighted, className: 'text-text', isDiamond: false },
      { id: ids.diamond, className: 'text-neutral', isDiamond: true },
      { id: ids.diamondHighlighted, className: 'text-text', isDiamond: true },
    ].map(({ id, className, isDiamond }) => (
      <marker
        key={id}
        id={id}
        className={className}
        viewBox={isDiamond ? '0 0 14 10' : '0 0 10 10'}
        refX={isDiamond ? 14 : 10}
        refY={5}
        markerWidth={isDiamond ? 14 : 10}
        markerHeight={10}
        markerUnits="userSpaceOnUse"
        orient="auto-start-reverse"
      >
        {isDiamond ? (
          <path d="M 0 5 L 7 0 L 14 5 L 7 10 Z" fill="currentColor" />
        ) : (
          <path
            d="M 0 0 L 10 5 L 0 10"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
          />
        )}
      </marker>
    ))}
  </defs>
);

/** Icon button of the toolbar, with its hover hint. */
const ToolbarButton: FC<{
  label: string;
  Icon: IconComponent;
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
}> = ({ label, Icon, onClick, isActive, disabled }) => (
  <PopoverHint hint={label} xAlign="end">
    <Button
      variant="hoverable"
      color="text"
      size="icon-sm"
      Icon={Icon}
      label={label}
      onClick={onClick}
      aria-pressed={isActive}
      disabled={disabled}
    />
  </PopoverHint>
);

/** Explains the notation, in the corner of the canvas. */
const DiagramLegend: FC = () => {
  const { legend } = useIntlayer('database-table-diagram');

  const items: { symbol: ReactNode; label: ReactNode }[] = [
    {
      symbol: (
        <svg width={28} height={10} aria-hidden className="text-neutral">
          <path d="M 0 5 L 26 5" stroke="currentColor" strokeWidth={1.5} />
          <path
            d="M 18 1 L 26 5 L 18 9"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
          />
        </svg>
      ),
      label: legend.reference,
    },
    {
      symbol: (
        <svg width={28} height={10} aria-hidden className="text-neutral">
          <path d="M 0 5 L 14 5" stroke="currentColor" strokeWidth={1.5} />
          <path d="M 14 5 L 21 0 L 28 5 L 21 10 Z" fill="currentColor" />
        </svg>
      ),
      label: legend.cascade,
    },
    {
      symbol: <span className="font-mono text-xs">1 · 0..1 · *</span>,
      label: legend.multiplicity,
    },
    {
      symbol: <span className="font-mono text-xs">?</span>,
      label: legend.optional,
    },
  ];

  return (
    <details className="group rounded-lg border border-neutral/20 bg-card/90 px-3 py-2 text-xs text-text/80 shadow-sm backdrop-blur">
      <summary className="cursor-pointer font-medium text-text">
        {legend.title}
      </summary>
      <ul className="mt-2 flex flex-col gap-1.5">
        {items.map(({ symbol, label }, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- static list
          <li key={index} className="flex items-center gap-3">
            <span className="flex w-16 shrink-0 justify-center">{symbol}</span>
            <span>{label}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 max-w-64 text-neutral">{legend.interactions}</p>
    </details>
  );
};

type TableDiagramProps = {
  /** Tables to draw; references to other tables are not drawn. */
  tables: DatabaseTableAPI[];
};

/**
 * Class diagram of the tables: one node per table listing its fields, one
 * edge per reference (`id('table')`) with its multiplicities. Tables are
 * moved by drag or with the arrow keys; positions are saved per project and
 * environment. The canvas pans and zooms.
 */
export const TableDiagram: FC<TableDiagramProps> = ({ tables }) => {
  const content = useIntlayer('database-table-diagram');
  const { locale } = useLocale();
  const navigate = useLocalizedNavigate();
  const { session, environment, isProduction } = useDatabaseSession();
  const markerPrefix = useId();
  const keyboardHintId = useId();
  const interactionsHintId = useId();
  const viewportRef = useRef<HTMLElement>(null);
  const {
    viewport,
    getScale,
    zoomIn,
    zoomOut,
    resetZoom,
    fitView,
    viewportHandlers,
  } = useDiagramViewport(viewportRef);

  const positionsKey = `${POSITIONS_STORAGE_KEY}:${
    session?.project?.id ?? 'none'
  }:${isProduction ? 'production' : (environment?.id ?? 'none')}`;
  const [storedPositions, setStoredPositions, , clearStoredPositions] =
    usePersistedStore<DiagramPositions>(positionsKey, {});
  const [fieldMode, setFieldMode] = usePersistedStore<DiagramFieldMode>(
    FIELD_MODE_STORAGE_KEY,
    'all'
  );
  /**
   * Positions while a table is dragged, saved when it is dropped. Kept with
   * the model they were made on: new tables or filters drop them.
   */
  const [draft, setDraft] = useState<{
    model: DiagramModel;
    positions: DiagramPositions;
  } | null>(null);
  const [activeTable, setActiveTable] = useState<string | null>(null);
  const [activeEdge, setActiveEdge] = useState<string | null>(null);
  const shouldFitRef = useRef(true);

  const model = useMemo(
    () => buildDiagramModel(tables, fieldMode),
    [tables, fieldMode]
  );
  const resolvedPositions = useMemo(
    () => resolvePositions(model, storedPositions),
    [model, storedPositions]
  );
  const positions =
    draft?.model === model ? draft.positions : resolvedPositions;
  const positionsRef = useRef(positions);
  const storedPositionsRef = useRef(storedPositions);

  // Latest values for the drag handlers, which keep a stable identity
  useLayoutEffect(() => {
    positionsRef.current = positions;
    storedPositionsRef.current = storedPositions;
  });

  // Fits the tables on open and after an automatic layout
  useLayoutEffect(() => {
    if (!shouldFitRef.current) return;

    shouldFitRef.current = false;
    fitView(getDiagramBounds(model.nodes, positions));
  }, [fitView, model.nodes, positions]);

  const handleMove = useCallback(
    (name: string, position: DiagramPosition) => {
      positionsRef.current = { ...positionsRef.current, [name]: position };
      setDraft({ model, positions: positionsRef.current });
    },
    [model]
  );

  // Every visible table is saved, so that none moves when the layout of
  // the others is computed again; hidden tables keep their saved place
  const handleMoveEnd = useCallback(() => {
    setStoredPositions({
      ...storedPositionsRef.current,
      ...positionsRef.current,
    });
    setDraft(null);
  }, [setStoredPositions]);

  const handleOpen = useCallback(
    (name: string) =>
      navigate({ to: '/database/$table', params: { table: name } }),
    [navigate]
  );

  const handleRearrange = () => {
    shouldFitRef.current = true;
    clearStoredPositions();
    setDraft(null);
  };

  /** Tables linked to the hovered table or edge. */
  const linkedTables = useMemo(() => {
    const linked = new Set<string>();

    for (const edge of model.edges) {
      if (
        edge.id === activeEdge ||
        edge.sourceTable === activeTable ||
        edge.targetTable === activeTable
      ) {
        linked.add(edge.sourceTable);
        linked.add(edge.targetTable);
      }
    }

    if (activeTable) linked.add(activeTable);

    return linked;
  }, [model.edges, activeTable, activeEdge]);
  const hasActiveElement = Boolean(activeTable || activeEdge);

  const markerIds: MarkerIds = {
    arrow: `${markerPrefix}-arrow`,
    arrowHighlighted: `${markerPrefix}-arrow-highlighted`,
    diamond: `${markerPrefix}-diamond`,
    diamondHighlighted: `${markerPrefix}-diamond-highlighted`,
  };

  /** Sentence describing an edge, for its tooltip and screen readers. */
  const describeEdge = (edge: DiagramEdge): string =>
    `${edge.sourceTable}.${edge.sourcePath} → ${edge.targetTable} (${
      edge.sourceMultiplicity
    } → ${edge.targetMultiplicity}) · ${content.onDelete[edge.onDelete].value}`;

  const renderEdge = (edge: DiagramEdge) => {
    const sourcePosition = positions[edge.sourceTable];
    const targetPosition = positions[edge.targetTable];

    if (!sourcePosition || !targetPosition) return null;

    const geometry = getEdgeGeometry({
      sourcePosition,
      sourceRowIndex: edge.sourceRowIndex,
      targetPosition,
      isSelfReference: edge.sourceTable === edge.targetTable,
    });
    const isHighlighted =
      edge.id === activeEdge ||
      edge.sourceTable === activeTable ||
      edge.targetTable === activeTable;
    const isComposition = edge.onDelete === 'cascade';
    const markerId = isComposition
      ? isHighlighted
        ? markerIds.diamondHighlighted
        : markerIds.diamond
      : isHighlighted
        ? markerIds.arrowHighlighted
        : markerIds.arrow;

    return (
      <g
        key={edge.id}
        className={cn(
          'transition-opacity',
          isHighlighted ? 'text-text' : 'text-neutral',
          hasActiveElement && !isHighlighted && 'opacity-25'
        )}
      >
        <path
          d={geometry.path}
          fill="none"
          stroke="currentColor"
          strokeWidth={isHighlighted ? 2 : 1.5}
          markerEnd={`url(#${markerId})`}
        />
        {/* Wider invisible stroke: the hover target of the edge */}
        <path
          d={geometry.path}
          fill="none"
          stroke="transparent"
          strokeWidth={14}
          pointerEvents="stroke"
          onPointerEnter={() => setActiveEdge(edge.id)}
          onPointerLeave={() => setActiveEdge(null)}
        >
          <title>{describeEdge(edge)}</title>
        </path>
        <MultiplicityLabel endpoint={geometry.source} offset={6}>
          {edge.sourceMultiplicity}
        </MultiplicityLabel>
        <MultiplicityLabel endpoint={geometry.target} offset={18}>
          {edge.targetMultiplicity}
        </MultiplicityLabel>
      </g>
    );
  };

  const gridSize = GRID_SIZE * viewport.scale;

  return (
    <div className="flex flex-col gap-2">
      <section
        ref={viewportRef}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- panned with the arrow keys, zoomed with + and -
        tabIndex={0}
        aria-label={content.canvasLabel.value}
        aria-roledescription={content.canvasRoleDescription.value}
        aria-describedby={interactionsHintId}
        className="relative h-[70vh] min-h-112 touch-none overflow-hidden rounded-2xl border border-neutral/20 bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
        style={{
          backgroundImage:
            'radial-gradient(circle, color-mix(in oklab, var(--color-neutral) 35%, transparent) 1px, transparent 1px)',
          backgroundSize: `${gridSize}px ${gridSize}px`,
          backgroundPosition: `${viewport.x}px ${viewport.y}px`,
        }}
        {...viewportHandlers}
      >
        {/* The drawing keeps its coordinates in right-to-left locales */}
        <div dir="ltr" className="absolute inset-0">
          <div
            className="absolute inset-s-0 top-0"
            style={{
              transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.scale})`,
              transformOrigin: '0 0',
            }}
          >
            <svg
              className="pointer-events-none absolute inset-s-0 top-0 overflow-visible"
              width={1}
              height={1}
              aria-hidden
            >
              <EdgeMarkers ids={markerIds} />
              {model.edges.map(renderEdge)}
            </svg>
            {model.nodes.map((node) => {
              const position = positions[node.name];

              if (!position) return null;

              return (
                <TableNode
                  key={node.name}
                  node={node}
                  position={position}
                  isHighlighted={linkedTables.has(node.name)}
                  isDimmed={hasActiveElement && !linkedTables.has(node.name)}
                  getScale={getScale}
                  onMove={handleMove}
                  onMoveEnd={handleMoveEnd}
                  onActivate={setActiveTable}
                  onOpen={handleOpen}
                  keyboardHintId={keyboardHintId}
                />
              );
            })}
          </div>
        </div>

        {/* Controls: the canvas must not pan under them */}
        <div
          className="absolute inset-e-3 top-3 flex items-center gap-0.5 rounded-lg border border-neutral/20 bg-card/90 p-1 shadow-sm backdrop-blur"
          onPointerDown={(event: PointerEvent) => event.stopPropagation()}
        >
          <ToolbarButton
            label={content.toolbar.zoomOut.value}
            Icon={Minus}
            onClick={zoomOut}
          />
          <PopoverHint hint={content.toolbar.resetZoom.value} xAlign="end">
            <button
              type="button"
              onClick={resetZoom}
              aria-label={content.toolbar.resetZoom.value}
              className="min-w-12 cursor-pointer rounded-md px-1 py-1 text-xs text-text/80 tabular-nums hover:bg-text/10"
            >
              {new Intl.NumberFormat(locale, { style: 'percent' }).format(
                viewport.scale
              )}
            </button>
          </PopoverHint>
          <ToolbarButton
            label={content.toolbar.zoomIn.value}
            Icon={Plus}
            onClick={zoomIn}
          />
          <ToolbarButton
            label={content.toolbar.fitView.value}
            Icon={Maximize}
            onClick={() =>
              fitView(getDiagramBounds(model.nodes, positionsRef.current))
            }
          />
          <span className="mx-1 h-5 w-px bg-neutral/30" aria-hidden />
          <ToolbarButton
            label={
              fieldMode === 'keys'
                ? content.toolbar.showAllFields.value
                : content.toolbar.showKeysOnly.value
            }
            Icon={fieldMode === 'keys' ? ListTree : KeyRound}
            onClick={() => setFieldMode(fieldMode === 'keys' ? 'all' : 'keys')}
          />
          <ToolbarButton
            label={content.toolbar.rearrange.value}
            Icon={Workflow}
            onClick={handleRearrange}
            disabled={Object.keys(storedPositions).length === 0}
          />
        </div>

        <div
          className="absolute inset-s-3 bottom-3"
          onPointerDown={(event: PointerEvent) => event.stopPropagation()}
        >
          <DiagramLegend />
        </div>
      </section>

      <p id={keyboardHintId} className="sr-only">
        {content.node.keyboardHint}
      </p>
      <p id={interactionsHintId} className="sr-only">
        {content.legend.interactions}
      </p>
      {/* Edges are drawn only: screen readers get them as a list */}
      <ul className="sr-only" aria-label={content.relationsLabel.value}>
        {model.edges.map((edge) => (
          <li key={edge.id}>{describeEdge(edge)}</li>
        ))}
      </ul>
    </div>
  );
};
