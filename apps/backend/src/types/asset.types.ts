import type { Locale } from '@intlayer/types/allLocales';
import type { RenameId } from '@utils/mongoDB/types';
import type { Document, ObjectIdToString, Types } from 'mongoose';

/** File served instead of the default one of an asset, for one locale. */
export type AssetLocalizedFile = {
  /** Locale the file is served for. */
  locale: Locale;
  /** File name as provided by the uploader. */
  originalName: string;
  mimeType: string;
  /** File size in bytes. */
  size: number;
  s3Key: string;
  /** Direct URL of the file, whatever the locale of the visitor. */
  publicUrl: string;
  uploadedBy: Types.ObjectId;
  uploadedAt: Date;
};

export interface Asset extends Document {
  id: Types.ObjectId;
  /** Project this asset belongs to. */
  projectId: Types.ObjectId;
  /** Original file name as provided by the uploader. */
  originalName: string;
  /** MIME type (e.g. "image/jpeg"). */
  mimeType: string;
  /** File size in bytes. */
  size: number;
  /** S3 object key (used for deletion). */
  s3Key: string;
  /** Publicly accessible CDN URL. */
  publicUrl: string;
  /** Optional alt text for accessibility. */
  alt?: string;
  /** Optional caption displayed below the image. */
  caption?: string;
  /**
   * Files served from `publicUrl` in other locales. Without a match, the
   * default file above is served.
   */
  localizedFiles?: AssetLocalizedFile[];
  /** User who uploaded the asset. */
  uploadedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type AssetAPI = ObjectIdToString<Asset>;

export type AssetSchema = RenameId<Asset>;
export type AssetDocument = Document<unknown, {}, Asset> & Asset;
