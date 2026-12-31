import Image from "next/image";
import Link from "next/link";
import { HomeSeal } from "./home-seal";

export function SiteHeader({ post = false }: { post?: boolean }) {
  return (
    <nav aria-label={post ? "Post navigation" : "Site navigation"} className="flex items-center justify-between lowercase">
      <HomeSeal />
      <Link
        href={post ? "/thoughts" : "/"}
        aria-label={post ? undefined : "back to home"}
        className="flex min-h-11 items-center gap-[7px] text-sm leading-normal text-link underline-offset-4 hover:underline"
      >
        {post ? "thoughts" : "home"}
        <Image src="/arrow-up-right.svg" alt="" width={16} height={16} loading="eager" />
      </Link>
    </nav>
  );
}
