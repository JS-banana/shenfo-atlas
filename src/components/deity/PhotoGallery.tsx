import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface GalleryPhoto {
  kindLabel: string;
  thumbSrc: string;
  thumbSrcSet?: string;
  fullSrc: string;
  fullSrcSet?: string;
  width: number;
  height: number;
  alt: string;
  locationOrObject: string;
  targetInFrame: string;
  notes?: string;
  credit: string;
  source: string;
  pageUrl: string;
  license: string;
}

interface Props {
  photos: readonly GalleryPhoto[];
}

export default function PhotoGallery({ photos }: Props) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex !== null ? photos[activeIndex] : null;
  const total = photos.length;

  const step = (delta: number) => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return (current + delta + total) % total;
    });
  };

  if (total === 0) return null;

  return (
    <div>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {photos.map((photo, index) => (
          <button
            key={`${photo.kindLabel}-${photo.fullSrc}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="group w-56 shrink-0 text-left focus-visible:outline-2 focus-visible:outline-ring sm:w-64"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border border-border/70 bg-muted transition-colors duration-150 group-hover:border-foreground/45">
              <img
                src={photo.thumbSrc}
                srcSet={photo.thumbSrcSet}
                sizes="16rem"
                width={photo.width}
                height={photo.height}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-1.5 truncate font-sans text-caption text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
              {photo.locationOrObject}
            </p>
          </button>
        ))}
      </div>

      <Dialog
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent className="max-h-[90svh] overflow-y-auto rounded-md border border-border bg-popover p-4 text-popover-foreground shadow-float ring-0 sm:max-w-3xl sm:p-5">
          {active && (
            <>
              <DialogHeader className="pr-8">
                <DialogTitle className="font-serif text-lead font-semibold text-foreground">
                  {active.kindLabel} · {active.locationOrObject}
                </DialogTitle>
                <DialogDescription className="font-sans text-label text-foreground">
                  {active.targetInFrame}
                </DialogDescription>
              </DialogHeader>

              <div className="relative flex items-center justify-center overflow-hidden rounded-sm bg-muted">
                <img
                  src={active.fullSrc}
                  srcSet={active.fullSrcSet}
                  sizes="(min-width: 48rem) 44rem, 90vw"
                  width={active.width}
                  height={active.height}
                  alt={active.alt}
                  className="max-h-[60svh] w-full object-contain"
                />
              </div>

              <div className="space-y-1.5 font-sans text-caption text-muted-foreground">
                {active.notes && (
                  <p className="text-label text-foreground">{active.notes}</p>
                )}
                <p>
                  {active.credit} ·{" "}
                  <a
                    href={active.pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground underline decoration-seal/45 underline-offset-4 hover:text-seal"
                  >
                    {active.source}
                  </a>{" "}
                  ·{" "}
                  {active.license === "unknown" ? "许可未注明" : active.license}
                </p>
              </div>

              {total > 1 && activeIndex !== null && (
                <div className="flex items-center justify-between border-t border-border pt-3 font-sans text-caption text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="inline-flex items-center gap-1 rounded-sm px-2 py-1 text-foreground transition-colors duration-150 hover:text-seal"
                  >
                    <ChevronLeft className="size-4" strokeWidth={1.35} />
                    上一张
                  </button>
                  <span>
                    {activeIndex + 1} / {total}
                  </span>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="inline-flex items-center gap-1 rounded-sm px-2 py-1 text-foreground transition-colors duration-150 hover:text-seal"
                  >
                    下一张
                    <ChevronRight className="size-4" strokeWidth={1.35} />
                  </button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
