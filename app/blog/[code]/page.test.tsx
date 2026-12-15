import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({
  getAllBlogEntries: vi.fn(),
  getTagRelationalEntries: vi.fn(),
  getBlogEntry: vi.fn(),
  getMetadata: vi.fn(),
  getOgp: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));
vi.mock('../api', () => ({
  getAllBlogEntries: m.getAllBlogEntries,
  getTagRelationalEntries: m.getTagRelationalEntries,
  getBlogEntry: m.getBlogEntry,
}));
vi.mock('@/app/api', async (importOriginal) => ({
  getMetadata: m.getMetadata,
  getOgp: m.getOgp,
  toMetaDescription: (await importOriginal<typeof import('@/app/api')>())
    .toMetaDescription,
}));
vi.mock('next/navigation', () => ({ notFound: m.notFound }));
vi.mock('../routes/BlogDetailRoute', () => ({ default: () => null }));

import BlogDetailPage, {
  dynamicParams,
  generateMetadata,
  generateStaticParams,
} from './page';

const params = { params: Promise.resolve({ code: 'a' }) };

beforeEach(() => {
  vi.clearAllMocks();
});

describe('/blog/[code]', () => {
  it('メタデータから OGP 画像を除き、canonical を付ける', async () => {
    m.getMetadata.mockResolvedValue({
      title: 't',
      openGraph: { title: 't', images: [{ url: 'x' }] },
      twitter: { title: 't', images: ['x'] },
    });

    const meta = await generateMetadata(params);

    expect(m.getMetadata).toHaveBeenCalledWith({ blog: 'blog', entry: 'a' });
    expect(meta.openGraph).not.toHaveProperty('images');
    expect(meta.twitter).not.toHaveProperty('images');
    expect(meta.alternates?.canonical).toBe('/blog/a/');
    expect(meta.title).toBe('t');
  });

  it('openGraph / twitter が無くても落ちない', async () => {
    m.getMetadata.mockResolvedValue({});
    const meta = await generateMetadata(params);
    expect(meta.openGraph).toBeUndefined();
  });

  it('静的書き出しでは、ビルド時に生成した記事だけを配信する', () => {
    expect(dynamicParams).toBe(false);
  });

  it('静的パラメータは全記事のコード', async () => {
    m.getAllBlogEntries.mockResolvedValue([{ code: 'a' }, { code: 'b' }]);
    expect(await generateStaticParams()).toEqual([
      { code: 'a' },
      { code: 'b' },
    ]);
  });

  const entry = {
    code: 'a',
    title: '記事',
    path: '/blog/a/',
    createdAt: new Date('2024-01-02T00:00:00Z'),
    updatedAt: new Date('2025-01-02T00:00:00Z'),
  };

  it('記事と関連記事を BlogDetailRoute に渡す', async () => {
    m.getBlogEntry.mockResolvedValue(entry);
    m.getTagRelationalEntries.mockResolvedValue([{ code: 'b' }]);
    m.getOgp.mockResolvedValue({ description: '説明' });
    const el = await BlogDetailPage(params);
    const [, route] = el.props.children;
    // 下書きは、静的書き出しでは扱わない(プレビューは /blog/preview/)
    expect(m.getBlogEntry).toHaveBeenCalledWith('a');
    expect(m.getTagRelationalEntries).toHaveBeenCalledWith('a');
    expect(route.props).toEqual({
      entry,
      relationalEntries: [{ code: 'b' }],
    });
  });

  it('構造化データとして BlogPosting を出す(description は meta と同じ値)', async () => {
    m.getBlogEntry.mockResolvedValue({
      ...entry,
      user: { name: '著者', url: 'https://example.com/profile/' },
    });
    m.getTagRelationalEntries.mockResolvedValue([]);
    m.getOgp.mockResolvedValue({ description: 'あ'.repeat(200) });
    const el = await BlogDetailPage(params);
    const [jsonLd] = el.props.children;
    expect(m.getOgp).toHaveBeenCalledWith({ blog: 'blog', entry: 'a' });
    expect(jsonLd.props.data).toMatchObject({
      '@type': 'BlogPosting',
      headline: '記事',
      description: 'あ'.repeat(120) + '...',
      url: 'https://example.com/blog/a/',
      datePublished: '2024-01-02T00:00:00.000Z',
      dateModified: '2025-01-02T00:00:00.000Z',
      image: ['https://example.com/blog/a/opengraph-image'],
      author: {
        '@type': 'Person',
        name: '著者',
        url: 'https://example.com/profile/',
      },
    });
  });

  it('ユーザー情報が無ければ author を出さない', async () => {
    m.getBlogEntry.mockResolvedValue(entry);
    m.getTagRelationalEntries.mockResolvedValue([]);
    m.getOgp.mockResolvedValue({ description: '説明' });
    const el = await BlogDetailPage(params);
    const [jsonLd] = el.props.children;
    expect(jsonLd.props.data).not.toHaveProperty('author');
  });

  it('記事が無ければ notFound', async () => {
    m.getBlogEntry.mockResolvedValue(null);
    await expect(BlogDetailPage(params)).rejects.toThrow('NEXT_NOT_FOUND');
    expect(m.getTagRelationalEntries).not.toHaveBeenCalled();
  });
});
