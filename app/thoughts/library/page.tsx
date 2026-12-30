import Shelf from "@/app/library/shelf/shelf";
import { shuffledShelfBooks } from "@/app/library/shelf-books";
import { postMetadata } from "@/app/site-metadata";

export const metadata = postMetadata("library");
export const dynamic = "force-dynamic";

export default async function LibraryPage({ searchParams }: {
  searchParams: Promise<{ book?: string | string[] }>;
}) {
  const { book } = await searchParams;
  const books = shuffledShelfBooks();
  const slugs = Array.isArray(book) ? book : book ? [book] : [];
  const selected = books.filter(item => slugs.includes(item.slug))
    .sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug));
  if (!selected.length) return <Shelf books={books} />;

  const rest = books.filter(item => !selected.includes(item));
  return <Shelf key={slugs.join(",")} books={[...selected, ...rest]} initial={0} />;
}
