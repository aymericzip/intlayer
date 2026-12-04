import type { Locale } from 'intlayer';
import type z from 'zod';

export abstract class adapter {
  abstract push<T extends z.ZodType>(table: T): void;
  abstract insert<T extends z.ZodType>(
    table: T,
    data: z.infer<T>,
    language: Locale,
    languages?: Locale[]
  ): void;
  abstract get<T extends z.ZodType>(table: T, language?: Locale): z.infer<T>[];
}
