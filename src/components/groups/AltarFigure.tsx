import {
  type AltarMark,
  computeMarkEllipses,
  computeMarkLabelLayout,
  filterBoxesForHalf,
  type IllustrationHalf,
} from "@/lib/altar-stage";
import { cn } from "@/lib/utils";

export interface StageIllustration {
  src: string;
  width: number;
  height: number;
  alt: string;
}

interface MemberFigureProps {
  name: string;
  illustration?: StageIllustration;
  half?: IllustrationHalf;
  mark?: AltarMark;
  showMarks: boolean;
  size?: "stage" | "medium" | "compact" | "plaque";
}

/**
 * 佛坛上的单尊立像或神位牌。
 * 裁切容器铺实底 bg-background，保证 plate-img 在半张裁切和换位动画里都不露插画纸底方框。
 */
export function AltarMemberFigure({
  name,
  illustration,
  half,
  mark,
  showMarks,
  size = "stage",
}: MemberFigureProps) {
  const heightClass =
    size === "compact"
      ? "h-28 sm:h-32 lg:h-36"
      : size === "medium"
        ? "h-32 sm:h-44 lg:h-48"
        : "h-36 sm:h-56 lg:h-80";

  if (!illustration) {
    if (size === "plaque") {
      return (
        <div className="flex h-12 min-w-[4.5rem] items-center justify-center border border-b-0 border-border bg-card px-4 sm:h-14 sm:min-w-[6rem]">
          <span className="font-serif text-body font-semibold tracking-[0.14em] text-foreground">
            {name}
          </span>
        </div>
      );
    }
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center border border-b-0 border-border bg-card px-3",
          size === "compact"
            ? "h-24 w-12 sm:h-28 sm:w-14 lg:h-32 lg:w-16"
            : size === "medium"
              ? "h-28 w-14 sm:h-40 sm:w-16 lg:h-44 lg:w-18"
              : "h-32 w-14 sm:h-44 sm:w-18 lg:h-64 lg:w-22",
        )}
      >
        <span className="font-serif text-label tracking-[0.18em] text-foreground [writing-mode:vertical-rl]">
          {name}
        </span>
      </div>
    );
  }

  const imageAspect =
    illustration.height > 0 ? illustration.width / illustration.height : 3 / 4;
  const aspectRatio = half
    ? `${illustration.width / 2} / ${illustration.height}`
    : `${illustration.width} / ${illustration.height}`;

  const visibleBoxes =
    showMarks && mark ? filterBoxesForHalf(mark.boxes, half) : [];
  const overlay =
    mark && visibleBoxes.length > 0
      ? {
          ...computeMarkEllipses(visibleBoxes, imageAspect, half),
          labelPos: computeMarkLabelLayout(visibleBoxes, half),
          label: mark.label,
        }
      : null;

  return (
    <div
      className={cn("relative max-w-full bg-background", heightClass)}
      style={{ aspectRatio }}
    >
      <div className="relative h-full w-full overflow-hidden bg-background">
        <img
          src={illustration.src}
          width={illustration.width}
          height={illustration.height}
          alt={illustration.alt}
          draggable={false}
          className={cn(
            "plate-img h-full select-none",
            half
              ? cn(
                  "w-[200%] max-w-none object-cover",
                  half === "right" && "-translate-x-1/2",
                )
              : "w-full object-contain",
          )}
        />

        {overlay && (
          <svg
            aria-hidden="true"
            viewBox={overlay.viewBox}
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {overlay.ellipses.map((ellipse) => (
              <ellipse
                key={ellipse.key}
                cx={ellipse.cx}
                cy={ellipse.cy}
                rx={ellipse.rx}
                ry={ellipse.ry}
                fill="none"
                stroke="var(--seal)"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        )}
      </div>

      {overlay && (
        <span
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-seal/40 bg-background px-1.5 py-0.5 font-sans text-caption leading-snug whitespace-nowrap text-seal"
          style={{
            left: `${overlay.labelPos.left}%`,
            top: `${overlay.labelPos.top}%`,
          }}
        >
          {overlay.label}
        </span>
      )}
    </div>
  );
}

interface GroupPlateFigureProps {
  illustration: StageIllustration;
  marks: readonly AltarMark[];
  showMarks: boolean;
  compact?: boolean;
}

/** 整组共用一张群像插画的舞台画幅，打开开关时叠加全部标注框。 */
export function GroupPlateFigure({
  illustration,
  marks,
  showMarks,
  compact = false,
}: GroupPlateFigureProps) {
  const imageAspect =
    illustration.height > 0 ? illustration.width / illustration.height : 3 / 4;

  const overlays = showMarks
    ? marks
        .filter((mark) => mark.boxes.length > 0)
        .map((mark) => ({
          tell: mark.tell,
          label: mark.label,
          ...computeMarkEllipses(mark.boxes, imageAspect),
          labelPos: computeMarkLabelLayout(mark.boxes),
        }))
    : [];

  return (
    <div
      className={cn(
        "relative mx-auto max-w-full bg-background",
        compact ? "h-56 sm:h-64 lg:h-72" : "h-72 sm:h-96 lg:h-[30rem]",
      )}
      style={{ aspectRatio: `${illustration.width} / ${illustration.height}` }}
    >
      <div className="relative h-full w-full overflow-hidden bg-background">
        <img
          src={illustration.src}
          width={illustration.width}
          height={illustration.height}
          alt={illustration.alt}
          draggable={false}
          className="plate-img h-full w-full object-contain select-none"
        />

        {overlays.length > 0 && (
          <svg
            aria-hidden="true"
            viewBox={overlays[0].viewBox}
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {overlays.flatMap((item) =>
              item.ellipses.map((ellipse) => (
                <ellipse
                  key={`${item.tell}-${ellipse.key}`}
                  cx={ellipse.cx}
                  cy={ellipse.cy}
                  rx={ellipse.rx}
                  ry={ellipse.ry}
                  fill="none"
                  stroke="var(--seal)"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              )),
            )}
          </svg>
        )}
      </div>

      {overlays.map((item) => (
        <span
          key={item.tell}
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-seal/40 bg-background px-2 py-0.5 font-sans text-caption leading-snug whitespace-nowrap text-seal"
          style={{
            left: `${item.labelPos.left}%`,
            top: `${item.labelPos.top}%`,
          }}
        >
          {item.label}
        </span>
      ))}
    </div>
  );
}
