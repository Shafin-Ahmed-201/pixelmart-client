"use client";

// SafeImage — a thin next/image wrapper that never shows a broken-image icon.
//
// If the URL is missing or fails to load (404, expired link, wrong host, ...),
// the `fallback` placeholder is rendered instead — the same letter/icon box
// the pages already used for empty URLs, so nothing about the design changes.
//
// It is a Client Component because `onError` is an event handler, but Server
// Components can render it too: every prop is plain serializable data.
import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type Props = Omit<ImageProps, "src"> & {
  src?: string;
  /** Rendered when `src` is empty or the image fails to load. */
  fallback?: React.ReactNode;
};

export default function SafeImage({ src, alt, fallback = null, ...rest }: Props) {
  // Remember WHICH url broke, so a new url (e.g. a re-uploaded avatar)
  // gets a fresh chance to load.
  const [broken, setBroken] = useState<string | null>(null);

  // No URL, or this URL already failed → placeholder, never a broken icon.
  if (!src || broken === src) return <>{fallback}</>;

  return <Image {...rest} alt={alt} src={src} onError={() => setBroken(src)} />;
}
