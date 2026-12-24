"use client";

// Framer Motion only runs in the browser, so Server Components render their
// animations through these tiny wrappers. Everything — children, classNames,
// and all animation props — is passed straight through, so the markup and the
// motion are identical to importing `motion` directly.
import { motion, type HTMLMotionProps } from "framer-motion";

export function MotionDiv(props: HTMLMotionProps<"div">) {
  return <motion.div {...props} />;
}

export function MotionArticle(props: HTMLMotionProps<"article">) {
  return <motion.article {...props} />;
}

export function MotionAside(props: HTMLMotionProps<"aside">) {
  return <motion.aside {...props} />;
}
