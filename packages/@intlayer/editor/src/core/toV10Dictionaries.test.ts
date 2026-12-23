// @vitest-environment node
import { describe, expect, it, vi } from 'bun:test';
import { CrossFrameMessenger } from './CrossFrameMessenger';
import { CrossFrameStateManager } from './CrossFrameStateManager';
import type { DictionaryContent } from './EditorStateManager';
import { toV10Dictionaries } from './toV10Dictionaries';

const createDictionaries = (content: unknown): DictionaryContent =>
  ({
    'home::local::home.content.ts': { key: 'home', content },
  }) as unknown as DictionaryContent;

const v10Dictionaries = createDictionaries({ title: { $t: { en: 'Hi' } } });
const v9Dictionaries = createDictionaries({
  title: { nodeType: 'translation', translation: { en: 'Hi' } },
});

describe('toV10Dictionaries', () => {
  it('returns v10 dictionaries as is', () => {
    expect(toV10Dictionaries(v10Dictionaries)).toBe(v10Dictionaries);
  });

  it('converts the content of a v9 application', async () => {
    expect(await toV10Dictionaries(v9Dictionaries)).toEqual(v10Dictionaries);
  });

  it('drops a converted value replaced meanwhile', async () => {
    const messenger = new CrossFrameMessenger({
      allowedOrigins: ['*'],
      postMessageFn: vi.fn(),
    });
    const subscribeSpy = vi.spyOn(messenger, 'subscribe');
    const state = new CrossFrameStateManager<DictionaryContent>(
      'dictionaries',
      messenger,
      { parseReceived: toV10Dictionaries }
    );

    state.start();

    const receive = subscribeSpy.mock.calls.find(
      ([type]) => type === 'dictionaries/post'
    )?.[1] as (data: DictionaryContent) => void;
    const latestDictionaries = createDictionaries({ title: 'Latest' });

    receive(v9Dictionaries);
    receive(latestDictionaries);
    await toV10Dictionaries(v9Dictionaries);

    expect(state.value).toBe(latestDictionaries);

    receive(v9Dictionaries);
    await vi.waitFor(() => expect(state.value).toEqual(v10Dictionaries));
    state.stop();
  });
});
