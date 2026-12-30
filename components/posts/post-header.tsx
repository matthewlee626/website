import Image from "next/image";
import Link from "next/link";
import { HomeSeal } from "../home-seal";
import { PageHeading } from "../ui/page-heading";
import { PostDate } from "./post-date";

export function PostHeader({ title, writtenOn }: { title: string; writtenOn?: string }) {
  return (
    <header className="lowercase">
      <nav aria-label="Post navigation" className="mb-6 flex items-center justify-between sm:mb-8">
        <HomeSeal />
        <Link href="/thoughts" className="flex min-h-11 items-center gap-[7px] text-sm leading-normal text-link underline-offset-4 hover:underline">
          all thoughts
          <Image src="/arrow-up-right.svg" alt="" width={16} height={16} loading="eager" />
        </Link>
      </nav>
      <PageHeading variant="intro">{title}</PageHeading>
      <PostDate date={writtenOn} />
    </header>
  );
}
