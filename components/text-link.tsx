"use client";

import { forwardRef, type ComponentPropsWithoutRef } from "react";
import Link from "next/link";

type TextLinkProps = Omit<ComponentPropsWithoutRef<typeof Link>, "style" | "className"> & { text?: string };

/** Defaults to the site's existing new-tab behavior; pass target="_self" to override. */
export const TextLink = forwardRef<HTMLAnchorElement, TextLinkProps>(
  ({ text, children, target = "_blank", rel, ...props }, ref) => (
    <Link
      ref={ref}
      className="ds-text-link underline-offset-3 decoration-white/45 hover:decoration-white"
      target={target}
      rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
      {...props}
    >
      {children ?? text}
    </Link>
  ),
);
TextLink.displayName = "TextLink";
