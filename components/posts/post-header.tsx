import { PageHeading } from "../ui/page-heading";
import { PostDate } from "./post-date";
import styles from "./post-header.module.css";

export function PostHeader({ title, writtenOn }: { title: string; writtenOn?: string }) {
  return <header className={styles.header}>
    <PageHeading variant="title">{title}</PageHeading>
    <PostDate date={writtenOn} />
  </header>;
}
