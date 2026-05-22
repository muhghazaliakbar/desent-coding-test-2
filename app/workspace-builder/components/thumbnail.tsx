"use client";

import Image from "next/image";
import clsx from "clsx";

interface ThumbnailProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Renders a product thumbnail. Supports both inline SVG strings (prototype)
 * and image URLs (production). For SVG we keep the original markup (icons).
 * For URLs we use next/image with `fill` so the image takes the full size
 * of its (position:relative) container, with optimisation handled by Next.
 */
export function Thumbnail({ src, alt, className }: ThumbnailProps) {
  const isSvg = src.trim().startsWith("<svg");

  if (isSvg) {
    return (
      <div
        className={clsx("flex items-center justify-center", className)}
        role="img"
        aria-label={alt}
        dangerouslySetInnerHTML={{ __html: src }}
      />
    );
  }

  // Photo URL — wrap in a relative container so next/image's fill works.
  return (
    <div className={clsx("relative", className)}>
      <Image
        src={src}
        alt={`Photo of ${alt}`}
        fill
        sizes="(max-width: 768px) 50vw, 200px"
        className="object-contain"
      />
    </div>
  );
}
