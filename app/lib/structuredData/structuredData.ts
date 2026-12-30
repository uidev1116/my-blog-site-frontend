import { BASE_URL } from '@/app/config';

const CONTEXT = 'https://schema.org';

const toAbsoluteUrl = (path: string) => new URL(path, BASE_URL).toString();

const isValidDate = (date: Date | undefined): date is Date =>
  date instanceof Date && !Number.isNaN(date.getTime());

export function buildWebSite({ name }: { name: string }) {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    name,
    url: toAbsoluteUrl('/'),
    inLanguage: 'ja',
  };
}

export function buildItemList(entries: { path: string }[]) {
  return {
    '@context': CONTEXT,
    '@type': 'ItemList',
    itemListElement: entries.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: toAbsoluteUrl(entry.path),
    })),
  };
}

export type StructuredDataAuthor = {
  name: string;
  url?: string;
};

type BlogPostingEntry = {
  title: string;
  path: string;
  createdAt: Date;
  updatedAt?: Date;
};

export function buildBlogPosting(
  entry: BlogPostingEntry,
  {
    description,
    author,
  }: { description: string; author?: StructuredDataAuthor },
) {
  const url = toAbsoluteUrl(entry.path);

  return {
    '@context': CONTEXT,
    '@type': 'BlogPosting',
    headline: entry.title,
    ...(description ? { description } : {}),
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: entry.createdAt.toISOString(),
    dateModified: (isValidDate(entry.updatedAt)
      ? entry.updatedAt
      : entry.createdAt
    ).toISOString(),
    // OGP 画像は記事ごとに動的生成している(app/blog/[code]/opengraph-image.tsx)
    image: [toAbsoluteUrl(`${entry.path}opengraph-image`)],
    ...(author
      ? {
          author: {
            '@type': 'Person',
            name: author.name,
            ...(author.url ? { url: author.url } : {}),
          },
        }
      : {}),
    inLanguage: 'ja',
  };
}
