import Shelf from "@/app/library/prototype/shelf";
import { shuffledShelfBooks } from "@/app/library/shelf-books";
import { postMetadata } from "@/app/site-metadata";

export const metadata = postMetadata("library");
export const dynamic = "force-dynamic";

export default function LibraryPage() {
  return <Shelf books={shuffledShelfBooks()} />;
}
