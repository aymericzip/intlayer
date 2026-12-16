import type {
  DatabaseRegistry,
  DatabaseRelationDescriptor,
  DatabaseTableDescriptor,
  DatabaseTableName,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import type { RecordActor, StoredVariant } from '../core/adapter';
import type { FilterScalar, SortDirection } from '../core/filters';
import type { Id } from '../core/ids';
import type { LocalizedValue, TranslationStatus } from '../core/translations';
import type { RecordVariantChain, RecordVariantValue } from '../core/variants';

export type { DatabaseTableName };

/**
 * Resolves an intersection or alias into one object type, so the editor shows
 * the fields of a record instead of the name of the type that built it.
 */
type Simplify<Value> = { [Key in keyof Value]: Value[Key] } & {};

/** Generated description of a table. */
export type TableDescriptor<TableName extends DatabaseTableName> =
  DatabaseRegistry[TableName] extends DatabaseTableDescriptor
    ? DatabaseRegistry[TableName]
    : DatabaseTableDescriptor;

/** Declared fields of a table. */
type TableFields<TableName extends DatabaseTableName> =
  TableDescriptor<TableName>['fields'];

/** Name of a field of a table. */
export type FieldName<TableName extends DatabaseTableName> =
  keyof TableFields<TableName> & string;

/** Name of a relation of a table. */
export type RelationName<TableName extends DatabaseTableName> =
  keyof TableDescriptor<TableName>['relations'] & string;

/** Description of a relation of a table. */
type Relation<
  TableName extends DatabaseTableName,
  Name extends RelationName<TableName>,
> = TableDescriptor<TableName>['relations'][Name] extends DatabaseRelationDescriptor
  ? TableDescriptor<TableName>['relations'][Name]
  : DatabaseRelationDescriptor;

/** Table of the records of a relation. */
export type RelatedTable<
  TableName extends DatabaseTableName,
  Name extends RelationName<TableName>,
> = Relation<TableName, Name>['table'] extends DatabaseTableName
  ? Relation<TableName, Name>['table']
  : DatabaseTableName;

/** Replaces the strings of a reference field by `Id<Target>`. */
type ToId<Value, Target extends string> = Value extends string
  ? Id<Target>
  : Value extends readonly (infer Element)[]
    ? ToId<Element, Target>[]
    : Value;

/** Field value with its reference typed as an `Id`. */
type WithReference<
  TableName extends DatabaseTableName,
  Field extends PropertyKey,
  Value,
> = Field extends keyof TableDescriptor<TableName>['references']
  ? TableDescriptor<TableName>['references'][Field] extends string
    ? ToId<Value, TableDescriptor<TableName>['references'][Field]>
    : Value
  : Value;

/** Whether a field is translatable. */
type IsTranslatable<
  TableName extends DatabaseTableName,
  Field extends PropertyKey,
> = Field extends TableDescriptor<TableName>['translatable'] ? true : false;

/** Shape of a translatable string in each context (spec §4.4). */
type TranslatableShape<Value, Mode extends FieldMode> = Value extends string
  ? Mode extends 'localized'
    ? string
    : Mode extends 'multilingual'
      ? LocalizedValue
      : string | LocalizedValue
  : Value;

/**
 * How translatable fields are typed: `localized` (read with a locale),
 * `multilingual` (read without locale), `write`.
 */
export type FieldMode = 'localized' | 'multilingual' | 'write';

/** Content of a record of a table in a given mode. */
export type TableData<
  TableName extends DatabaseTableName,
  Mode extends FieldMode,
> = {
  [Field in keyof TableFields<TableName>]: IsTranslatable<
    TableName,
    Field
  > extends true
    ? TranslatableShape<TableFields<TableName>[Field], Mode>
    : WithReference<TableName, Field, TableFields<TableName>[Field]>;
};

/** Fields every record carries. */
export type RecordSystemFields<TableName extends DatabaseTableName> = {
  _id: Id<TableName>;
  _createdAt: Date;
  _updatedAt: Date;
  _createdBy?: RecordActor;
  _updatedBy?: RecordActor;
  /** Variant served, `null` for the base record. */
  _variant?: RecordVariantValue | null;
};

/** A locale accepted by the project. */
export type DatabaseLocale = LocalesValues;

/** Operators applicable to a field, by value type. */
export type FieldFilter<Value> = Value extends readonly (infer Element)[]
  ? { has?: Element; exists?: boolean }
  : {
      eq?: Value | null;
      ne?: Value | null;
      in?: Value[];
      nin?: Value[];
      gt?: Value;
      gte?: Value;
      lt?: Value;
      lte?: Value;
      exists?: boolean;
      contains?: Value extends string ? string : never;
    };

/** `where` clause of a table (spec §9.3). */
export type Where<TableName extends DatabaseTableName> = {
  [Field in keyof TableData<TableName, 'localized'>]?:
    | Exclude<
        TableData<TableName, 'localized'>[Field],
        undefined | readonly unknown[]
      >
    | FieldFilter<Exclude<TableData<TableName, 'localized'>[Field], undefined>>;
} & {
  _id?: Id<TableName> | FieldFilter<Id<TableName>>;
  _createdAt?: Date | FieldFilter<Date>;
  _updatedAt?: Date | FieldFilter<Date>;
  and?: Where<TableName>[];
  or?: Where<TableName>[];
};

/** `orderBy` clause of a table. */
export type OrderBy<TableName extends DatabaseTableName> = Partial<
  Record<
    FieldName<TableName> | '_id' | '_createdAt' | '_updatedAt',
    SortDirection
  >
>;

/** Options of a relation in `include`. */
export type IncludeRelationOptionsFor<TableName extends DatabaseTableName> = {
  select?: readonly FieldName<TableName>[];
  where?: Where<TableName>;
  orderBy?: OrderBy<TableName>;
  limit?: number;
  count?: boolean;
  include?: IncludeFor<TableName>;
};

/** `include` clause of a table: relations by name. */
export type IncludeFor<TableName extends DatabaseTableName> = {
  [Name in RelationName<TableName>]?:
    | true
    | IncludeRelationOptionsFor<RelatedTable<TableName, Name>>;
};

/** Options of `get`. */
export type GetOptions<TableName extends DatabaseTableName> = {
  /** Resolve translatable fields to this locale, with fallback. */
  locale?: DatabaseLocale;
  /** Locale tried after `locale`. */
  fallbackLocale?: DatabaseLocale;
  /** Variant to serve, or a preference chain (`'default'` = base). */
  variant?: RecordVariantChain;
  /** Fields to return. */
  select?: readonly FieldName<TableName>[];
  /** Relations to load in the same request. */
  include?: IncludeFor<TableName>;
  /** Add `_translation` with the status of each translatable field. */
  withTranslationStatus?: boolean;
};

/** Options of `list`. */
export type ListOptions<TableName extends DatabaseTableName> =
  GetOptions<TableName> & {
    where?: Where<TableName>;
    orderBy?: OrderBy<TableName>;
    /** Page size, 20 by default, at most 100. */
    limit?: number;
    /** Cursor of the next page. */
    cursor?: string | null;
  };

/** Options of a write. */
export type WriteOptions = {
  /** Locale of the translatable values given as strings. */
  locale?: DatabaseLocale;
};

/** Options of an update. */
export type UpdateOptions = WriteOptions & {
  /** Refuse the update (`RECORD_MODIFIED`) when the record changed since. */
  expectedUpdatedAt?: Date | string;
};

/**
 * Mode of the fields given the read options. Keyed on the `locale` property:
 * `{ locale?: undefined }` is a weak type, which options with other keys
 * (`select`, `include`) never extend.
 */
type ModeOf<Options> = Options extends { locale: string }
  ? 'localized'
  : Options extends { locale: undefined }
    ? 'multilingual'
    : 'locale' extends keyof Options
      ? 'localized' | 'multilingual'
      : 'multilingual';

/** Fields kept by `select`. */
type SelectedData<
  TableName extends DatabaseTableName,
  Mode extends FieldMode,
  Options,
> = Options extends { select: readonly (infer Selected)[] }
  ? Pick<
      TableData<TableName, Mode>,
      Selected & keyof TableData<TableName, Mode>
    >
  : TableData<TableName, Mode>;

/** Shape of a relation in a result, for `get` or `list`. */
type IncludedShape<
  TableName extends DatabaseTableName,
  Name extends RelationName<TableName>,
  RelationOptions,
  Operation extends 'get' | 'list',
  Mode extends FieldMode,
> = Relation<TableName, Name>['inverse'] extends true
  ? Operation extends 'list'
    ? { count: number }
    : RelationOptions extends { count: true }
      ? { count: number }
      : {
          items: ResultRecord<
            RelatedTable<TableName, Name>,
            RelationOptions,
            'get',
            Mode
          >[];
          cursor: string | null;
        }
  : Relation<TableName, Name>['many'] extends true
    ? ResultRecord<
        RelatedTable<TableName, Name>,
        RelationOptions,
        'list',
        Mode
      >[]
    : ResultRecord<
        RelatedTable<TableName, Name>,
        RelationOptions,
        'list',
        Mode
      > | null;

/** Relations added to a result by `include`. */
type IncludedData<
  TableName extends DatabaseTableName,
  Options,
  Operation extends 'get' | 'list',
  Mode extends FieldMode,
> = Options extends { include: infer Include }
  ? {
      [Name in keyof Include & RelationName<TableName>]: IncludedShape<
        TableName,
        Name,
        Include[Name],
        Operation,
        Mode
      >;
    }
  : {};

/** `_translation` added by `withTranslationStatus`. */
type TranslationStatusData<Options> = Options extends {
  withTranslationStatus: true;
}
  ? { _translation: Record<string, TranslationStatus | 'missing'> }
  : {};

/** Parts of a read record, merged by `ResultRecord`. */
type RecordContent<
  TableName extends DatabaseTableName,
  Options,
  Operation extends 'get' | 'list',
  Mode extends FieldMode,
> = RecordSystemFields<TableName> &
  SelectedData<TableName, Mode, Options> &
  IncludedData<TableName, Options, Operation, Mode> &
  TranslationStatusData<Options>;

/**
 * Record returned by a read: system fields, the selected fields in the mode
 * set by `locale`, the relations of `include` and `_translation`.
 */
export type ResultRecord<
  TableName extends DatabaseTableName,
  Options,
  Operation extends 'get' | 'list',
  Mode extends FieldMode = ModeOf<Options>,
> =
  // A conditional type stays deferred while `Options` is generic, which breaks
  // the cycle `include` creates; it resolves to one flat object type.
  Options extends unknown
    ? {
        [
          Key in keyof RecordContent<TableName, Options, Operation, Mode>
        ]: RecordContent<TableName, Options, Operation, Mode>[Key];
      }
    : never;

/**
 * A record of a table as `get` returns it: system fields and every field, in
 * one locale by default. Names the record in the app (props, return types).
 *
 * @example
 * ```ts
 * const PostCard = ({ post }: { post: TableRecord<'blogPost'> }) => post.title;
 * ```
 */
export type TableRecord<
  TableName extends DatabaseTableName,
  Mode extends Exclude<FieldMode, 'write'> = 'localized',
> = ResultRecord<TableName, {}, 'get', Mode>;

/** Page returned by `list`. */
export type ResultPage<
  TableName extends DatabaseTableName,
  Options,
> = Simplify<{
  items: ResultRecord<TableName, Options, 'list'>[];
  /** Cursor of the next page, `null` on the last one. */
  cursor: string | null;
}>;

/** Content accepted by `insert`. */
export type InsertData<TableName extends DatabaseTableName> = Simplify<
  TableData<TableName, 'write'>
>;

/** Content accepted by `update`, `upsertVariant`. */
export type UpdateData<TableName extends DatabaseTableName> = Simplify<
  Partial<TableData<TableName, 'write'>>
>;

/** A variant of a record, with the fields it overrides. */
export type RecordVariant<TableName extends DatabaseTableName> = Simplify<
  Omit<StoredVariant, 'data'> & {
    data: Simplify<Partial<TableData<TableName, 'multilingual'>>>;
  }
>;

/** Insertion to run in `db.batch`, whose id other operations can reference. */
export type InsertOperation<TableName extends DatabaseTableName> = {
  readonly type: 'insert';
  readonly table: TableName;
  /** Placeholder of the future id, usable in the reference fields of the batch. */
  readonly id: Id<TableName>;
};

/** Update to run in `db.batch`. */
export type UpdateOperation<TableName extends DatabaseTableName> = {
  readonly type: 'update';
  readonly table: TableName;
};

/** Deletion to run in `db.batch`. */
export type DeleteOperation<TableName extends DatabaseTableName> = {
  readonly type: 'delete';
  readonly table: TableName;
};

/** Any operation of `db.batch`. */
export type DatabaseOperation =
  | InsertOperation<DatabaseTableName>
  | UpdateOperation<DatabaseTableName>
  | DeleteOperation<DatabaseTableName>;

/** Result of `db.batch`, per operation: id, updated record, or deletion. */
export type DatabaseOperationResult =
  | { type: 'insert'; id: string }
  | { type: 'update'; id: string }
  | { type: 'delete'; deleted: boolean };

/** Reads of a table, available everywhere (browser: `publicRead` tables only). */
export type ReadonlyTableClient<TableName extends DatabaseTableName> = {
  /** Reads one record; `null` when it does not exist. */
  get: <const Options extends GetOptions<TableName> = {}>(
    recordId: Id<TableName>,
    options?: Options
  ) => Promise<ResultRecord<TableName, Options, 'get'> | null>;
  /** Lists records, filtered, sorted and paginated by cursor. */
  list: <const Options extends ListOptions<TableName> = {}>(
    options?: Options
  ) => Promise<ResultPage<TableName, Options>>;
  /**
   * Turns an untrusted string (URL parameter) into an id of this table, after
   * a format check. `null` when malformed.
   */
  normalizeId: (value: unknown) => Id<TableName> | null;
};

/** Every operation of a table. Writes succeed on the server only. */
export type TableClient<TableName extends DatabaseTableName> =
  ReadonlyTableClient<TableName> & {
    /** Inserts a record and returns its id. */
    insert: (
      data: InsertData<TableName>,
      options?: WriteOptions
    ) => Promise<Id<TableName>>;
    /** Inserts several records in one request. */
    insertMany: (
      data: InsertData<TableName>[],
      options?: WriteOptions
    ) => Promise<Id<TableName>[]>;
    /** Updates some fields of a record and returns it. */
    update: <const Options extends UpdateOptions = {}>(
      recordId: Id<TableName>,
      patch: UpdateData<TableName>,
      options?: Options
    ) => Promise<ResultRecord<TableName, Options, 'get'>>;
    /** Deletes a record (and its variants); `onDelete` applies to incoming references. */
    delete: (recordId: Id<TableName>) => Promise<boolean>;
    /** Insertion for `db.batch`, with a placeholder id usable in the same batch. */
    insertOperation: (
      data: InsertData<TableName>,
      options?: WriteOptions
    ) => InsertOperation<TableName>;
    /** Update for `db.batch`. */
    updateOperation: (
      recordId: Id<TableName>,
      patch: UpdateData<TableName>,
      options?: UpdateOptions
    ) => UpdateOperation<TableName>;
    /** Deletion for `db.batch`. */
    deleteOperation: (recordId: Id<TableName>) => DeleteOperation<TableName>;
    /** Variants of a record. */
    listVariants: (
      recordId: Id<TableName>
    ) => Promise<RecordVariant<TableName>[]>;
    /** Creates or replaces a variant, with the fields it overrides only. */
    upsertVariant: (
      recordId: Id<TableName>,
      variant: RecordVariantValue,
      data: UpdateData<TableName>,
      options?: WriteOptions
    ) => Promise<RecordVariant<TableName>>;
    /** Copies the overrides of a variant into the base record, then deletes it. */
    promoteVariant: (
      recordId: Id<TableName>,
      variant: RecordVariantValue
    ) => Promise<ResultRecord<TableName, {}, 'get'>>;
    /** Deletes a variant. */
    deleteVariant: (
      recordId: Id<TableName>,
      variant: RecordVariantValue
    ) => Promise<boolean>;
  };

/** Tables of the project, as `db.<table>`. */
export type DatabaseTables = {
  [TableName in DatabaseTableName]: TableClient<TableName>;
};

/**
 * Client returned by `createDB()`: the same type on the server and in the
 * browser, so both implementations can never drift.
 */
export type DBClient = DatabaseTables & {
  /** Runs writes atomically, in one transaction (at most 500 operations). */
  batch: (
    operations: readonly DatabaseOperation[]
  ) => Promise<DatabaseOperationResult[]>;
};

/** Read-only client given to `query` handlers. */
export type ReadonlyDBClient = {
  [TableName in DatabaseTableName]: ReadonlyTableClient<TableName>;
};

/** Scalar accepted in filters, re-exported for custom filter builders. */
export type { FilterScalar };
