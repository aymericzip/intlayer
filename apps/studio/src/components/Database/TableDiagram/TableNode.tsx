import { Button } from '@intlayer/design-system/button';
import {
  ArrowRight,
  GripVertical,
  KeyRound,
  Languages,
  Link2,
} from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import {
  type FC,
  type KeyboardEvent,
  memo,
  type PointerEvent,
  useRef,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import {
  type DiagramNode,
  type DiagramPosition,
  NODE_HEADER_HEIGHT,
  NODE_ROW_HEIGHT,
  NODE_ROWS_PADDING,
  NODE_WIDTH,
} from './diagramLayout';

/** Grid a moved table snaps to, in canvas pixels. */
const SNAP_SIZE = 8;
/** Arrow key move, and with shift. */
const KEY_MOVE_STEP = SNAP_SIZE;
const KEY_MOVE_LARGE_STEP = SNAP_SIZE * 6;
/** Pointer travel after which a press moves the table. */
const DRAG_THRESHOLD = 3;

/** Rounds a coordinate to the snap grid. */
const snap = (value: number): number =>
  Math.round(value / SNAP_SIZE) * SNAP_SIZE;

/** Status tag colors, as in the table list. */
const STATUS_COLORS = {
  archived: 'neutral',
  migrating: 'warning',
} as const;

/** Press on a node, until it is released. */
type DragState = {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startPosition: DiagramPosition;
  hasMoved: boolean;
};

type TableNodeProps = {
  node: DiagramNode;
  position: DiagramPosition;
  /** Hovered or focused, or linked to the hovered table. */
  isHighlighted: boolean;
  /** Another table is hovered and this one is not linked to it. */
  isDimmed: boolean;
  /** Current zoom, to turn screen moves into canvas moves. */
  getScale: () => number;
  onMove: (name: string, position: DiagramPosition) => void;
  /** The move is over: the position can be saved. */
  onMoveEnd: (name: string) => void;
  /** Hover or focus enters (`name`) or leaves (`null`) the node. */
  onActivate: (name: string | null) => void;
  onOpen: (name: string) => void;
  /** Id of the element explaining the keyboard moves. */
  keyboardHintId: string;
};

/**
 * A table of the diagram, as a class: name, then `_id` and its fields with
 * their types. Dragged with the pointer anywhere on it, or moved with the
 * arrow keys from its handle; the arrow button or a double click opens it.
 */
const TableNodeComponent: FC<TableNodeProps> = ({
  node,
  position,
  isHighlighted,
  isDimmed,
  getScale,
  onMove,
  onMoveEnd,
  onActivate,
  onOpen,
  keyboardHintId,
}) => {
  const formatNumber = useNumber();
  const { node: content } = useIntlayer('database-table-diagram');
  const { tableList } = useIntlayer('database-tables-page');
  const dragStateRef = useRef<DragState | null>(null);
  const { name, table, rows } = node;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // The canvas must not pan under a table
    event.stopPropagation();

    const target = event.target as HTMLElement;
    const isControl = Boolean(
      target.closest('button:not([data-drag-handle]), a')
    );

    if (event.button !== 0 || isControl) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    dragStateRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startPosition: position,
      hasMoved: false,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const dragState = dragStateRef.current;

    if (!dragState || dragState.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - dragState.startClientX;
    const deltaY = event.clientY - dragState.startClientY;

    if (!dragState.hasMoved && Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) {
      return;
    }

    dragState.hasMoved = true;

    const scale = getScale();

    onMove(name, {
      x: snap(dragState.startPosition.x + deltaX / scale),
      y: snap(dragState.startPosition.y + deltaY / scale),
    });
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const dragState = dragStateRef.current;

    if (!dragState || dragState.pointerId !== event.pointerId) return;

    dragStateRef.current = null;

    if (dragState.hasMoved) onMoveEnd(name);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.shiftKey ? KEY_MOVE_LARGE_STEP : KEY_MOVE_STEP;
    const moveByKey: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moveByKey[event.key];

    if (!move) return;

    event.preventDefault();
    onMove(name, {
      x: snap(position.x + move[0]),
      y: snap(position.y + move[1]),
    });
    onMoveEnd(name);
  };

  return (
    <div
      data-table={name}
      className={cn(
        'absolute inset-s-0 top-0 flex cursor-grab touch-none flex-col rounded-xl border bg-card text-text shadow-sm transition-[border-color,opacity] select-none active:cursor-grabbing',
        isHighlighted ? 'border-text/60' : 'border-neutral/30',
        isDimmed && 'opacity-40'
      )}
      style={{
        width: NODE_WIDTH,
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerEnter={() => onActivate(name)}
      onPointerLeave={() => onActivate(null)}
      onDoubleClick={(event) => {
        if (!(event.target as HTMLElement).closest('button, a')) onOpen(name);
      }}
    >
      <div
        className="flex items-center gap-1.5 border-b border-neutral/20 ps-1.5 pe-1.5"
        style={{ height: NODE_HEADER_HEIGHT }}
      >
        {/* Keyboard access to the move, like a sortable handle */}
        <button
          type="button"
          data-drag-handle
          aria-label={name}
          aria-roledescription={content.roleDescription.value}
          aria-describedby={keyboardHintId}
          className="flex shrink-0 cursor-grab items-center gap-1.5 rounded-md px-1 py-1 text-start focus-visible:outline-2 focus-visible:outline-text active:cursor-grabbing"
          onKeyDown={handleKeyDown}
          onFocus={() => onActivate(name)}
          onBlur={() => onActivate(null)}
        >
          <GripVertical className="size-4 text-neutral" aria-hidden />
        </button>
        <span
          className="min-w-0 truncate font-mono text-sm font-semibold"
          title={table.description ?? name}
        >
          {name}
        </span>
        {table.status !== 'active' && (
          <Tag color={STATUS_COLORS[table.status]} size="xs">
            {tableList.statuses[table.status]}
          </Tag>
        )}
        <span
          className="ms-auto shrink-0 text-xs text-neutral tabular-nums"
          title={tableList.columns.records.value}
        >
          {formatNumber(table.recordCount)}
        </span>
        <PopoverHint hint={content.openTable.value} xAlign="end">
          <Button
            variant="hoverable"
            color="text"
            size="icon-sm"
            roundedSize="sm"
            Icon={ArrowRight}
            label={content.openTable.value}
            onClick={() => onOpen(name)}
          />
        </PopoverHint>
      </div>
      <ul style={{ paddingBlock: NODE_ROWS_PADDING }}>
        {rows.map((row) => {
          const RowIcon = row.isIdentifier
            ? KeyRound
            : row.reference
              ? Link2
              : row.isTranslatable
                ? Languages
                : null;

          return (
            <li
              key={row.path}
              className="flex items-center gap-2 px-3 font-mono text-xs"
              style={{ height: NODE_ROW_HEIGHT }}
            >
              {RowIcon ? (
                <RowIcon
                  className={cn(
                    'size-3.5 shrink-0',
                    row.isIdentifier ? 'text-warning' : 'text-neutral'
                  )}
                  aria-label={
                    row.isIdentifier
                      ? content.identifier.value
                      : row.reference
                        ? content.reference.value
                        : content.translatable.value
                  }
                />
              ) : (
                <span className="size-3.5 shrink-0" aria-hidden />
              )}
              <span
                className={cn(
                  'min-w-0 truncate',
                  row.isIdentifier && 'font-semibold'
                )}
                title={row.path}
              >
                {row.path}
                {row.isOptional && <span className="text-neutral">?</span>}
              </span>
              <span
                className={cn(
                  'ms-auto max-w-[55%] shrink-0 truncate',
                  row.reference ? 'text-text/80' : 'text-neutral'
                )}
                title={row.typeLabel}
              >
                {row.typeLabel}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export const TableNode = memo(TableNodeComponent);
