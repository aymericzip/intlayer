import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import * as assetService from '@services/asset.service';
import * as assetUploadService from '@services/blog/assetUpload.service';
import * as databaseStorageService from '@services/database/databaseStorage.service';
import { GenericError } from '@utils/errors';
import Fastify, { type FastifyInstance } from 'fastify';
import { Types } from 'mongoose';
import type { AssetDocument } from '@/types/asset.types';
import type { Session } from '@/types/session.types';
import { assetRoute, assetRouter } from './asset.routes';

const assetId = String(new Types.ObjectId());
const projectId = String(new Types.ObjectId());

const uploadedFile = {
  s3Key: 'assets/project/new.png',
  publicUrl: 'https://bucket.example.com/assets/project/new.png',
  size: 3,
};

describe('asset routes', () => {
  let app: FastifyInstance;
  let session: Partial<Session>;

  beforeEach(async () => {
    session = {
      user: { id: String(new Types.ObjectId()) },
      project: { id: projectId, organizationId: String(new Types.ObjectId()) },
      roles: ['admin'],
    } as unknown as Partial<Session>;

    vi.spyOn(assetService, 'getAssetById').mockResolvedValue(
      {} as AssetDocument
    );
    vi.spyOn(assetService, 'getOrganizationAssetsBytes').mockResolvedValue(0);
    vi.spyOn(databaseStorageService, 'setAssetsBytes').mockResolvedValue(
      undefined as never
    );
    vi.spyOn(
      databaseStorageService,
      'assertStorageAvailable'
    ).mockResolvedValue(undefined as never);
    vi.spyOn(assetUploadService, 'uploadAsset').mockResolvedValue(uploadedFile);
    vi.spyOn(assetUploadService, 'deleteAssetFromS3').mockResolvedValue(
      undefined
    );

    app = Fastify();
    app.decorateRequest('session', null);
    app.addHook('onRequest', async (request) => {
      request.session = session as Session;
    });
    await app.register(assetRouter, { prefix: assetRoute });
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  const uploadLocalizedFile = (locale: string, payload = Buffer.from('img')) =>
    app.inject({
      method: 'PUT',
      url: `${assetRoute}/${assetId}/locales/${locale}`,
      headers: {
        'content-type': 'image/png',
        'x-file-name': encodeURIComponent('ロゴ.png'),
      },
      payload,
    });

  const mockSavedAsset = () =>
    vi.spyOn(assetService, 'setAssetLocalizedFile').mockResolvedValue({
      asset: { toJSON: () => ({ id: assetId }) } as unknown as AssetDocument,
      replacedS3Key: 'assets/project/old.png',
    });

  it('saves an image over 1 MB and removes the replaced one', async () => {
    const setLocalizedFile = mockSavedAsset();
    const response = await uploadLocalizedFile(
      'fr',
      Buffer.alloc(2 * 1024 * 1024)
    );

    expect(response.statusCode).toBe(200);
    expect(setLocalizedFile.mock.calls[0]?.[2]).toMatchObject({
      ...uploadedFile,
      locale: 'fr',
      originalName: 'ロゴ.png',
      mimeType: 'image/png',
    });
    expect(assetUploadService.deleteAssetFromS3).toHaveBeenCalledWith(
      'assets/project/old.png'
    );
  });

  it('removes the uploaded file when the asset is not updated', async () => {
    vi.spyOn(assetService, 'setAssetLocalizedFile').mockRejectedValue(
      new GenericError('BLOG_ASSET_NOT_FOUND')
    );
    const response = await uploadLocalizedFile('fr');

    expect(response.statusCode).toBe(404);
    expect(assetUploadService.deleteAssetFromS3).toHaveBeenCalledWith(
      uploadedFile.s3Key
    );
  });

  it('refuses an unknown locale', async () => {
    expect((await uploadLocalizedFile('klingon')).statusCode).toBe(400);
    expect(assetUploadService.uploadAsset).not.toHaveBeenCalled();
  });

  it('refuses a locale outside of the access of the member', async () => {
    session.allowedLocales = ['de'];
    const response = await uploadLocalizedFile('fr');

    expect(response.statusCode).toBe(403);
    expect(assetUploadService.uploadAsset).not.toHaveBeenCalled();
  });

  describe('deletion of the asset', () => {
    const deleteRequest = () =>
      app.inject({ method: 'DELETE', url: `${assetRoute}/${assetId}` });

    beforeEach(() => {
      vi.spyOn(assetService, 'getAssetById').mockResolvedValue({
        s3Key: 'assets/project/default.png',
        localizedFiles: [
          { s3Key: 'assets/project/fr.png' },
          { s3Key: 'assets/project/de.png' },
        ],
      } as AssetDocument);
    });

    it('removes the default file and every localized one from S3', async () => {
      const deleteAsset = vi
        .spyOn(assetService, 'deleteAsset')
        .mockResolvedValue(undefined);
      const response = await deleteRequest();

      expect(response.statusCode).toBe(200);
      expect(
        vi
          .mocked(assetUploadService.deleteAssetFromS3)
          .mock.calls.map(([s3Key]) => s3Key)
      ).toEqual([
        'assets/project/default.png',
        'assets/project/fr.png',
        'assets/project/de.png',
      ]);
      expect(deleteAsset).toHaveBeenCalledWith(assetId, projectId);
    });

    it('keeps the asset when a file cannot be removed', async () => {
      const deleteAsset = vi
        .spyOn(assetService, 'deleteAsset')
        .mockResolvedValue(undefined);
      vi.spyOn(assetUploadService, 'deleteAssetFromS3').mockRejectedValue(
        new Error('S3 is down')
      );
      const response = await deleteRequest();

      expect(response.statusCode).toBe(500);
      expect(deleteAsset).not.toHaveBeenCalled();
    });
  });
});
