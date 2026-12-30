import Image from "next/image";
import type { CSSProperties } from "react";
import { visiblePosts } from "@/app/thoughts/posts";
import { PostDate } from "@/components/posts/post-date";
import { NameStamp } from "./name-stamp";
import { sealSrc } from "@/lib/seal-src";
import { pageMetadata } from "./site-metadata";
import Link from "next/link";
import { GitHubLogoIcon, LinkedInLogoIcon, TwitterLogoIcon } from "@radix-ui/react-icons";
import { TextLink } from "@/components/text-link";
import { PageHeading } from "@/components/ui/page-heading";

export const metadata = pageMetadata("/", "matthew lee", "hi! i'm matthew from san francisco.");

const profiles = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/matthewlee626", Icon: LinkedInLogoIcon },
  { name: "Twitter", href: "https://twitter.com/matthewlee626", Icon: TwitterLogoIcon },
  { name: "GitHub", href: "https://github.com/matthewlee626", Icon: GitHubLogoIcon },
];

export default function Home() {
  return (
    <main className="index-page relative flex min-h-svh flex-col items-center px-6 pb-8 lowercase sm:px-10">
      <header
        className="mb-6 flex w-full max-w-[34rem] items-center justify-between sm:mb-8"
        style={{ "--seal-mask": `url("${sealSrc}")` } as CSSProperties}
      >
        <NameStamp src={sealSrc} />
        <nav aria-label="Social profiles" className="-mr-3 flex gap-1">
          {profiles.map(({ name, href, Icon }) => (
            <Link
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex size-11 items-center justify-center text-link hover:text-white"
            >
              <Icon className="size-5" />
              <span className="sr-only">{name}</span>
            </Link>
          ))}
        </nav>
      </header>
      <div className="mb-6 w-full max-w-[34rem]">
        <PageHeading variant="intro">How&apos;s it going? I&apos;m Matthew!</PageHeading>
      </div>
      <div className="flex w-full max-w-[34rem] flex-col gap-4 text-pretty leading-[1.55] sm:text-[1.0625rem]">
        <p>
          I&apos;m an engineer in SF working on <TextLink href="https://figma.com/make">Figma Make</TextLink>,
          where I build and evaluate coding agents for product design.
        </p>
        <p>
          More broadly, I&apos;m interested in how humans and AI can work together to
          accelerate engineering R&amp;D and drive material progress for humanity.
        </p>
        <p>
          I studied CS at Stanford and UC Berkeley, where I researched how people{" "}
          <TextLink href="https://doi.org/10.1145/3563657.3596138">make sense of prompting</TextLink> and{" "}
          <TextLink href="https://doi.org/10.1145/3613904.3642217">work with LLM-based writing tools</TextLink>.
        </p>
        <p>
          During that time, I was an executive director at <TextLink href="https://hackberkeley.org/">Cal Hacks</TextLink>{" "}
          (Berkeley&apos;s hackathon) and taught CS at <TextLink href="https://www.addiscoder.com/">AddisCoder</TextLink> in Ethiopia.
        </p>
        <p>
          In my free time, I love skiing, <TextLink href="/library" target="_self">reading</TextLink>{" "}
          (design, political economy, and sci-fi), and{" "}
          <TextLink href="https://www.sfchronicle.com/food/article/beli-restaurants-bay-area-app-20772802.php">yapping about food</TextLink>.
        </p>
      </div>
      <section aria-labelledby="thoughts" className="mt-6 w-full max-w-[34rem] border-t border-white/28 pt-4 sm:mt-7.5 sm:pt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 id="thoughts" className="text-xl leading-7 font-extrabold tracking-[-0.02em] sm:text-[1.375rem]">
            thoughts
          </h2>
          <Link href="/thoughts" className="flex items-center gap-[7px] py-0.5 text-sm leading-normal text-link underline-offset-4 hover:underline">
            view all<span className="sr-only"> thoughts</span>
            <Image src="/arrow-up-right.svg" alt="" width={16} height={16} />
          </Link>
        </div>
        <ul>
          {visiblePosts.slice(0, 3).map(post => (
            <li key={post.slug} className="flex min-h-[35px] items-center justify-between gap-4">
              <Link
                href={`/thoughts/${post.slug}`}
                className="py-1 leading-[1.55] underline decoration-white/45 underline-offset-3 hover:decoration-white sm:text-[1.0625rem]"
              >
                {post.title}
              </Link>
              <PostDate date={post.writtenOn} format="monthYear" />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
