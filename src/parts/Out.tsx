import type { ComponentProps } from "react";

/** A link to somewhere else. It opens in a new tab, so this page is still there when you come back. */
export function Out(props: ComponentProps<"a"> & { href: string }) {
  return <a target="_blank" rel="noopener" {...props} />;
}
