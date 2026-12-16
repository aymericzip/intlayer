import type { DatabaseTableAPI } from '@intlayer/backend-contract/database';
import {
  getFieldKind,
  type OnDeleteAction,
  type TableField,
} from '@intlayer/db/core';
import { analyzeTable, getTopLevelFields } from '../utils/tableFields';

/*
 * Node sizes are fixed so that edge anchors and the automatic layout are
 * computed without measuring the DOM. `TableNode` uses the same values.
 */

/** Width of a table node, in canvas pixels. */
export const NODE_WIDTH = 272;
/** Height of the header of a table node (name, record count). */
export const NODE_HEADER_HEIGHT = 44;
/** Height of one field row. */
export const NODE_ROW_HEIGHT = 28;
/** Vertical padding of the field list, above and below. */
export const NODE_ROWS_PADDING = 4;
/** Border width of a table node. */
export const NODE_BORDER = 1;

/** Horizontal space between two columns of the automatic layout. */
const COLUMN_GAP = 128;
/** Vertical space between two nodes of a column. */
const ROW_GAP = 48;
/** Columns of the grid holding the tables without relation. */
const MIN_ISOLATED_COLUMNS = 3;
/** Distance from a node to the vertical part of a same-side edge. */
const LOOP_OFFSET = 56;
/** Horizontal gap under which two nodes count as stacked. */
const SIDE_BY_SIDE_GAP = 32;
/** Space kept around the tables when fitting them in the viewport. */
const FIT_PADDING = 48;

/** Which fields a node lists. `keys`: the identifier and references only. */
export type DiagramFieldMode = 'all' | 'keys';

/** One line of a table node. */
export type DiagramRow = {
  /** Field path, `_id` for the identifier of the record. */
  path: string;
  isIdentifier: boolean;
  /** Short type, as `string`, `integer[]` or the referenced table. */
  typeLabel: string;
  /** Absent from `required`, or accepts `null`. */
  isOptional: boolean;
  isTranslatable: boolean;
  /** Table referenced by the field (`id('table')`). */
  reference?: string;
};

/** A table drawn on the canvas. */
export type DiagramNode = {
  name: string;
  table: DatabaseTableAPI;
  rows: DiagramRow[];
  height: number;
};

/** How many records one end of a relation holds. */
export type Multiplicity = '1' | '0..1' | '*';

/** A reference between two tables, drawn from the field to the target. */
export type DiagramEdge = {
  /** `table.field`, unique on the canvas. */
  id: string;
  sourceTable: string;
  sourcePath: string;
  /** Row of the reference field in the source node. */
  sourceRowIndex: number;
  targetTable: string;
  /** Records of the source table pointing to one target record. */
  sourceMultiplicity: Multiplicity;
  /** Target records one source record points to. */
  targetMultiplicity: Multiplicity;
  onDelete: OnDeleteAction;
};

/** Top-left corner of a node, in canvas pixels. */
export type DiagramPosition = { x: number; y: number };

/** Positions by table name. */
export type DiagramPositions = Record<string, DiagramPosition>;

/** Nodes and edges of the canvas. */
export type DiagramModel = {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
};

/** Side of a node an edge leaves or enters. */
export type DiagramSide = 'left' | 'right';

/** End of an edge, on the border of a node. */
export type EdgeEndpoint = DiagramPosition & { side: DiagramSide };

/** Drawn shape of an edge. */
export type EdgeGeometry = {
  /** SVG path data. */
  path: string;
  source: EdgeEndpoint;
  target: EdgeEndpoint;
};

/** Pan and zoom of the canvas. */
export type DiagramViewport = {
  x: number;
  y: number;
  scale: number;
};

/** Area covered by nodes, in canvas pixels. */
export type DiagramBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

/**
 * Height of a node listing `rowCount` rows.
 *
 * @param rowCount - Rows of the node, the identifier included.
 */
