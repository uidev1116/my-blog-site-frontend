import { describe, expect, it } from 'vitest';
import truncate from './truncate';

describe('truncate', () => {
  it('指定長以下ならそのまま返す', () => {
    expect(truncate('abc', 3)).toBe('abc');
  });

  it('超えたら切り詰めて末尾を付ける', () => {
    expect(truncate('abcdef', 3)).toBe('abc...');
    expect(truncate('abcdef', 3, '…')).toBe('abc…');
  });

  it('絵文字などのサロゲートペアを途中で切らず、1 文字として数える', () => {
    expect(truncate('😀😀😀', 2)).toBe('😀😀...');
    expect(truncate('a😀b', 2)).toBe('a😀...');
  });
});
