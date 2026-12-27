import { type Model, model, Schema } from 'mongoose';
import type {
  DeletedItem,
  DeletedItemDocument,
} from '@/types/deletedItem.types';

const deletedItemSchema = new Schema<DeletedItem>(
  {
    kind: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    organizationId: { type: Schema.Types.ObjectId, default: null },
    projectId: { type: Schema.Types.ObjectId, default: null },
    claimedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

const deletedItemDocumentSchema = new Schema<DeletedItemDocument>({
  deletedItemId: { type: Schema.Types.ObjectId, required: true, index: true },
  position: { type: Number, required: true },
  document: { type: Schema.Types.Mixed, required: true },
  expiresAt: { type: Date, required: true },
});

// Copies hold the secret of access keys: MongoDB deletes them once expired
deletedItemSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
deletedItemDocumentSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const DeletedItemModel = model<DeletedItem, Model<DeletedItem>>(
  'deletedItem',
  deletedItemSchema
);

export const DeletedItemDocumentModel = model<
  DeletedItemDocument,
  Model<DeletedItemDocument>
>('deletedItemDocument', deletedItemDocumentSchema);
