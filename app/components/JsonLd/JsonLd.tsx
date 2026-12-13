type Props = {
  data: Record<string, unknown>;
};

// 構造化データ(JSON-LD)を出力する。
// 値に含まれる < をエスケープし、文字列中の </script> で script が閉じないようにする
export default function JsonLd({ data }: Props) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
