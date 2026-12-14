import { X } from "lucide-react";
import { type RefObject, useEffect, useState } from "react";
import PhotoViewer, { type PhotoSlide } from "@/components/deity/PhotoViewer";
import VisualSwitch, { type ViewMode } from "@/components/deity/VisualSwitch";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import type { FeatureGroup } from "@/lib/feature-terms";
import { cn } from "@/lib/utils";

export interface FinderDeityItem {
  id: string;
  name: string;
  category: string;
  traditionLabel: string;
  summary: string;
  tells: readonly [string, string, string];
  pins: { tell: number; left: number; top: number }[];
  photos: readonly PhotoSlide[];
  features: Record<FeatureGroup, readonly string[]>;
  image: {
    src: string;
    width: number;
    height: number;
    alt: string;
  };
}

interface QuickCheckSheetProps {
  deity: FinderDeityItem | null;
  onClose: () => void;
  finalFocusRef: RefObject<HTMLElement | null>;
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 64rem)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

// 随条目卸载，下一次核对从白描开始；仅切到实拍时请求照片。
function QuickVisual({ deity }: { deity: FinderDeityItem }) {
  const [mode, setMode] = useState<ViewMode>("illustration");
  const [index, setIndex] = useState(0);
  const { image, photos, pins } = deity;
  return (
    <>
      <div className="mb-2 flex min-h-10 items-center">
        {photos.length > 0 && (
          <VisualSwitch count={photos.length} mode={mode} onChange={setMode} />
        )}
      </div>
      {mode === "photo" ? (
        <PhotoViewer
          name={deity.name}
          photos={photos}
          index={index}
          onChange={setIndex}
          compact
        />
      ) : (
        <div
          className="relative mx-auto h-[min(32svh,18rem)] max-w-full bg-card"
          style={{ aspectRatio: `${image.width}/${image.height}` }}
        >
          <img
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            className="plate-img h-full w-full object-contain select-none"
          />
          {pins.map(({ tell, left, top }) => (
            <span
              key={tell}
              aria-hidden="true"
              className="pointer-events-none absolute flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-seal bg-card text-caption font-medium text-seal"
              style={{ left: `${left}%`, top: `${top}%` }}
            >
              {tell}
            </span>
          ))}
        </div>
      )}
    </>
  );
}

export default function QuickCheckSheet({
  deity,
  onClose,
  finalFocusRef,
}: QuickCheckSheetProps) {
  const isDesktop = useIsDesktop();

  return (
    <Sheet
      open={deity !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        side={isDesktop ? "right" : "bottom"}
        showCloseButton={false}
        finalFocus={finalFocusRef}
        className={cn(
          // 借助 data-slot 提高权重，在不改 shadcn 原文件的前提下稳定覆盖默认的 bg-popover / shadow-lg / text-sm / max-w-sm。
          "data-[slot=sheet-content]:gap-0 data-[slot=sheet-content]:border-border data-[slot=sheet-content]:bg-card data-[slot=sheet-content]:p-0 data-[slot=sheet-content]:text-body data-[slot=sheet-content]:text-foreground data-[slot=sheet-content]:shadow-float",
          "data-[slot=sheet-content]:data-[side=right]:h-full data-[slot=sheet-content]:data-[side=right]:w-full data-[slot=sheet-content]:data-[side=right]:sm:max-w-[28rem]",
          "data-[slot=sheet-content]:data-[side=bottom]:max-h-[88svh] data-[slot=sheet-content]:data-[side=bottom]:rounded-t-sm",
        )}
      >
        {deity && (
          <div className="flex max-h-[88svh] flex-col bg-card lg:h-full lg:max-h-none">
            <div className="relative flex-1 overflow-y-auto px-5 pt-5 pb-5">
              <SheetClose
                aria-label="关闭快速核对"
                className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="size-5" strokeWidth={1.35} />
              </SheetClose>

              <QuickVisual key={deity.id} deity={deity} />

              <div className="mt-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <SheetTitle className="font-serif tracking-[0.06em] data-[slot=sheet-title]:text-title data-[slot=sheet-title]:font-bold data-[slot=sheet-title]:text-foreground">
                    {deity.name}
                  </SheetTitle>
                  <span className="inline-block rounded-sm border border-seal px-2 py-0.5 font-sans text-caption leading-tight tracking-wider text-seal">
                    {deity.traditionLabel}
                  </span>
                </div>
                <SheetDescription className="mt-1.5 font-serif data-[slot=sheet-description]:text-body data-[slot=sheet-description]:text-foreground">
                  {deity.summary}
                </SheetDescription>
              </div>

              <div className="mt-4 border-t border-border pt-3.5">
                <h3 className="font-sans text-caption font-normal tracking-[0.18em] text-muted-foreground">
                  怎么认
                </h3>
                <ol className="mt-2.5 space-y-2.5">
                  {deity.tells.map((tellText, index) => {
                    const tellNumber = index + 1;
                    return (
                      <li key={tellNumber} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="shrink-0 font-serif text-label tabular-nums text-muted-foreground"
                        >
                          {tellNumber}
                        </span>
                        <span className="font-serif text-body leading-snug font-semibold text-foreground">
                          {tellText}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-border bg-card px-5 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 flex-1 rounded-sm border border-border bg-background px-4 font-sans text-label text-foreground transition-colors duration-150 hover:border-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                不是这尊
              </button>
              <a
                href={`/deities/${deity.id}/`}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-sm bg-foreground px-4 font-sans text-label text-background no-underline transition-colors duration-150 hover:bg-foreground/85 focus-visible:outline-2 focus-visible:outline-ring"
              >
                看完整图版
              </a>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