export const getNodeHeight = (rowCount: number): number =>
  NODE_BORDER * 2 +
  NODE_HEADER_HEIGHT +
  NODE_ROWS_PADDING * 2 +
  rowCount * NODE_ROW_HEIGHT;

/**
 * Short type of a field, as written in a class diagram.
 *
 * @param field - Top-level field.
 */
export const getFieldTypeLabel = (field: TableField): string => {
  if (field.reference) {
    return field.reference.many
      ? `${field.reference.ref}[]`
      : field.reference.ref;
  }

  switch (field.kind) {
    case 'enum':
      return (field.schema.enum ?? [])
        .map((value) => JSON.stringify(value))
        .join(' | ');
    case 'literal':
      return JSON.stringify(field.schema.const);
    case 'array': {
      const itemKind = field.schema.items
        ? getFieldKind(field.schema.items)
        : 'any';

      return `${itemKind}[]`;
    }
    case 'unsupported':
      return 'unknown';
    default:
      return field.kind;
  }
};

/** Row of a top-level field. */
const toFieldRow = (field: TableField): DiagramRow => ({
  path: field.path,
  isIdentifier: false,
  typeLabel: getFieldTypeLabel(field),
  isOptional: field.optional || field.nullable,
  isTranslatable: Boolean(field.translatable),
  reference: field.reference?.ref,
});

/**
 * Nodes and edges of a set of tables. An edge is drawn only when the
 * referenced table is part of the set: a reference to a hidden or missing
 * table stays a row of its node.
 *
 * @param tables - Tables to draw.
 * @param fieldMode - Fields listed by each node.
 */
export const buildDiagramModel = (
  tables: DatabaseTableAPI[],
  fieldMode: DiagramFieldMode = 'all'
): DiagramModel => {
  const tableNames = new Set(tables.map((table) => table.name));
  const edges: DiagramEdge[] = [];

  const nodes = tables.map((table): DiagramNode => {
    const fields = getTopLevelFields(analyzeTable(table)).filter(
      (field) => fieldMode === 'all' || field.reference
    );
    const rows: DiagramRow[] = [
      {
        path: '_id',
        isIdentifier: true,
        typeLabel: 'string',
        isOptional: false,
        isTranslatable: false,
      },
      ...fields.map(toFieldRow),
    ];

    fields.forEach((field, fieldIndex) => {
      const { reference } = field;

      if (!reference || !tableNames.has(reference.ref)) return;

      edges.push({
        id: `${table.name}.${field.path}`,
        sourceTable: table.name,
        sourcePath: field.path,
        // Row 0 is `_id`
        sourceRowIndex: fieldIndex + 1,
        targetTable: reference.ref,
        sourceMultiplicity: '*',
        targetMultiplicity: reference.many
          ? '*'
          : field.optional || field.nullable
            ? '0..1'
            : '1',
        onDelete: reference.onDelete,
      });
    });

    return {
      name: table.name,
      table,
      rows,
      height: getNodeHeight(rows.length),
    };
  });

  return { nodes, edges };
};

/**
 * Column of each connected table: a table sits left of the tables it
 * references, so most edges run left to right. Cycles (two tables
 * referencing each other) are broken where the walk meets them again.
 */
const getColumns = (
  names: string[],
  targetsBySource: Map<string, Set<string>>
): Map<string, number> => {
  const depths = new Map<string, number>();
  const visiting = new Set<string>();

  /** Longest chain of references leaving `name`. */
  const getDepth = (name: string): number => {
    const knownDepth = depths.get(name);

    if (knownDepth !== undefined) return knownDepth;
    if (visiting.has(name)) return -1;

    visiting.add(name);

    let depth = 0;

    for (const target of targetsBySource.get(name) ?? []) {
      depth = Math.max(depth, getDepth(target) + 1);
    }

    visiting.delete(name);
    depths.set(name, depth);

    return depth;
  };

  const maxDepth = Math.max(0, ...names.map(getDepth));

  return new Map(names.map((name) => [name, maxDepth - getDepth(name)]));
};

