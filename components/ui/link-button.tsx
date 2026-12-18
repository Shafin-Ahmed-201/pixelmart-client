// LinkButton — a Next Link styled exactly like the shadcn Button
// (this repo's Button is base-ui based and has no asChild prop).
import Link from "next/link";
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

type Props = React.ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>;

export default function LinkButton({ className, variant, size, ...props }: Props) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
