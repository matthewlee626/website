import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

const display = "text-[clamp(2rem,7vw,2.5rem)] font-extrabold leading-[1.08] tracking-[-0.03em]";

const variants = {
  default: "",
  intro: `text-balance ${display}`,
  title: "text-[1.75rem] font-extrabold leading-[1.4] tracking-tight",
  archive: display,
};

type Props = Omit<ComponentPropsWithoutRef<"h1">, "style" | "className"> & {
  variant?: keyof typeof variants;
};

export function PageHeading({ variant = "default", ...props }: Props) {
  return <h1 {...props} className={cn("ds-heading", variants[variant])} />;
}
