import { describe, expect, it } from 'bun:test';
import { getVisitorDevice } from './visitorDevice';

const MAC_SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)';
const ANDROID_PHONE =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const WINDOWS_CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

describe('getVisitorDevice', () => {
  it.each([
    [MAC_SAFARI, 'desktop', 'macOS', 'Safari'],
    [WINDOWS_CHROME, 'desktop', 'Windows', 'Chrome'],
    [`${WINDOWS_CHROME} Edg/140.0.0.0`, 'desktop', 'Windows', 'Edge'],
    [`${WINDOWS_CHROME} OPR/120.0.0.0`, 'desktop', 'Windows', 'Opera'],
    [
      'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0',
      'desktop',
      'Linux',
      'Firefox',
    ],
    [
      'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
      'desktop',
      'ChromeOS',
      'Chrome',
    ],
    [
      `${IPHONE} AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1`,
      'mobile',
      'iOS',
      'Safari',
    ],
    [
      `${IPHONE} AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1`,
      'mobile',
      'iOS',
      'Chrome',
    ],
    [ANDROID_PHONE, 'mobile', 'Android', 'Chrome'],
    [
      ANDROID_PHONE.replace('Chrome/', 'SamsungBrowser/28.0 Chrome/'),
      'mobile',
      'Android',
      'Samsung Internet',
    ],
    [ANDROID_PHONE.replace('Mobile ', ''), 'tablet', 'Android', 'Chrome'],
    [
      'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'tv',
      'Linux',
      'Chrome',
    ],
  ] as const)('reads %s', (userAgent, deviceType, operatingSystem, browser) => {
    expect(getVisitorDevice(userAgent)).toEqual({
      deviceType,
      operatingSystem,
      browser,
    });
  });

  it('leaves out what it does not recognize', () => {
    expect(getVisitorDevice('')).toEqual({});
    expect(getVisitorDevice('MyApp/1.0')).toEqual({});
  });

  it('reads the screen size of the signature', () => {
    expect(
      getVisitorDevice(MAC_SAFARI, '1440x900x30|8|MacIntel|0|Europe/Paris|fr')
        .screenSize
    ).toBe('1440x900');
    expect(
      getVisitorDevice(MAC_SAFARI, 'undefinedxundefined')
    ).not.toHaveProperty('screenSize');
    expect(getVisitorDevice(MAC_SAFARI, '<b>x900x30')).not.toHaveProperty(
      'screenSize'
    );
  });

  it('counts a phone once, whichever way it is held', () => {
    expect(
      getVisitorDevice(ANDROID_PHONE, '915x412x24|8|Linux armv81|5').screenSize
    ).toBe('412x915');
  });

  it('tells an iPad from the Mac it claims to be', () => {
    expect(getVisitorDevice(MAC_SAFARI, '1024x1366x24|8|MacIntel|5')).toEqual({
      deviceType: 'tablet',
      operatingSystem: 'iPadOS',
      browser: 'Safari',
      screenSize: '1024x1366',
    });
  });
});
