import Image from "next/image";
import Link from "next/link";
import { GitHubLogoIcon, LinkedInLogoIcon, TwitterLogoIcon } from "@radix-ui/react-icons";
import { visiblePosts } from "@/app/thoughts/posts";
import { TextLink } from "@/components/text-link";
import { PageHeading } from "@/components/ui/page-heading";

const profiles = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/matthewlee626", Icon: LinkedInLogoIcon },
  { name: "Twitter", href: "https://twitter.com/matthewlee626", Icon: TwitterLogoIcon },
  { name: "GitHub", href: "https://github.com/matthewlee626", Icon: GitHubLogoIcon },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-svh max-w-[39rem] flex-col justify-center px-6 py-8 lowercase sm:px-10 sm:py-14">
      <header className="mb-9 flex items-center justify-between sm:mb-12">
        <Image
          src="/white-name-stamp.svg"
          alt="stamp of my name"
          width={68}
          height={68}
          className="-ml-0.5 w-14 sm:w-[68px]"
          priority
        />
        <nav aria-label="Explore" className="flex items-center gap-6 font-semibold">
          <Link className="py-3 underline-offset-4 hover:underline" href="/thoughts">thoughts</Link>
          {visiblePosts.some(post => post.slug === "library") && (
            <Link className="py-3 underline-offset-4 hover:underline" href="/thoughts/library">library</Link>
          )}
        </nav>
      </header>
      <PageHeading className="mb-6 text-balance text-[clamp(2rem,7vw,2.5rem)] font-extrabold leading-[1.08] tracking-[-0.03em]">
        How&apos;s it going? I&apos;m Matthew!
      </PageHeading>
      <div className="flex flex-col gap-4 text-pretty leading-[1.55] sm:text-[1.0625rem] [&_a]:underline-offset-3 [&_a]:decoration-white/45 [&_a:hover]:decoration-white">
        <p>
          I&apos;m an engineer in SF working on <TextLink href="https://figma.com/make">Figma Make</TextLink>,
          where I build and evaluate coding agents for product design.
        </p>
        <p>
          More broadly, I&apos;m interested in how we can use AI to accelerate engineering R&amp;D
          and drive material progress for all.
        </p>
        <p>
          I studied CS at Stanford and UC Berkeley, where I researched how people{" "}
          <TextLink href="https://doi.org/10.1145/3563657.3596138">make sense of prompting</TextLink> and{" "}
          <TextLink href="https://doi.org/10.1145/3613904.3642217">work with LLM-based writing tools</TextLink>.
        </p>
        <p>
          Previously, I was an executive director at <TextLink href="https://hackberkeley.org/">Cal Hacks</TextLink>{" "}
          (Berkeley&apos;s hackathon) and taught CS at <TextLink href="https://www.addiscoder.com/">AddisCoder</TextLink> in Ethiopia.
        </p>
        <p>
          In my free time, I love skiing, <TextLink href="/thoughts/library" target="_self">reading</TextLink>{" "}
          (<abbr className="uppercase no-underline" title="International relations">IR</abbr>, sci-fi, and manga), and{" "}
          <TextLink href="https://www.sfchronicle.com/food/article/beli-restaurants-bay-area-app-20772802.php">writing about food</TextLink>.
        </p>
      </div>
      <nav aria-label="Social profiles" className="mt-7 flex gap-1 border-t border-white/25 pt-3">
        {profiles.map(({ name, href, Icon }) => (
          <Link
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex size-11 items-center justify-center text-link first:-ml-3 hover:text-white"
          >
            <Icon className="size-5" />
            <span className="sr-only">{name}</span>
          </Link>
        ))}
      </nav>
    </main>
  );
}
