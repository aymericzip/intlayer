import type { AuthorProfile, BlogMetadata } from '@intlayer/docs';

/**
 * The only metadata the navigation, the breadcrumb and the post lists read off
 * a post. The whole tree ships with each blog page.
 */
export type BlogNavMetadata = Pick<
  BlogMetadata,
  | 'slugs'
  | 'relativeUrl'
  | 'url'
  | 'docKey'
  | 'title'
  | 'description'
  | 'createdAt'
> & {
  author?: Pick<AuthorProfile, 'name'>;
};

export type Section<
  Metadata extends BlogNavMetadata | BlogMetadata = BlogMetadata,
> = Record<string, CategorizedBlogData<Metadata>>;

export type CategorizedBlogData<
  Metadata extends BlogNavMetadata | BlogMetadata = BlogMetadata,
> = {
  title: string;
  default?: Metadata;
  subSections?: Section<Metadata>;
  /** Framework keys this section applies to. If absent, always visible. */
  frameworks?: string[];
};
