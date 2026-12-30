import { expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({
  getBlogEntries: vi.fn(),
  getMetadata: vi.fn(),
  getRootBlog: vi.fn(),
}));
vi.mock('@/app/api', () => m);
vi.mock('@/app/routes/HomeRoute', () => ({ default: () => null }));

import HomePage, { generateMetadata } from './page';

it('メタデータはルートの設定を返す', async () => {
  m.getMetadata.mockResolvedValue({ title: 't' });
  expect(await generateMetadata()).toEqual({ title: 't' });
  expect(m.getMetadata).toHaveBeenCalledWith();
});

it('最新記事を HomeRoute に渡す', async () => {
  m.getBlogEntries.mockResolvedValue({
    indexPath: '/blog/',
    indexBlogName: 'ブログ',
    entries: [{ id: 1, path: '/blog/a/' }],
  });
  m.getRootBlog.mockResolvedValue({ name: 'サイト' });
  const el = await HomePage();
  const [, , route] = el.props.children;
  expect(route.props).toEqual({
    blogPath: '/blog/',
    blogName: 'ブログ',
    entries: [{ id: 1, path: '/blog/a/' }],
  });
});

it('構造化データとして WebSite と最新記事の ItemList を出す', async () => {
  m.getBlogEntries.mockResolvedValue({
    indexPath: '/blog/',
    indexBlogName: 'ブログ',
    entries: [{ id: 1, path: '/blog/a/' }],
  });
  m.getRootBlog.mockResolvedValue({ name: 'サイト' });
  const el = await HomePage();
  const [webSite, itemList] = el.props.children;
  expect(webSite.props.data).toMatchObject({
    '@type': 'WebSite',
    name: 'サイト',
    url: 'https://example.com/',
  });
  expect(itemList.props.data).toMatchObject({
    '@type': 'ItemList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, url: 'https://example.com/blog/a/' },
    ],
  });
});
