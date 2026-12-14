import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

export interface PhotoSlide {
  fullSrc: string;
  fullSrcSet?: string;
  kindLabel: string;
  locationOrObject: string;
  targetInFrame: string;
  credit: string;
  pageUrl: string;
}

interface Props {
  name: string;
  photos: readonly PhotoSlide[];
  index: number;
  onChange: (index: number) => void;
  compact?: boolean;
}

export default function PhotoViewer({
  name,
  photos,
  index,
  onChange,
  compact,
}: Props) {
  const photo = photos[index];
  const start = useRef<{ x: number; y: number } | null>(null);
  const total = photos.length;
  const step = (delta: number) => onChange((index + delta + total) % total);
  const control =
    "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-muted hover:text-seal";

  return (
    <figure className="w-full max-w-xl">
      {/* 一次只渲染当前图片；滑动只在图片表面生效，不接管滚动和双指缩放。 */}
      <img
        key={photo.fullSrc}
        src={photo.fullSrc}
        srcSet={photo.fullSrcSet}
        sizes={compact ? undefined : "(min-width: 64rem) 46vw, 92vw"}
        alt={`${name}，${photo.locationOrObject}。${photo.targetInFrame}`}
        className={cn(
          "w-full touch-pan-y touch-pinch-zoom rounded-sm bg-muted object-contain",
          compact
            ? "h-[min(32svh,18rem)]"
            : "h-[min(35svh,19rem)] sm:h-[min(44svh,26rem)] lg:h-[min(65svh,42rem)]",
        )}
        onTouchStart={({ touches }) => {
          start.current =
            touches.length === 1
              ? { x: touches[0].clientX, y: touches[0].clientY }
              : null;
        }}
        onTouchCancel={() => {
          start.current = null;
        }}
        onTouchEnd={({ changedTouches }) => {
          const origin = start.current;
          start.current = null;
          if (!origin || total < 2) return;
          const dx = changedTouches[0].clientX - origin.x;
          const dy = changedTouches[0].clientY - origin.y;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy))
            step(dx < 0 ? 1 : -1);
        }}
      />
      <figcaption className="mt-1 flex items-start justify-between gap-1 text-center font-sans">
        {total > 1 && (
          <button
            type="button"
            aria-label="上一张实拍"
            onClick={() => step(-1)}
            className={control}
          >
            <ChevronLeft size={20} strokeWidth={1.35} />
          </button>
        )}
        <div
          className="min-w-0 flex-1 pt-1"
          aria-live="polite"
          aria-atomic="true"
        >
          <p className="font-sans text-caption text-pretty text-muted-foreground">
            {total > 1 && (
              <span className="mr-2 tabular-nums text-foreground">
                {index + 1} / {total}
              </span>
            )}
            {photo.kindLabel === "文物图" && "文物图 · "}
            {photo.locationOrObject}
          </p>
          <p className="text-label font-medium text-pretty">
            {photo.targetInFrame}
          </p>
          {compact && (
            <a
              href={photo.pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 block text-caption text-muted-foreground underline decoration-border underline-offset-4 hover:text-seal"
            >
              图片出处 · {photo.credit}
            </a>
          )}
        </div>
        {total > 1 && (
          <button
            type="button"
            aria-label="下一张实拍"
            onClick={() => step(1)}
            className={control}
          >
            <ChevronRight size={20} strokeWidth={1.35} />
          </button>
        )}
      </figcaption>
    </figure>
  );
}
