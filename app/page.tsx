import HomeRoute from '@/app/routes/HomeRoute';
import { getBlogEntries, getMetadata, getRootBlog } from '@/app/api';
import { JsonLd } from '@/app/components/JsonLd';
import { buildItemList, buildWebSite } from '@/app/lib/structuredData';
import { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return await getMetadata();
}

export default async function HomePage() {
  const [{ indexPath, indexBlogName, entries }, { name }] = await Promise.all([
    getBlogEntries(),
    getRootBlog(),
  ]);

  return (
    <>
      <JsonLd data={buildWebSite({ name })} />
      <JsonLd data={buildItemList(entries)} />
      <HomeRoute
        blogPath={indexPath}
        blogName={indexBlogName}
        entries={entries}
      />
    </>
  );
}
