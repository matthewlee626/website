import type { ReactNode } from "react";
import { PageLayout } from "@/components/page-layout";
import { PostHeader } from "@/components/posts/post-header";
import { getPost } from "./posts";

export function Post({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <PageLayout>
      <div className="index-page min-h-svh px-6 pb-16 sm:px-10 sm:pb-24">
        <article className="mx-auto max-w-[34rem] lowercase">
          <PostHeader {...getPost(slug)} />
          <div className="mt-6 space-y-4 text-pretty leading-[1.55] sm:text-[1.0625rem]">
            {children}
          </div>
        </article>
      </div>
    </PageLayout>
  );
}
