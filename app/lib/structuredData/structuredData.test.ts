import { describe, expect, it } from 'vitest';
import { buildItemList, buildWebSite } from './structuredData';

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
