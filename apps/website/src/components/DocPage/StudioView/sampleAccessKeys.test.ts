import { describe, expect, it } from 'bun:test';
import { getExpirationDate, getMaskedSecret } from './sampleAccessKeys';

describe('sample access keys', () => {
  it('computes the expiration date', () => {
    expect(getExpirationDate('1m')?.toISOString()).toStartWith('2027-02-15');
    expect(getExpirationDate('1y')?.toISOString()).toStartWith('2028-01-15');
    expect(getExpirationDate('3y')?.toISOString()).toStartWith('2030-01-15');
    expect(getExpirationDate('none')).toBeNull();
  });

  it('changes the secret after a refresh', () => {
    expect(getMaskedSecret(2)).not.toBe(getMaskedSecret(1));
  });
});
