"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { FALLBACK_IMAGE } from "@/data/images";
import { cn } from "@/lib/utils";

type Props = Omit<ImageProps, "src" | "alt"> & { src?: string; alt: string };

/**
 * Image that swaps to a branded placeholder if the source is missing or
 * fails to load, and fades in once loaded.
 */
export function PropertyImage({ src, alt, className, onError, onLoad, ...props }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const failed = !src || failedSrc === src;
  const current = failed ? FALLBACK_IMAGE : src;

  return (
    <Image
      {...props}
      src={current}
      alt={alt}
      className={cn(
        "bg-ivory-dark object-cover transition-opacity duration-500",
        loadedSrc === current ? "opacity-100" : "opacity-0",
        className,
      )}
      onLoad={(event) => {
        setLoadedSrc(current);
        onLoad?.(event);
      }}
      onError={(event) => {
        if (src) setFailedSrc(src);
        onError?.(event);
      }}
    />
  );
}
