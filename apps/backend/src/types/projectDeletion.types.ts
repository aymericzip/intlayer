/** What the deletion of a project removes, in all its environments. */
export type ProjectDeletionImpact = {
  /** Dictionaries of this project only, deleted with it. */
  dictionaryCount: number;
  /** Dictionaries kept for the other projects using them. */
  sharedDictionaryCount: number;
  tagCount: number;
  assetCount: number;
  databaseTableCount: number;
  databaseRecordCount: number;
  flagCount: number;
  experimentCount: number;
};
