"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PropertyImage } from "@/components/ui";
import { FALLBACK_IMAGE } from "@/data/images";
import { cn } from "@/lib/utils";

/** Main image, thumbnails and a full-screen lightbox with keyboard controls. */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const list = images.length ? images : [FALLBACK_IMAGE];
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const count = list.length;
  const current = Math.min(index, count - 1);

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  useEffect(() => {
    if (!lightbox) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, go]);

  return (
    <div>
      <div className="group relative aspect-[16/10] overflow-hidden bg-ivory-dark sm:aspect-[16/9]">
        <PropertyImage
          key={list[current]}
          src={list[current]}
          alt={`${title}, photo ${current + 1} of ${count}`}
          fill
          priority
          sizes="(min-width: 1280px) 1200px, 100vw"
        />
        <button
          type="button"
          onClick={() => setLightbox(true)}
          className="absolute inset-0 cursor-zoom-in"
          aria-label="Open full-screen gallery"
        />
        {count > 1 && (
          <>
            <GalleryArrow side="left" onClick={() => go(-1)} />
            <GalleryArrow side="right" onClick={() => go(1)} />
          </>
        )}
        <div className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-2 rounded-xs bg-forest-900/75 px-3 py-1.5 text-xs text-white backdrop-blur-sm">
          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
          {current + 1} / {count}
        </div>
      </div>

      {count > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {list.map((src, i) => (
            <li key={`${src}-${i}`}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === current}
                className={cn(
                  "relative block aspect-[4/3] w-full overflow-hidden transition-opacity",
                  i === current ? "ring-2 ring-champagne ring-offset-2" : "opacity-70 hover:opacity-100",
                )}
              >
                <PropertyImage src={src} alt="" fill sizes="160px" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {lightbox &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex animate-fade-in flex-col bg-forest-900/97"
            role="dialog"
            aria-modal="true"
            aria-label={`${title} photo gallery`}
          >
            <div className="flex items-center justify-between px-5 py-4 text-white">
              <p className="text-sm text-white/70">
                {current + 1} / {count}
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => setLightbox(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
                aria-label="Close gallery"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <div className="relative flex-1">
              <PropertyImage
                key={`lb-${list[current]}`}
                src={list[current]}
                alt={`${title}, photo ${current + 1} of ${count}`}
                fill
                sizes="100vw"
                className="object-contain! bg-transparent!"
              />
              {count > 1 && (
                <>
                  <GalleryArrow side="left" onClick={() => go(-1)} large />
                  <GalleryArrow side="right" onClick={() => go(1)} large />
                </>
              )}
            </div>
            <ul className="flex justify-center gap-2 overflow-x-auto px-5 py-4">
              {list.map((src, i) => (
                <li key={`lbt-${src}-${i}`}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show photo ${i + 1}`}
                    className={cn(
                      "relative block h-14 w-20 overflow-hidden",
                      i === current ? "ring-2 ring-champagne" : "opacity-50 hover:opacity-100",
                    )}
                  >
                    <PropertyImage src={src} alt="" fill sizes="80px" />
                  </button>
                </li>
              ))}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}

function GalleryArrow({ side, onClick, large }: { side: "left" | "right"; onClick: () => void; large?: boolean }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
      className={cn(
        "absolute top-1/2 z-10 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-forest shadow-soft transition hover:bg-white",
        large ? "h-12 w-12" : "h-10 w-10",
        side === "left" ? "left-4" : "right-4",
      )}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
