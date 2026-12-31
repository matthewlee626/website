import { SiteHeader } from "../site-header";
import { PageHeading } from "../ui/page-heading";
import { PostDate } from "./post-date";

export function PostHeader({ title, writtenOn }: { title: string; writtenOn?: string }) {
  return (
    <header className="lowercase">
      <div className="mb-6 sm:mb-8"><SiteHeader post /></div>
      <PageHeading variant="intro">{title}</PageHeading>
      <PostDate date={writtenOn} />
    </header>
  );
}
