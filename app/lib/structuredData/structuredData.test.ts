import { describe, expect, it } from 'vitest';
import {
  buildBlogPosting,
  buildItemList,
  buildWebSite,
} from './structuredData';

describe('buildWebSite', () => {
  it('サイト名とトップの URL から WebSite を作る', () => {
    expect(buildWebSite({ name: 'サイト' })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'サイト',
      url: 'https://example.com/',
      inLanguage: 'ja',
    });
  });
});

describe('buildItemList', () => {
  it('記事のパスを絶対 URL にして、順番どおりに ListItem を並べる', () => {
    expect(buildItemList([{ path: '/blog/a/' }, { path: '/blog/b/' }])).toEqual(
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            url: 'https://example.com/blog/a/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            url: 'https://example.com/blog/b/',
          },
        ],
      },
    );
  });

  it('記事が無ければ空の一覧になる', () => {
    expect(buildItemList([]).itemListElement).toEqual([]);
  });
});

describe('buildBlogPosting', () => {
  const entry = {
    title: '記事タイトル',
    path: '/blog/a/',
    createdAt: new Date('2024-01-02T03:04:05Z'),
    updatedAt: new Date('2025-06-07T08:09:10Z'),
  };

  it('記事の情報から BlogPosting を作る', () => {
    expect(
      buildBlogPosting(entry, {
        description: '説明',
        author: { name: '著者', url: 'https://example.com/profile/' },
      }),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: '記事タイトル',
      description: '説明',
      url: 'https://example.com/blog/a/',
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': 'https://example.com/blog/a/',
      },
      datePublished: '2024-01-02T03:04:05.000Z',
      dateModified: '2025-06-07T08:09:10.000Z',
      image: ['https://example.com/blog/a/opengraph-image'],
      author: {
        '@type': 'Person',
        name: '著者',
        url: 'https://example.com/profile/',
      },
      inLanguage: 'ja',
    });
  });

  it('更新日時が無ければ公開日時を dateModified にする', () => {
    const data = buildBlogPosting(
      { ...entry, updatedAt: undefined },
      { description: '説明' },
    );
    expect(data.dateModified).toBe('2024-01-02T03:04:05.000Z');
  });

  it('更新日時が不正な日付なら公開日時を dateModified にする', () => {
    const data = buildBlogPosting(
      { ...entry, updatedAt: new Date('invalid') },
      { description: '説明' },
    );
    expect(data.dateModified).toBe('2024-01-02T03:04:05.000Z');
  });

  it('著者が無ければ author を出さない', () => {
    const data = buildBlogPosting(entry, { description: '説明' });
    expect(data).not.toHaveProperty('author');
  });

  it('著者の URL が無ければ name だけ出す', () => {
    const data = buildBlogPosting(entry, {
      description: '説明',
      author: { name: '著者' },
    });
    expect(data.author).toEqual({ '@type': 'Person', name: '著者' });
  });

  it('description が空なら出さない', () => {
    const data = buildBlogPosting(entry, { description: '' });
    expect(data).not.toHaveProperty('description');
  });
});