/**
 * Orders the nodes of each column by the mean position of their neighbors in
 * the columns already ordered (barycenter heuristic), to limit crossings.
 */
const orderColumns = (
  columns: string[][],
  neighborsByName: Map<string, Set<string>>
): string[][] => {
  const ordered = columns.map((column) => [...column]);

  /** Index of each node in its column. */
  const getIndexes = (): Map<string, number> =>
    new Map(
      ordered.flatMap((column) =>
        column.map((name, index): [string, number] => [name, index])
      )
    );

  const sweep = (columnIndexes: number[]) => {
    const placed = new Set<number>([columnIndexes[0] ?? 0]);

    for (const columnIndex of columnIndexes.slice(1)) {
      const indexes = getIndexes();
      const columnByName = new Map(
        ordered.flatMap((column, index) =>
          column.map((name): [string, number] => [name, index])
        )
      );
      const column = ordered[columnIndex] ?? [];

      /** Mean index of the neighbors in the ordered columns. */
      const getBarycenter = (name: string): number => {
        const neighborIndexes = [...(neighborsByName.get(name) ?? [])]
          .filter((neighbor) => placed.has(columnByName.get(neighbor) ?? -1))
          .map((neighbor) => indexes.get(neighbor) ?? 0);

        if (neighborIndexes.length === 0) return indexes.get(name) ?? 0;

        return (
          neighborIndexes.reduce((total, index) => total + index, 0) /
          neighborIndexes.length
        );
      };

      ordered[columnIndex] = [...column].sort(
        (first, second) => getBarycenter(first) - getBarycenter(second)
      );
      placed.add(columnIndex);
    }
  };

  const columnIndexes = ordered.map((_, index) => index);

  sweep(columnIndexes);
  sweep([...columnIndexes].reverse());

  return ordered;
};

/**
 * Positions of every node: tables linked by references in columns, ordered
 * to limit crossings and centered vertically; tables without any reference
 * in a grid below them.
 *
 * @param model - Nodes and edges to place.
 */
export const computeAutoLayout = ({
  nodes,
  edges,
}: DiagramModel): DiagramPositions => {
  const nodesByName = new Map(nodes.map((node) => [node.name, node]));
  const targetsBySource = new Map<string, Set<string>>();
  const neighborsByName = new Map<string, Set<string>>();

  /** Adds `value` to the set stored under `key`. */
  const link = (map: Map<string, Set<string>>, key: string, value: string) =>
    map.set(key, new Set([...(map.get(key) ?? []), value]));

  for (const { sourceTable, targetTable } of edges) {
    if (sourceTable === targetTable) continue;

    link(targetsBySource, sourceTable, targetTable);
    link(neighborsByName, sourceTable, targetTable);
    link(neighborsByName, targetTable, sourceTable);
  }

  const sortedNames = nodes
    .map((node) => node.name)
    .sort((first, second) => first.localeCompare(second));
  const connectedNames = sortedNames.filter((name) =>
    neighborsByName.has(name)
  );
  const isolatedNames = sortedNames.filter(
    (name) => !neighborsByName.has(name)
  );
  const columnByName = getColumns(connectedNames, targetsBySource);
  const columnCount = Math.max(0, ...columnByName.values()) + 1;
  const columns = orderColumns(
    Array.from(
      { length: connectedNames.length ? columnCount : 0 },
      (_, index) =>
        connectedNames.filter((name) => columnByName.get(name) === index)
    ),
    neighborsByName
  );

  /** Height of a stack of nodes, gaps included. */
  const getStackHeight = (names: string[]): number =>
    names.reduce(
      (total, name, index) =>
        total + (nodesByName.get(name)?.height ?? 0) + (index ? ROW_GAP : 0),
      0
    );

  const graphHeight = Math.max(0, ...columns.map(getStackHeight));
  const positions: DiagramPositions = {};

  columns.forEach((column, columnIndex) => {
    let y = (graphHeight - getStackHeight(column)) / 2;

    for (const name of column) {
      positions[name] = { x: columnIndex * (NODE_WIDTH + COLUMN_GAP), y };
      y += (nodesByName.get(name)?.height ?? 0) + ROW_GAP;
    }
  });

  const gridColumns = Math.max(MIN_ISOLATED_COLUMNS, columns.length);
  let gridY = connectedNames.length ? graphHeight + ROW_GAP * 2 : 0;

  for (let start = 0; start < isolatedNames.length; start += gridColumns) {
    const rowNames = isolatedNames.slice(start, start + gridColumns);

    rowNames.forEach((name, index) => {
      positions[name] = { x: index * (NODE_WIDTH + COLUMN_GAP), y: gridY };
    });

    gridY +=
      Math.max(...rowNames.map((name) => nodesByName.get(name)?.height ?? 0)) +
      ROW_GAP;
  }

  return positions;
};

