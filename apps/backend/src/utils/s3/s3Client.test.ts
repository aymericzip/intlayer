import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { NoSuchKey, S3ServiceException } from '@aws-sdk/client-s3';

vi.mock('@logger', () => ({ logger: { error: vi.fn() } }));

const { getMissingS3Variables, getS3Client, isS3UnavailableError } =
  await import('./s3Client');

const S3_VARIABLES = {
  S3_ENDPOINT: 'http://localhost:9000',
  S3_PUBLIC_URL: 'http://localhost:9000/intlayer',
  S3_ACCESS_KEY_ID: 'key',
  S3_SECRET_ACCESS_KEY: 'secret',
  S3_BUCKET_NAME: 'intlayer',
};

const createS3Error = (name: string, httpStatusCode?: number) =>
  new S3ServiceException({
    name,
    $fault: 'client',
    $metadata: { httpStatusCode },
  });

beforeEach(() => {
  for (const [name, value] of Object.entries(S3_VARIABLES)) {
    vi.stubEnv(name, value);
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getS3Client', () => {
  it('throws a readable error while a variable is missing', () => {
    vi.stubEnv('S3_BUCKET_NAME', '');

    expect(getMissingS3Variables()).toEqual(['S3_BUCKET_NAME']);
    expect(getS3Client).toThrow(
      expect.objectContaining({ errorKey: 'STORAGE_UNAVAILABLE' })
    );
  });

  it('is available once configured', () => {
    expect(getMissingS3Variables()).toEqual([]);
    expect(getS3Client()).toBeDefined();
  });
});

describe('isS3UnavailableError', () => {
  it.each([
    ['a refused connection', new Error('connect ECONNREFUSED')],
    ['a request without answer', createS3Error('TimeoutError')],
    ['a missing bucket', createS3Error('NoSuchBucket', 404)],
    ['a wrong secret', createS3Error('SignatureDoesNotMatch', 403)],
  ])('is true for %s', (_label, error) => {
    expect(isS3UnavailableError(error)).toBe(true);
  });

  it.each([
    [
      'a missing file',
      new NoSuchKey({ message: '', $metadata: { httpStatusCode: 404 } }),
    ],
    ['an unchanged file', createS3Error('304', 304)],
    ['a refused object', createS3Error('AccessDenied', 403)],
  ])('is false for %s', (_label, error) => {
    expect(isS3UnavailableError(error)).toBe(false);
  });
});
