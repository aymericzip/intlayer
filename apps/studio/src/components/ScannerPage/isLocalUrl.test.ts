import { describe, expect, it } from 'bun:test';
import { isLocalUrl } from './isLocalUrl';

describe('isLocalUrl', () => {
  it.each([
    'http://localhost:3000',
    'http://app.localhost',
    'http://127.0.0.1:8080',
    'http://10.1.2.3',
    'http://192.168.1.20',
    'http://172.16.0.1',
    'http://172.31.255.1',
    'http://[::1]:3000',
    'http://0.0.0.0',
  ])('detects %s', (url) => {
    expect(isLocalUrl(url)).toBe(true);
  });

  it.each([
    'https://example.com',
    'http://172.32.0.1',
    'http://192.169.1.1',
    'https://10.example.com',
    'not a url',
  ])('ignores %s', (url) => {
    expect(isLocalUrl(url)).toBe(false);
  });
});