/**
 * Area covered by the given nodes.
 *
 * @param nodes - Nodes to measure.
 * @param positions - Position of each node.
 */
export const getDiagramBounds = (
  nodes: DiagramNode[],
  positions: DiagramPositions
): DiagramBounds | null => {
  const boxes = nodes.flatMap((node) => {
    const position = positions[node.name];

    return position ? [{ ...position, height: node.height }] : [];
  });

  if (boxes.length === 0) return null;

  return {
    minX: Math.min(...boxes.map((box) => box.x)),
    minY: Math.min(...boxes.map((box) => box.y)),
    maxX: Math.max(...boxes.map((box) => box.x + NODE_WIDTH)),
    maxY: Math.max(...boxes.map((box) => box.y + box.height)),
  };
};

/**
 * Positions of the nodes: the ones the user placed keep their place. The
 * others (new tables) keep their automatic arrangement, moved below the
 * placed ones so that nothing overlaps.
 *
 * @param model - Nodes and edges of the canvas.
 * @param storedPositions - Positions saved after a move.
 */
export const resolvePositions = (
  model: DiagramModel,
  storedPositions: DiagramPositions
): DiagramPositions => {
  const automaticPositions = computeAutoLayout(model);
  const placedNodes = model.nodes.filter((node) => storedPositions[node.name]);

  if (placedNodes.length === 0) return automaticPositions;

  const unplacedNodes = model.nodes.filter(
    (node) => !storedPositions[node.name]
  );
  const placedBounds = getDiagramBounds(placedNodes, storedPositions);
  const unplacedBounds = getDiagramBounds(unplacedNodes, automaticPositions);
  const positions: DiagramPositions = {};

  for (const node of placedNodes) {
    positions[node.name] = storedPositions[node.name]!;
  }

  for (const node of unplacedNodes) {
    const automaticPosition = automaticPositions[node.name]!;

    positions[node.name] =
      placedBounds && unplacedBounds
        ? {
            x: automaticPosition.x - unplacedBounds.minX + placedBounds.minX,
            y:
              automaticPosition.y -
              unplacedBounds.minY +
              placedBounds.maxY +
              ROW_GAP * 2,
          }
        : automaticPosition;
  }

  return positions;
};

/**
 * Vertical center of a row of a node.
 *
 * @param position - Position of the node.
 * @param rowIndex - Row, `0` being `_id`.
 */
export const getRowAnchorY = (
  position: DiagramPosition,
  rowIndex: number
): number =>
  position.y +
  NODE_BORDER +
  NODE_HEADER_HEIGHT +
  NODE_ROWS_PADDING +
  rowIndex * NODE_ROW_HEIGHT +
  NODE_ROW_HEIGHT / 2;

