import Image from "next/image";
import Link from "next/link";
import { PageLayout } from "@/components/page-layout";
import { PostDate } from "@/components/posts/post-date";
import { PageHeading } from "@/components/ui/page-heading";
import { sealSrc } from "../seal-src";
import { pageMetadata } from "../site-metadata";
import { visiblePosts } from "./posts";

export const metadata = pageMetadata(
  "/thoughts",
  "Thoughts · Matthew Lee",
  "Notes on design, research, engineering and travel by Matthew Lee.",
);

const years = Map.groupBy(visiblePosts, post => post.writtenOn?.slice(0, 4) ?? "Undated");

export default function ThoughtsPage() {
  return (
    <PageLayout>
      <div className="index-page flex min-h-svh flex-col items-center px-6 pb-16 lowercase sm:px-10 sm:pb-24">
        <div className="w-full max-w-[34rem]">
          <header className="flex flex-col items-start gap-6 sm:gap-8">
            <Link href="/" className="w-14 hover:opacity-80 sm:w-[68px]">
              <Image src={sealSrc} alt="home" width={68} height={68} loading="eager" decoding="sync" />
            </Link>
            <PageHeading variant="archive">Thoughts</PageHeading>
          </header>
          {Array.from(years, ([year, posts]) => (
            <section key={year} className="mt-8 sm:mt-10">
              <h2 className="mb-2 flex items-center gap-4 text-xl font-extrabold tracking-tight after:h-px after:flex-1 after:bg-white/28">
                {year}
              </h2>
              <ul className="py-0.5">
                {posts.map(post => (
                  <li key={post.slug}>
                    <Link
                      href={`/thoughts/${post.slug}`}
                      aria-labelledby={post.slug}
                      className="group flex min-h-11 items-baseline justify-between gap-4 py-2.5 text-[1.0625rem] leading-normal sm:text-lg"
                    >
                      <span id={post.slug} className="min-w-0 wrap-anywhere underline decoration-white/45 underline-offset-3 group-hover:decoration-white">
                        {post.title}
                      </span>
                      <PostDate date={post.writtenOn} format="monthDay" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}
