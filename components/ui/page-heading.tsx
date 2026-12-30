import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

const variants = {
  default: "",
  intro: "text-balance text-[clamp(2rem,7vw,2.5rem)] font-extrabold leading-[1.08] tracking-[-0.03em]",
  title: "text-[1.75rem] font-extrabold leading-[1.4] tracking-tight",
  archive: "text-2xl font-extrabold tracking-tight",
};

type Props = Omit<ComponentPropsWithoutRef<"h1">, "style" | "className"> & {
  variant?: keyof typeof variants;
};

export function PageHeading({ variant = "default", ...props }: Props) {
  return <h1 {...props} className={cn("ds-heading", variants[variant])} />;
}
