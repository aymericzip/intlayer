import { describe, expect, it } from 'bun:test';
import type { DatabaseTableAPI } from '@intlayer/backend-contract/database';
import type { JsonSchemaNode } from '@intlayer/db/core';
import { blogPostTable } from '../utils/blogPostTable.fixture';
import {
  buildDiagramModel,
  computeAutoLayout,
  getDiagramBounds,
  getEdgeGeometry,
  getFitViewport,
  getNodeHeight,
  getRowAnchorY,
  NODE_WIDTH,
  resolvePositions,
} from './diagramLayout';
import { zoomDiagramViewport } from './useDiagramViewport';

/** A table with the given properties, all required unless listed optional. */
const createTable = (
  name: string,
  properties: Record<string, JsonSchemaNode>,
  optionalFields: string[] = []
): DatabaseTableAPI => ({
  ...blogPostTable,
  name,
  description: undefined,
  jsonSchema: {
    type: 'object',
    properties,
    required: Object.keys(properties).filter(
      (field) => !optionalFields.includes(field)
    ),
  },
});

/** `id('table')` field. */
const reference = (
  table: string,
  onDelete: 'restrict' | 'cascade' | 'unlink' = 'restrict'
): JsonSchemaNode => ({
  type: 'string',
  intlayer: { ref: table, onDelete },
});

const authorTable = createTable('author', { name: { type: 'string' } });
const tagTable = createTable('tag', { label: { type: 'string' } });
const commentTable = createTable(
  'comment',
  {
    body: { type: 'string' },
    postId: reference('blogPost', 'cascade'),
    parentId: reference('comment'),
  },
  ['parentId']
);
const settingsTable = createTable('settings', { theme: { type: 'string' } });

const blogTables = [
  blogPostTable,
  authorTable,
  tagTable,
  commentTable,
  settingsTable,
];

describe('buildDiagramModel', () => {
  it('lists `_id` first, then the top-level fields with short types', () => {
    const { nodes } = buildDiagramModel([blogPostTable]);
    const rows = nodes[0]!.rows;

    expect(rows[0]).toMatchObject({ path: '_id', isIdentifier: true });
    expect(rows.map((row) => row.path)).not.toContain('seo.description');
    expect(rows.find((row) => row.path === 'title')).toMatchObject({
      typeLabel: 'string',
      isTranslatable: true,
      isOptional: false,
    });
    expect(rows.find((row) => row.path === 'status')?.typeLabel).toBe(
      '"draft" | "published"'
    );
    expect(rows.find((row) => row.path === 'links')?.typeLabel).toBe(
      'object[]'
    );
    expect(rows.find((row) => row.path === 'tagIds')).toMatchObject({
      typeLabel: 'tag[]',
      reference: 'tag',
    });
    expect(rows.find((row) => row.path === 'rating')?.isOptional).toBe(true);
    expect(nodes[0]!.height).toBe(getNodeHeight(rows.length));
  });

  it('draws an edge per reference to a drawn table, with multiplicities', () => {
    const { edges } = buildDiagramModel(blogTables);
    const edgesById = new Map(edges.map((edge) => [edge.id, edge]));

    expect(edgesById.get('blogPost.authorId')).toMatchObject({
      targetTable: 'author',
      sourceMultiplicity: '*',
      targetMultiplicity: '1',
      onDelete: 'restrict',
    });
    expect(edgesById.get('blogPost.tagIds')?.targetMultiplicity).toBe('*');
    expect(edgesById.get('comment.parentId')).toMatchObject({
      targetTable: 'comment',
      targetMultiplicity: '0..1',
    });
    expect(edgesById.get('comment.postId')?.onDelete).toBe('cascade');
  });

  it('points the edge at the row of the field', () => {
    const { nodes, edges } = buildDiagramModel(blogTables);
    const edge = edges.find(({ id }) => id === 'comment.postId')!;
    const commentNode = nodes.find(({ name }) => name === 'comment')!;

    expect(commentNode.rows[edge.sourceRowIndex]?.path).toBe('postId');
  });

  it('keeps a reference to a table not drawn as a row only', () => {
    const { nodes, edges } = buildDiagramModel([blogPostTable]);

    expect(edges).toHaveLength(0);
    expect(
      nodes[0]!.rows.find((row) => row.path === 'authorId')?.reference
    ).toBe('author');
  });

  it('lists the identifier and references only in `keys` mode', () => {
    const { nodes, edges } = buildDiagramModel(blogTables, 'keys');
    const blogPostNode = nodes.find(({ name }) => name === 'blogPost')!;

    expect(blogPostNode.rows.map((row) => row.path)).toEqual([
      '_id',
      'authorId',
      'tagIds',
    ]);
    expect(
      edges.find(({ id }) => id === 'blogPost.tagIds')?.sourceRowIndex
    ).toBe(2);
  });
});

