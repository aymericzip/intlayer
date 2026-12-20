import { describe, expect, it } from 'bun:test';
import { removeColor } from '@intlayer/config/logger';
import { formatDictionaryStatusRows } from './formatDictionaryStatusRows';

type Rows = Parameters<typeof formatDictionaryStatusRows>[0];

const format = (...rows: Rows) =>
  formatDictionaryStatusRows(rows).map(removeColor);

describe('formatDictionaryStatusRows', () => {
  it('shows the local id only for keys declared more than once', () => {
    expect(
      format(
        {
          dictionaryKey: 'user',
          localId: 'user::local::user.content.ts',
          labels: [{ status: 'pushed', tone: 'success' }],
        },
        {
          dictionaryKey: 'faq',
          localId: 'faq::local::b.content.ts',
          labels: [{ status: 'up-to-date', tone: 'neutral' }],
        },
        {
          dictionaryKey: 'faq',
          localId: 'faq::local::a.content.ts',
          labels: [{ status: 'error', tone: 'error' }],
        }
      )
    ).toEqual([
      ' - faq (a.content.ts) [✖ error]',
      ' - faq (b.content.ts) [= up-to-date]',
      ' - user               [✔ pushed]',
    ]);
  });

  it('aligns every label column, blank cells included', () => {
    expect(
      format(
        {
          dictionaryKey: 'app',
          labels: [{ name: 'local', status: 'built', tone: 'success' }],
        },
        {
          dictionaryKey: 'content',
          labels: [
            undefined,
            { name: 'distant', status: 'fetched', tone: 'success' },
          ],
        },
        {
          dictionaryKey: 'user',
          labels: [
            { name: 'local', status: 'building', tone: 'pending' },
            { name: 'distant', status: 'fetched', tone: 'success' },
          ],
        }
      )
    ).toEqual([
      ' - app     [local: ✔ built]',
      ' - content                     [distant: ✔ fetched]',
      ' - user    [local: ⏲ building] [distant: ✔ fetched]',
    ]);
  });

  it('keeps the location when asked, never the key', () => {
    const rows: Rows = ['a', 'b'].map((name) => ({
      dictionaryKey: 'hero',
      localId: `hero::local::src/${name}.content.ts`,
      labels: [{ name: 'local', status: 'built', tone: 'success' }],
    }));

    expect(
      formatDictionaryStatusRows(rows, { showLocation: true }).map(removeColor)
    ).toEqual([
      ' - hero (local::src/a.content.ts) [local: ✔ built]',
      ' - hero (local::src/b.content.ts) [local: ✔ built]',
    ]);
  });
});
