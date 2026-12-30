import styles from "./post-header.module.css";

const formats = {
  full: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
  monthYear: new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }),
  monthDay: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
};

type Props = { date?: string; format?: keyof typeof formats };

export function PostDate({ date, format = "full" }: Props) {
  if (!date) return null;
  return (
    <time className={format === "full" ? styles.date : "shrink-0 text-sm leading-normal text-muted-foreground"} dateTime={date}>
      {formats[format].format(new Date(`${date}T00:00:00Z`))}
    </time>
  );
}
