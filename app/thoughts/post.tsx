import type { ReactNode } from "react";
import { PageLayout } from "@/components/page-layout";
import { PostHeader } from "@/components/posts/post-header";
import { posts } from "./posts";

export function Post({ slug, children }: { slug: string; children: ReactNode }) {
  const post = posts.find(post => post.slug === slug);
  if (!post) throw new Error(`Missing post metadata for ${slug}`);

  return (
    <PageLayout>
      <article className="mx-auto max-w-2xl px-6 py-12 lowercase sm:px-8 md:py-16">
        <PostHeader title={post.title} writtenOn={post.writtenOn} />
        <div className="space-y-5 text-pretty leading-relaxed sm:text-[1.0625rem]">
          {children}
        </div>
      </article>
    </PageLayout>
  );
}
