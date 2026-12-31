import { PageLayout } from "@/components/page-layout";
import { SiteHeader } from "@/components/site-header";
import styles from "./library.module.css";
import Library from "./library";
import { shuffledShelfBooks } from "@/app/library/shelf-books";
import { pageMetadata } from "@/app/site-metadata";

export const metadata = pageMetadata("/library", "Library · Matthew Lee", "Browse my bookshelf, from design and political economy to science fiction.");
export const dynamic = "force-dynamic";

export default async function LibraryPage({ searchParams }: {
  searchParams: Promise<{ book?: string | string[] }>;
}) {
  const { book } = await searchParams;
  const books = shuffledShelfBooks();
  const slugs = Array.isArray(book) ? book : book ? [book] : [];
  const selected = books.filter(item => slugs.includes(item.slug))
    .sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug));
  const rest = books.filter(item => !selected.includes(item));

  return (
    <PageLayout>
      <div className={styles.library}>
        <div className={styles.navigation}><SiteHeader /></div>
        {selected.length
          ? <Library key={slugs.join(",")} books={[...selected, ...rest]} initial={0} />
          : <Library books={books} />}
      </div>
    </PageLayout>
  );
}
