import { describe, expect, it } from 'bun:test';
import { getRequestContextFromHeaders } from './requestContext';

describe('getRequestContextFromHeaders', () => {
  it('reads a bearer token', () => {
    expect(
      getRequestContextFromHeaders({ authorization: 'Bearer  abc123 ' })
    ).toEqual({ accessToken: 'abc123' });
  });

  it('reads the client credential pair', () => {
    expect(
      getRequestContextFromHeaders({
        'x-intlayer-client-id': 'id',
        'x-intlayer-client-secret': ['secret', 'ignored'],
      })
    ).toEqual({ credentials: { clientId: 'id', clientSecret: 'secret' } });
  });

  it('ignores an incomplete pair and non-bearer schemes', () => {
    expect(
      getRequestContextFromHeaders({
        authorization: 'Basic abc',
        'x-intlayer-client-id': 'id',
      })
    ).toEqual({});
  });

  it('reads several access keys, without the incomplete ones', () => {
    expect(
      getRequestContextFromHeaders({
        'x-intlayer-access-keys': 'id-1:secret-1, id-2:secret-2,id-3,',
      })
    ).toEqual({
      accessKeys: [
        { clientId: 'id-1', clientSecret: 'secret-1' },
        { clientId: 'id-2', clientSecret: 'secret-2' },
      ],
    });
  });
});
