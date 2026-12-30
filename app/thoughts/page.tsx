import { PageHeading } from "@/components/ui/page-heading";
import { PostDate } from "@/components/posts/post-date";
import { pageMetadata } from "../site-metadata";
import Link from "next/link";
import { PageLayout } from "@/components/page-layout";
import { visiblePosts } from "@/app/thoughts/posts";

export const metadata = pageMetadata(
  "/thoughts",
  "Thoughts · Matthew Lee",
  "My travel notes from Beijing and Japan, with interactive maps of the places I visited.",
);

export default function ThoughtsPage() {
  return (
    <PageLayout>
      <div className="mx-auto min-h-[calc(100dvh-64px)] max-w-3xl px-8 py-12 font-sans lowercase md:py-16">
        <PageHeading variant="archive">thoughts</PageHeading>
        <ul className="mt-6 list-disc space-y-5 pl-5">
          {visiblePosts.map((post) => (
            <li key={post.slug} className="pl-1 text-lg">
              <Link href={`/thoughts/${post.slug}`} className="underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
                {post.title.toLowerCase()}
              </Link>
              <div className="mt-1"><PostDate date={post.writtenOn} /></div>
            </li>
          ))}
        </ul>
      </div>
    </PageLayout>
  );
}
