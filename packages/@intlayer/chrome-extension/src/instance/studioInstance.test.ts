import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import {
  CLOUD_INSTANCE,
  checkStudioInstance,
  normalizeInstanceUrl,
  readStudioInstance,
  saveStudioInstance,
} from './studioInstance';

const SELF_HOSTED = {
  studioUrl: 'https://studio.example.org',
  backendUrl: 'https://back.example.org',
};

const request = vi.fn(async () => true);

beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
  request.mockResolvedValue(true);
  vi.stubGlobal('chrome', { permissions: { request } });
});

afterEach(() => vi.unstubAllGlobals());

describe('normalizeInstanceUrl', () => {
  it('keeps the origin of web URLs only', () => {
    expect(normalizeInstanceUrl(' https://studio.example.org/fr/flags ')).toBe(
      'https://studio.example.org'
    );
    expect(normalizeInstanceUrl('http://localhost:3100')).toBe(
      'http://localhost:3100'
    );
    expect(normalizeInstanceUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeInstanceUrl('studio.example.org')).toBeNull();
  });
});

describe('readStudioInstance', () => {
  it('uses the hosted instance by default and for a corrupted entry', () => {
    expect(readStudioInstance()).toEqual(CLOUD_INSTANCE);
    localStorage.setItem('intlayer-studio-instance', '{');
    expect(readStudioInstance()).toEqual(CLOUD_INSTANCE);
  });

  it('restores a saved instance until the hosted one is chosen', () => {
    saveStudioInstance(SELF_HOSTED);
    expect(readStudioInstance()).toEqual(SELF_HOSTED);
    saveStudioInstance(CLOUD_INSTANCE);
    expect(readStudioInstance()).toEqual(CLOUD_INSTANCE);
  });
});

describe('checkStudioInstance', () => {
  it('accepts a backend that answers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ status: 'ok' }))
    );

    expect(await checkStudioInstance(SELF_HOSTED)).toBeNull();
    expect(request).toHaveBeenCalledWith({
      origins: ['https://back.example.org/*'],
    });
  });

  it('reports a refused access without calling the backend', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    request.mockResolvedValue(false);

    expect(await checkStudioInstance(SELF_HOSTED)).toBe('accessRefused');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports a server that is not an Intlayer backend', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html></html>'))
    );

    expect(await checkStudioInstance(SELF_HOSTED)).toBe('unreachable');
  });
});
