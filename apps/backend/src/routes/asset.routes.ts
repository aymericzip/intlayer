import {
  deleteAsset,
  deleteAssetLocalizedFile,
  getAssetById,
  getAssets,
  updateAsset,
  uploadAsset,
  uploadAssetLocalizedFile,
} from '@controllers/asset.controller';
import { assetContract } from '@intlayer/backend-contract/asset';
import { MAX_ASSET_SIZE_BYTES } from '@services/blog/assetUpload.service';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import type { FastifyInstance } from 'fastify';

export const assetRoute = assetContract.prefix;

export const assetRouter = async (fastify: FastifyInstance) => {
  // Accept raw image buffers for asset upload
  fastify.addContentTypeParser(
    /^image\//,
    { parseAs: 'buffer', bodyLimit: MAX_ASSET_SIZE_BYTES },
    (_request, body, done) => done(null, body)
  );

  registerContractRoutes(fastify, assetContract, {
    getAssets,
    getAssetById,
    uploadAsset,
    updateAsset,
    deleteAsset,
    uploadAssetLocalizedFile,
    deleteAssetLocalizedFile,
  });
};
