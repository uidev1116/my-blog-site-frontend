import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import JsonLd from './JsonLd';

describe('JsonLd', () => {
  it('構造化データを application/ld+json の script として出す', () => {
    const html = renderToStaticMarkup(
      <JsonLd
        data={{ '@context': 'https://schema.org', '@type': 'WebSite' }}
      />,
    );
    expect(html).toBe(
      '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite"}</script>',
    );
  });

  it('値に含まれる < をエスケープして、script を閉じさせない', () => {
    const html = renderToStaticMarkup(
      <JsonLd data={{ name: '</script><script>alert(1)</script>' }} />,
    );
    expect(html).not.toContain('</script><script>');
    expect(html).toContain('\\u003c/script>');
  });
});
