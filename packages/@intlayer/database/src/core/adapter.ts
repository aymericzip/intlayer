import type { Locale } from 'intlayer';
import type z from 'zod';

export abstract class adapter {
  abstract push<T extends z.ZodType>(table: T): void;
  abstract insert<T extends z.ZodType>(
    table: T,
    data: z.infer<T>,
    language: Locale,
    languages?: Locale[]
  ): string;
  abstract get<T extends z.ZodType>(
    table: T,
    id: string,
    language?: Locale
  ): z.infer<T>[];
}
