import styles from "./post-header.module.css";

const formatter = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short", year: "numeric", timeZone: "UTC",
});

export function PostDate({ date, monthOnly = false }: { date?: string; monthOnly?: boolean }) {
  if (!date) return null;
  const format = monthOnly ? monthFormatter : formatter;
  return (
    <time className={monthOnly ? "shrink-0 text-sm leading-normal text-muted-foreground" : styles.date} dateTime={date}>
      {format.format(new Date(`${date}T00:00:00Z`))}
    </time>
  );
}
