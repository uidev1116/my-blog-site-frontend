import { BASE_URL } from '@/app/config';

const CONTEXT = 'https://schema.org';

const toAbsoluteUrl = (path: string) => new URL(path, BASE_URL).toString();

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
