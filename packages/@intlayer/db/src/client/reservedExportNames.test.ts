import { expect, it } from 'bun:test';
import {
  DATABASE_TABLE_OPERATION_NAMES,
  RESERVED_DATABASE_EXPORT_NAMES,
} from '@intlayer/config/utils';
import * as serverExports from '../index';
import * as browserExports from '../index.browser';
import { TABLE_OPERATIONS } from './table';

it('reserves every runtime export of the package', () => {
  const names = new Set([
    ...Object.keys(serverExports),
    ...Object.keys(browserExports),
  ]);

  expect([...RESERVED_DATABASE_EXPORT_NAMES].sort()).toEqual([...names].sort());
});

it('reserves every operation of a table', () => {
  expect([...DATABASE_TABLE_OPERATION_NAMES]).toEqual(
    Object.keys(TABLE_OPERATIONS)
  );
});
