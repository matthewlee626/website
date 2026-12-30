"use client";

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { PageHeading } from "./ui/page-heading";
import styles from "./page-layout.module.css";

type Props = Omit<ComponentPropsWithoutRef<"main">, "style" | "className"> & {
  title?: string;
  children: ReactNode;
};

/** Shared subpage frame; each experience retains its own content layout. */
export const PageLayout = forwardRef<HTMLElement, Props>(function PageLayout(
  { title, children, ...props }, ref,
) {
  return <main ref={ref} {...props} className={styles.page}>
    {title && <header><PageHeading>{title}</PageHeading></header>}
    {children}
  </main>;
});
