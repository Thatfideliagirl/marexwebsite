import NextLink from "next/link";
import type { ComponentProps } from "react";

// In the static preview there is no server to answer route prefetches, so they are switched off there.
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink {...(process.env.NEXT_PUBLIC_DEMO === "1" ? { prefetch: false } : {})} {...props} />;
}