describe('computeAutoLayout', () => {
  it('places a table left of the tables it references', () => {
    const positions = computeAutoLayout(buildDiagramModel(blogTables));

    expect(positions.comment!.x).toBeLessThan(positions.blogPost!.x);
    expect(positions.blogPost!.x).toBeLessThan(positions.author!.x);
    expect(positions.author!.x).toBe(positions.tag!.x);
  });

  it('puts tables without references in a grid below the graph', () => {
    const model = buildDiagramModel(blogTables);
    const positions = computeAutoLayout(model);
    const linkedBounds = getDiagramBounds(
      model.nodes.filter(({ name }) => name !== 'settings'),
      positions
    )!;

    expect(positions.settings!.y).toBeGreaterThan(linkedBounds.maxY);
    expect(positions.settings!.x).toBe(0);
  });

  it('stacks the tables of a column without overlap', () => {
    const model = buildDiagramModel(blogTables);
    const positions = computeAutoLayout(model);
    const [first, second] = [positions.author!, positions.tag!].sort(
      (a, b) => a.y - b.y
    );
    const firstName = first === positions.author ? 'author' : 'tag';
    const firstHeight = model.nodes.find(
      ({ name }) => name === firstName
    )!.height;

    expect(second!.y).toBeGreaterThanOrEqual(first!.y + firstHeight);
  });

  it('terminates on tables referencing each other', () => {
    const first = createTable('first', { otherId: reference('second') });
    const second = createTable('second', { otherId: reference('first') });
    const positions = computeAutoLayout(buildDiagramModel([first, second]));

    expect(Object.keys(positions).sort()).toEqual(['first', 'second']);
    expect(positions.first!.x).not.toBe(positions.second!.x);
  });
});

describe('resolvePositions', () => {
  it('keeps saved positions and places new tables below them', () => {
    const model = buildDiagramModel(blogTables);
    const stored = {
      blogPost: { x: 400, y: 80 },
      author: { x: 800, y: 80 },
    };
    const positions = resolvePositions(model, stored);
    const placedBounds = getDiagramBounds(
      model.nodes.filter(({ name }) => name in stored),
      stored
    )!;

    expect(positions.blogPost).toEqual(stored.blogPost);
    expect(positions.author).toEqual(stored.author);

    for (const name of ['tag', 'comment', 'settings']) {
      expect(positions[name]!.y).toBeGreaterThan(placedBounds.maxY);
    }
  });

  it('ignores saved positions of tables not drawn', () => {
    const model = buildDiagramModel([authorTable]);

    expect(resolvePositions(model, { removed: { x: 9, y: 9 } })).toEqual(
      computeAutoLayout(model)
    );
  });
});

describe('getEdgeGeometry', () => {
  it('joins side by side tables by their facing sides', () => {
    const geometry = getEdgeGeometry({
      sourcePosition: { x: 0, y: 0 },
      sourceRowIndex: 2,
      targetPosition: { x: 600, y: 100 },
      isSelfReference: false,
    });

    expect(geometry.source).toEqual({
      x: NODE_WIDTH,
      y: getRowAnchorY({ x: 0, y: 0 }, 2),
      side: 'right',
    });
    expect(geometry.target).toEqual({
      x: 600,
      y: getRowAnchorY({ x: 600, y: 100 }, 0),
      side: 'left',
    });
    expect(geometry.path.startsWith(`M ${NODE_WIDTH} `)).toBe(true);
  });

  it('enters a table on the left through its right side', () => {
    const geometry = getEdgeGeometry({
      sourcePosition: { x: 600, y: 0 },
      sourceRowIndex: 1,
      targetPosition: { x: 0, y: 0 },
      isSelfReference: false,
    });

    expect(geometry.source.side).toBe('left');
    expect(geometry.target).toMatchObject({ x: NODE_WIDTH, side: 'right' });
  });

  it('loops on one side for stacked tables and self-references', () => {
    const stacked = getEdgeGeometry({
      sourcePosition: { x: 0, y: 0 },
      sourceRowIndex: 1,
      targetPosition: { x: 40, y: 400 },
      isSelfReference: false,
    });
    const self = getEdgeGeometry({
      sourcePosition: { x: 0, y: 0 },
      sourceRowIndex: 3,
      targetPosition: { x: 0, y: 0 },
      isSelfReference: true,
    });

    expect(stacked.source.side).toBe(stacked.target.side);
    expect(self.source).toMatchObject({ x: NODE_WIDTH, side: 'right' });
    expect(self.target).toMatchObject({ x: NODE_WIDTH, side: 'right' });
  });
});

describe('viewport', () => {
  it('fits the tables without zooming past 100 %', () => {
    const viewport = getFitViewport(
      { minX: 0, minY: 0, maxX: 200, maxY: 100 },
      1000,
      800,
      0.2
    );

    expect(viewport).toEqual({ scale: 1, x: 400, y: 350 });
  });

  it('zooms out to fit a large diagram, within the minimum', () => {
    const viewport = getFitViewport(
      { minX: -100, minY: 0, maxX: 3900, maxY: 1000 },
      1000,
      800,
      0.2
    );

    expect(viewport.scale).toBeLessThan(1);
    expect(viewport.scale).toBeGreaterThanOrEqual(0.2);
    // Centered: the left edge of the content sits where the right one ends
    expect(viewport.x + -100 * viewport.scale).toBeCloseTo(
      1000 - (viewport.x + 3900 * viewport.scale)
    );
  });

  it('keeps the point under the cursor when zooming', () => {
    const viewport = { x: 100, y: 50, scale: 1 };
    const zoomed = zoomDiagramViewport(viewport, 2, 300, 250);
    const canvasPoint = { x: (300 - 100) / 1, y: (250 - 50) / 1 };

    expect(zoomed.scale).toBe(2);
    expect(zoomed.x + canvasPoint.x * zoomed.scale).toBeCloseTo(300);
    expect(zoomed.y + canvasPoint.y * zoomed.scale).toBeCloseTo(250);
  });

  it('clamps the zoom', () => {
    expect(zoomDiagramViewport({ x: 0, y: 0, scale: 1 }, 100, 0, 0).scale).toBe(
      2
    );
    expect(
      zoomDiagramViewport({ x: 0, y: 0, scale: 1 }, 0.001, 0, 0).scale
    ).toBe(0.2);
  });
});
