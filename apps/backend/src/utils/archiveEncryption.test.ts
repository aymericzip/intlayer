import { afterEach, beforeEach, expect, it, vi } from 'bun:test';
import { decryptArchive, encryptArchive } from './archiveEncryption';

const content = Buffer.from('{"organization":"Acme"}');

beforeEach(() => {
  vi.stubEnv('BETTER_AUTH_SECRET', 'secret');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

it('reads back an encrypted archive', () => {
  const archive = encryptArchive(content);

  expect(archive.includes('Acme')).toBe(false);
  expect(decryptArchive(archive)).toEqual(content);
});

it('refuses an altered archive and another secret', () => {
  const archive = encryptArchive(content);
  const alteredArchive = Buffer.from(archive);
  alteredArchive[archive.length - 1]! ^= 1;

  expect(() => decryptArchive(alteredArchive)).toThrow();

  vi.stubEnv('BETTER_AUTH_SECRET', 'other');
  expect(() => decryptArchive(archive)).toThrow();
});

it('never writes an archive without a secret', () => {
  vi.stubEnv('BETTER_AUTH_SECRET', '');

  expect(() => encryptArchive(content)).toThrow('BETTER_AUTH_SECRET');
});
