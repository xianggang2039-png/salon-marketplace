"use client";
import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLang } from "./LangProvider";

/** Drop-in replacement for next/link that keeps the visitor's language prefix on every internal link. */
export default function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const { lhref } = useLang();
  return <NextLink href={typeof href === "string" ? lhref(href) : href} {...rest} />;
}
