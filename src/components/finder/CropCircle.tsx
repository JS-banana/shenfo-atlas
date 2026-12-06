import { cropBackground, type MarkBox } from "@/lib/plate-marks";
import { cn } from "@/lib/utils";

export interface FeatureCropVisual {
  src: string;
  box: MarkBox;
}

export interface CropCircleProps {
  crop?: FeatureCropVisual;
  /** 没有小圆图时，在空圆里显示的词首字。 */
  fallbackChar: string;
  size?: "sm" | "md" | "lg";
  selected?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CropCircleProps["size"]>, string> = {
  sm: "size-8 text-caption",
  md: "size-11 text-label",
  lg: "size-14 text-body",
};

export default function CropCircle({
  crop,
  fallbackChar,
  size = "md",
  selected = false,
  className,
}: CropCircleProps) {
  const baseClass = cn(
    "inline-flex shrink-0 items-center justify-center rounded-full bg-card transition-colors duration-150",
    SIZE_CLASSES[size],
    selected ? "border-2 border-seal" : "border border-border",
    className,
  );

  if (crop) {
    const { backgroundSize, backgroundPosition } = cropBackground(crop.box);
    return (
      <span
        aria-hidden="true"
        className={cn(baseClass, "bg-no-repeat [background-blend-mode:darken]")}
        style={{
          backgroundImage: `url("${crop.src}")`,
          backgroundSize,
          backgroundPosition,
        }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        baseClass,
        "font-serif leading-none select-none",
        selected ? "text-seal" : "text-muted-foreground",
      )}
    >
      {fallbackChar}
    </span>
  );
}
