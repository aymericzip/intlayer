import { model, Schema } from 'mongoose';
import type {
  GlossaryTermModelType,
  GlossaryTermSchema,
} from '@/types/glossary.types';

export const glossaryTermSchema = new Schema<GlossaryTermSchema>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    term: {
      type: String,
      required: true,
    },
    termKey: {
      type: String,
      required: true,
    },
    translate: {
      type: Boolean,
      default: true,
    },
    // Translation by locale: validated by the contract
    translations: {
      type: Schema.Types.Mixed,
      default: () => ({}),
    },
    description: {
      type: String,
    },
    creatorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true, minimize: false }
);

// One definition per term of a project
glossaryTermSchema.index({ projectId: 1, termKey: 1 }, { unique: true });

export const GlossaryTermModel = model<
  GlossaryTermSchema,
  GlossaryTermModelType
>('glossary_term', glossaryTermSchema);
