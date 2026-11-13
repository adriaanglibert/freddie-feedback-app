import NextLink from "next/link";
import type { ComponentProps } from "react";

export type LinkProps = ComponentProps<typeof NextLink>;

export function Link(props: LinkProps) {
  return <NextLink {...props} />;
}