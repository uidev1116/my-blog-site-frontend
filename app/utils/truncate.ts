export default function truncate(
  string: string,
  length: number,
  end: string = '...',
) {
  // 絵文字などのサロゲートペアを 1 文字として扱う(途中で切ると文字化けする)
  const chars = [...string];
  return chars.length <= length
    ? string
    : `${chars.slice(0, length).join('')}${end}`;
}