/** Horizontal direction leaving a side. */
const getSideDirection = (side: DiagramSide): number =>
  side === 'right' ? 1 : -1;

/** Point of a node border at the height of a row. */
const getEndpoint = (
  position: DiagramPosition,
  rowIndex: number,
  side: DiagramSide
): EdgeEndpoint => ({
  x: side === 'right' ? position.x + NODE_WIDTH : position.x,
  y: getRowAnchorY(position, rowIndex),
  side,
});

/** Inputs of {@link getEdgeGeometry}. */
export type EdgeGeometryInput = {
  sourcePosition: DiagramPosition;
  sourceRowIndex: number;
  targetPosition: DiagramPosition;
  isSelfReference: boolean;
};

/**
 * Curve from a reference field to the `_id` row of the referenced table. Side
 * by side nodes are joined by their facing sides; stacked nodes and
 * self-references by a loop on one side.
 *
 * @param input - Positions of both nodes and row of the field.
 */
export const getEdgeGeometry = ({
  sourcePosition,
  sourceRowIndex,
  targetPosition,
  isSelfReference,
}: EdgeGeometryInput): EdgeGeometry => {
  const isTargetRight =
    targetPosition.x >= sourcePosition.x + NODE_WIDTH + SIDE_BY_SIDE_GAP;
  const isTargetLeft =
    targetPosition.x + NODE_WIDTH + SIDE_BY_SIDE_GAP <= sourcePosition.x;

  if (!isSelfReference && (isTargetRight || isTargetLeft)) {
    const source = getEndpoint(
      sourcePosition,
      sourceRowIndex,
      isTargetRight ? 'right' : 'left'
    );
    const target = getEndpoint(
      targetPosition,
      0,
      isTargetRight ? 'left' : 'right'
    );
    const curvature = Math.max(LOOP_OFFSET, Math.abs(target.x - source.x) / 2);
    const sourceControlX = source.x + getSideDirection(source.side) * curvature;
    const targetControlX = target.x + getSideDirection(target.side) * curvature;

    return {
      path: `M ${source.x} ${source.y} C ${sourceControlX} ${source.y}, ${targetControlX} ${target.y}, ${target.x} ${target.y}`,
      source,
      target,
    };
  }

  // Stacked nodes or self-reference: loop on the side facing the target
  const side: DiagramSide =
    targetPosition.x + NODE_WIDTH / 2 >= sourcePosition.x + NODE_WIDTH / 2
      ? 'right'
      : 'left';
  const source = getEndpoint(sourcePosition, sourceRowIndex, side);
  const target = getEndpoint(targetPosition, 0, side);
  const loopX =
    side === 'right'
      ? Math.max(source.x, target.x) + LOOP_OFFSET
      : Math.min(source.x, target.x) - LOOP_OFFSET;

  return {
    path: `M ${source.x} ${source.y} C ${loopX} ${source.y}, ${loopX} ${target.y}, ${target.x} ${target.y}`,
    source,
    target,
  };
};

/**
 * Viewport showing every node, centered, never zoomed past 100 %.
 *
 * @param bounds - Area covered by the nodes.
 * @param width - Width of the viewport, in screen pixels.
 * @param height - Height of the viewport.
 * @param minScale - Smallest zoom allowed.
 */
export const getFitViewport = (
  bounds: DiagramBounds,
  width: number,
  height: number,
  minScale: number
): DiagramViewport => {
  const contentWidth = bounds.maxX - bounds.minX + FIT_PADDING * 2;
  const contentHeight = bounds.maxY - bounds.minY + FIT_PADDING * 2;
  const scale = Math.max(
    minScale,
    Math.min(1, width / contentWidth, height / contentHeight)
  );

  return {
    scale,
    x: (width - (bounds.maxX - bounds.minX) * scale) / 2 - bounds.minX * scale,
    y: (height - (bounds.maxY - bounds.minY) * scale) / 2 - bounds.minY * scale,
  };
};
