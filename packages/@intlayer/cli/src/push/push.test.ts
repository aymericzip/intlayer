import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getConfiguration } from '@intlayer/config/node';
import {
  formatDistantDictionaries,
  formatLocalDictionaries,
} from '@intlayer/engine/build';
import type { Dictionary } from '@intlayer/types/dictionary';
import { push } from './push';

const confirm = vi.fn<({ message }: { message: string }) => Promise<boolean>>();
const pushDictionaries = vi.fn(async ([dictionary]: Dictionary[]) => ({
  data: { newDictionaries: [{ ...dictionary, id: 'cms-id' }] },
}));

vi.mock('../loadPrompts', () => ({
  loadPrompts: async () => ({ confirm, isCancel: () => false }),
}));
vi.mock('../utils/checkAccess', () => ({
  checkCMSAuth: async () => true,
  getAuthenticatedAPI: async () => ({ dictionary: { pushDictionaries } }),
}));
vi.mock('../utils/selectCmsEnvironment', () => ({
  selectCmsEnvironment: async () => {},
}));
vi.mock('../pushLog', () => ({
  PushLogger: class {
    update = vi.fn();
    finish = vi.fn();
  },
}));

describe('push local declarations', () => {
  let baseDir: string;
  const options = () => ({
    build: false,
    configOptions: {
      baseDir,
      override: { log: { mode: 'disabled' as const } },
    },
  });

  beforeEach(async () => {
    baseDir = await mkdtemp(join(tmpdir(), 'intlayer-push-'));
    await writeFile(join(baseDir, 'package.json'), '{}');
    const config = getConfiguration(options().configOptions);
    const { cacheDir, unmergedDictionariesDir } = config.system;
    await mkdir(unmergedDictionariesDir, { recursive: true });
    await mkdir(cacheDir, { recursive: true });
    // Resolve the engine bundle without installing dependencies in the fixture.
    const moduleDir = join(baseDir, 'node_modules', 'intlayer');
    await mkdir(moduleDir, { recursive: true });
    await writeFile(join(moduleDir, 'index.js'), 'module.exports = {};');

    const filePath = 'home.content.json';
    const home = { key: 'home', content: { title: 'Home' } };
    await writeFile(join(baseDir, filePath), JSON.stringify(home));
    const [local] = formatLocalDictionaries({ [filePath]: home }, config);
    const cached = formatDistantDictionaries([{ ...local!, id: 'cms-id' }]);
    await writeFile(
      join(unmergedDictionariesDir, 'home.json'),
      JSON.stringify([...cached, local])
    );
    confirm.mockResolvedValue(true);
  });

  afterEach(async () => {
    process.exitCode = 0;
    await rm(baseDir, { recursive: true, force: true });
  });

  const writeRemoteDeclaration = async () =>
    writeFile(
      join(baseDir, 'about.content.json'),
      JSON.stringify({ key: 'about', location: 'remote', content: {} })
    );

  it('pushes the default hybrid once and ignores its CMS copy', async () => {
    await push(options());

    expect(process.exitCode).not.toBe(1);
    expect(pushDictionaries).toHaveBeenCalledExactlyOnceWith([
      expect.objectContaining({ key: 'home', location: 'hybrid' }),
    ]);
    expect(confirm).not.toHaveBeenCalled();
    const home = await readFile(join(baseDir, 'home.content.json'), 'utf8');
    expect(JSON.parse(home)).toMatchObject({
      id: 'cms-id',
      location: 'hybrid',
      content: { title: 'Home' },
    });
  });

  it('offers to delete only the remote declaration in a mixed push', async () => {
    await writeRemoteDeclaration();
    await push(options());

    expect(pushDictionaries).toHaveBeenCalledTimes(2);
    expect(confirm).toHaveBeenCalledOnce();
    const message = confirm.mock.calls[0]?.[0].message;
    expect(message).toContain('about');
    expect(message).not.toContain('home');
    expect(existsSync(join(baseDir, 'about.content.json'))).toBe(false);
    expect(existsSync(join(baseDir, 'home.content.json'))).toBe(true);
  });

  it('preserves hybrid files when automatic deletion is requested', async () => {
    await writeRemoteDeclaration();
    await push({ ...options(), deleteLocaleDictionary: true });

    expect(confirm).not.toHaveBeenCalled();
    expect(existsSync(join(baseDir, 'about.content.json'))).toBe(false);
    expect(existsSync(join(baseDir, 'home.content.json'))).toBe(true);
  });

  it('keeps the file when another declaration with the same key was pushed', async () => {
    await writeRemoteDeclaration();
    pushDictionaries.mockResolvedValueOnce({
      data: {
        newDictionaries: [
          {
            key: 'about',
            localId: 'about::local::other.content.json',
            id: 'other-id',
            content: {},
          },
        ],
      },
    });
    await push({ ...options(), dictionaries: ['about'] });

    expect(pushDictionaries).toHaveBeenCalledOnce();
    expect(confirm).not.toHaveBeenCalled();
    expect(existsSync(join(baseDir, 'about.content.json'))).toBe(true);
  });

  it('pushes the dictionaries of a message file, the file left as is', async () => {
    const config = getConfiguration(options().configOptions);
    const source = '{ "hero": { "title": "Hi {name}" } }\n';
    await mkdir(join(baseDir, 'messages'), { recursive: true });
    await writeFile(join(baseDir, 'messages/en.json'), source);
    const hero: Dictionary = {
      key: 'hero',
      locale: 'en',
      location: 'hybrid',
      filePath: 'messages/en.json',
      localId: 'hero::local::messages/en.json',
      content: { title: 'Hi' },
    };
    await writeFile(
      join(config.system.unmergedDictionariesDir, 'hero.json'),
      JSON.stringify([hero])
    );

    await push({ ...options(), dictionaries: ['hero'] });

    expect(pushDictionaries).toHaveBeenCalledExactlyOnceWith([
      expect.objectContaining({ key: 'hero', filePath: 'messages/en.json' }),
    ]);
    expect(confirm).not.toHaveBeenCalled();
    expect(await readFile(join(baseDir, 'messages/en.json'), 'utf8')).toBe(
      source
    );
  });

  it('sends nothing when asked to both delete and keep the files', async () => {
    await push({
      ...options(),
      deleteLocaleDictionary: true,
      keepLocaleDictionary: true,
    });

    expect(process.exitCode).toBe(1);
    expect(pushDictionaries).not.toHaveBeenCalled();
  });

  it('keeps a remote declaration if its push fails', async () => {
    await writeRemoteDeclaration();
    pushDictionaries.mockRejectedValueOnce(new Error('Push failed'));
    await push({ ...options(), dictionaries: ['about'] });

    expect(process.exitCode).toBe(1);

    expect(pushDictionaries).toHaveBeenCalledOnce();
    expect(confirm).not.toHaveBeenCalled();
    expect(existsSync(join(baseDir, 'about.content.json'))).toBe(true);
  });
});
