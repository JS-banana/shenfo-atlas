import { Info } from "lucide-react";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  computeLabelPosition,
  computePinAnchor,
  computeZoomTransform,
  type MarkBox,
  projectPoint,
  type ZoomTransform,
} from "@/lib/plate-marks";
import { cn } from "@/lib/utils";

export interface SceneMark {
  tell: 1 | 2 | 3;
  label: string;
  boxes: readonly MarkBox[];
}

export interface SceneIllustration {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  alt: string;
  verifiedFeatures: readonly string[];
}

export interface ScenePhoto {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  alt: string;
  locationOrObject: string;
  targetInFrame: string;
  credit: string;
  source: string;
  pageUrl: string;
  license: string;
}

export interface DownLink {
  label: string;
  href: string;
}

export interface DeitySceneProps {
  id: string;
  name: string;
  aliases: readonly string[];
  traditionLabel: string;
  summary: string;
  tells: readonly [string, string, string];
  marks: readonly SceneMark[];
  illustration?: SceneIllustration;
  photo?: ScenePhoto;
  downLinks: readonly DownLink[];
}

type ViewMode = "illustration" | "photo";

const IDENTITY_ZOOM: ZoomTransform = {
  scale: 1,
  tx: 0,
  ty: 0,
  zoomed: false,
};

// 四边各 6% 宽度由透明渐变为不透明，让推近裁切边缘溶入纸底而不露硬矩形边。
const STAGE_FEATHER_MASK: CSSProperties = {
  maskImage:
    "linear-gradient(to right, transparent, black 6%, black 94%, transparent), linear-gradient(to bottom, transparent, black 6%, black 94%, transparent)",
  maskComposite: "intersect",
  WebkitMaskImage:
    "linear-gradient(to right, transparent, black 6%, black 94%, transparent), linear-gradient(to bottom, transparent, black 6%, black 94%, transparent)",
  WebkitMaskComposite: "source-in",
};

function parseTellFromHash(
  hash: string,
  validTells: ReadonlySet<number>,
): 1 | 2 | 3 | null {
  const match = /^#tell-([1-3])$/.exec(hash);
  if (!match) return null;
  const tell = Number(match[1]) as 1 | 2 | 3;
  return validTells.has(tell) ? tell : null;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function DeityScene({
  id,
  name,
  aliases,
  traditionLabel,
  summary,
  tells,
  marks,
  illustration,
  photo,
  downLinks,
}: DeitySceneProps) {
  const [mode, setMode] = useState<ViewMode>(
    illustration ? "illustration" : "photo",
  );
  const [activeTell, setActiveTell] = useState<1 | 2 | 3 | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");

  const marksByTell = useMemo(() => {
    const map = new Map<1 | 2 | 3, SceneMark>();
    for (const mark of marks) {
      map.set(mark.tell, mark);
    }
    return map;
  }, [marks]);

  const validTellSet = useMemo(
    () => new Set<number>(marks.map((m) => m.tell)),
    [marks],
  );

  // 初始化与 hash 变化时同步选中口诀，支持 #tell-1 / #tell-2 / #tell-3 直达。
  useEffect(() => {
    const syncFromHash = () => {
      const tell = parseTellFromHash(window.location.hash, validTellSet);
      if (tell !== null) {
        setMode("illustration");
        setActiveTell(tell);
      } else if (/^#tell-[1-3]$/.test(window.location.hash)) {
        setActiveTell(null);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [validTellSet]);

  const selectTell = useCallback(
    (next: 1 | 2 | 3 | null, options?: { scrollIntoView?: boolean }) => {
      setActiveTell(next);
      if (next !== null && illustration) {
        setMode("illustration");
      }

      if (typeof window !== "undefined") {
        if (next !== null) {
          window.history.replaceState(null, "", `#tell-${next}`);
        } else if (/^#tell-[1-3]$/.test(window.location.hash)) {
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}`,
          );
        }
      }

      if (next !== null && options?.scrollIntoView && stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        const outOfView = rect.top < 0 || rect.bottom > window.innerHeight;
        if (outOfView) {
          stageRef.current.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "nearest",
          });
        }
      }
    },
    [illustration],
  );

  useEffect(() => {
    if (activeTell === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        selectTell(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTell, selectTell]);

  const imageAspect =
    illustration && illustration.height > 0
      ? illustration.width / illustration.height
      : 3 / 4;
  const svgWidth = Math.round(1000 * imageAspect);

  const activeMark =
    mode === "illustration" && activeTell !== null
      ? (marksByTell.get(activeTell) ?? null)
      : null;

  const zoom = useMemo(() => {
    if (!activeMark) return IDENTITY_ZOOM;
    return computeZoomTransform(activeMark.boxes, imageAspect, imageAspect);
  }, [activeMark, imageAspect]);

  const labelPos = useMemo(() => {
    if (!activeMark) return null;
    return computeLabelPosition(activeMark.boxes, zoom);
  }, [activeMark, zoom]);

  const activeEllipses = useMemo(() => {
    if (!activeMark) return [];
    const pad = 8;
    return activeMark.boxes.map((box) => {
      const [ymin, xmin, ymax, xmax] = box;
      const cx = ((xmin + xmax) / 2) * imageAspect;
      const cy = (ymin + ymax) / 2;
      const rawRx = ((xmax - xmin) / 2) * imageAspect * 1.12 + 12;
      const rawRy = ((ymax - ymin) / 2) * 1.12 + 12;
      return {
        key: box.join("-"),
        cx,
        cy,
        rx: Math.max(18, Math.min(rawRx, cx - pad, svgWidth - cx - pad)),
        ry: Math.max(18, Math.min(rawRy, cy - pad, 1000 - cy - pad)),
        maskRx: rawRx * 1.38,
        maskRy: rawRy * 1.38,
      };
    });
  }, [activeMark, imageAspect, svgWidth]);

  const pins = useMemo(
    () =>
      marks.map((mark) => {
        const anchor = computePinAnchor(mark.boxes[0]);
        const projected = projectPoint(anchor, zoom);
        return { mark, projected };
      }),
    [marks, zoom],
  );

  const handleModeChange = (values: string[]) => {
    const next = values[0] as ViewMode | undefined;
    if (!next || next === mode) return;
    setMode(next);
    if (next === "photo" && activeTell !== null) {
      selectTell(null);
    }
  };

  const showSwitcher = Boolean(illustration && photo);
  const showingIllustration = mode === "illustration" && Boolean(illustration);
  const licenseText =
    photo?.license === "unknown" ? "许可未注明" : (photo?.license ?? "");

  return (
    <section
      aria-label={`${name}近看`}
      className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10 xl:gap-x-12 lg:gap-y-0"
    >
      {/* 标题与身份：手机在舞台上方，桌面在右栏顶部 */}
      <header className="lg:col-start-2 lg:row-start-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 lg:flex-col lg:items-start lg:gap-y-2.5">
          <span className="order-2 inline-block rounded-sm border border-seal px-2 py-0.5 font-sans text-caption leading-tight tracking-wider text-seal lg:order-1">
            {traditionLabel}
          </span>
          <h1 className="order-1 font-serif text-title font-bold tracking-[0.08em] text-foreground lg:order-2 lg:text-display">
            {name}
          </h1>
        </div>

        {aliases.length > 0 && (
          <p className="mt-1 truncate font-sans text-caption text-muted-foreground lg:mt-2 lg:whitespace-normal lg:text-label">
            又称 {aliases.join(" · ")}
          </p>
        )}

        <p className="mt-1.5 line-clamp-2 font-serif text-body text-foreground lg:mt-4 lg:line-clamp-none lg:text-lead">
          {summary}
        </p>
      </header>

      {/* 插画 / 实拍舞台：桌面占左栏并跨越标题与口诀两行 */}
      <div
        ref={stageRef}
        className="relative flex flex-col items-center lg:col-start-1 lg:row-start-1 lg:row-span-2"
      >
        <div className="relative flex w-full justify-center">
          {showingIllustration && illustration ? (
            /* 外层、四边羽化裁切容器与内部缩放层都铺 bg-background，保证 plate-img 溶入纸底且边缘不露矩形框。 */
            <div className="relative aspect-[3/4] h-[min(42svh,22rem)] max-w-full bg-background sm:h-[min(46svh,26rem)] lg:h-[min(84svh,54rem)]">
              <div
                className="absolute inset-0 overflow-hidden bg-background"
                style={STAGE_FEATHER_MASK}
              >
                <div
                  className="absolute inset-0 origin-center bg-background transition-transform duration-[420ms] ease-[var(--ease-ink)] motion-reduce:transition-none"
                  style={{
                    transform: `translate(${zoom.tx}%, ${zoom.ty}%) scale(${zoom.scale})`,
                  }}
                >
                  <img
                    src={illustration.src}
                    srcSet={illustration.srcSet}
                    sizes="(min-width: 64rem) 42vw, 88vw"
                    width={illustration.width}
                    height={illustration.height}
                    alt={illustration.alt}
                    loading="eager"
                    fetchPriority="high"
                    draggable={false}
                    className="plate-img h-full w-full object-contain select-none"
                    style={{ viewTransitionName: `plate-${id}` }}
                  />

                  {activeMark && (
                    <svg
                      aria-hidden="true"
                      viewBox={`0 0 ${svgWidth} 1000`}
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      <defs>
                        <radialGradient id={`spot-grad-${uid}`}>
                          <stop offset="0%" stopColor="black" />
                          <stop offset="68%" stopColor="black" />
                          <stop offset="100%" stopColor="white" />
                        </radialGradient>
                        <mask id={`spot-mask-${uid}`}>
                          <rect width={svgWidth} height={1000} fill="white" />
                          {activeEllipses.map((ellipse) => (
                            <ellipse
                              key={`mask-${ellipse.key}`}
                              cx={ellipse.cx}
                              cy={ellipse.cy}
                              rx={ellipse.maskRx}
                              ry={ellipse.maskRy}
                              fill={`url(#spot-grad-${uid})`}
                            />
                          ))}
                        </mask>
                      </defs>

                      {/* 选中部位之外朝纸色退淡约 55%，避免在纸面上出现暗色矩形。 */}
                      <rect
                        width={svgWidth}
                        height={1000}
                        fill="var(--background)"
                        fillOpacity="0.55"
                        mask={`url(#spot-mask-${uid})`}
                      />

                      {activeEllipses.map((ellipse) => (
                        <ellipse
                          key={`ring-${ellipse.key}`}
                          cx={ellipse.cx}
                          cy={ellipse.cy}
                          rx={ellipse.rx}
                          ry={ellipse.ry}
                          fill="none"
                          stroke="var(--seal)"
                          strokeWidth={1.5 / zoom.scale}
                          vectorEffect="non-scaling-stroke"
                        />
                      ))}
                    </svg>
                  )}
                </div>
              </div>

              {activeMark && (
                <button
                  type="button"
                  aria-label="点击舞台空白处回到全图"
                  onClick={() => selectTell(null)}
                  className="absolute inset-0 z-[5] cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2"
                />
              )}

              {/* 圈号与选中标签放在未缩放层，保证推近时字号与 24px 直径不变形。 */}
              <div className="pointer-events-none absolute inset-0 z-10">
                {pins.map(({ mark, projected }, index) => {
                  const isActive = activeTell === mark.tell;
                  const outOfStage =
                    !isActive &&
                    (projected.left < 3 ||
                      projected.left > 97 ||
                      projected.top < 3 ||
                      projected.top > 97);
                  const displayLeft = isActive
                    ? Math.min(Math.max(projected.left, 5), 95)
                    : projected.left;
                  const displayTop = isActive
                    ? Math.min(Math.max(projected.top, 5), 95)
                    : projected.top;
                  const tellText = tells[mark.tell - 1];
                  return (
                    <button
                      key={mark.tell}
                      type="button"
                      aria-pressed={isActive}
                      aria-label={`口诀 ${mark.tell}：${tellText}`}
                      tabIndex={outOfStage ? -1 : 0}
                      onClick={(event) => {
                        event.stopPropagation();
                        selectTell(isActive ? null : mark.tell);
                      }}
                      style={{
                        left: `${displayLeft}%`,
                        top: `${displayTop}%`,
                      }}
                      className={cn(
                        "pointer-events-auto absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-[left,top,opacity] duration-[420ms] ease-[var(--ease-ink)] focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
                        outOfStage && "pointer-events-none opacity-0",
                      )}
                    >
                      <span
                        className={cn(
                          "animate-pin-bloom flex size-6 items-center justify-center rounded-full border border-seal font-sans text-caption leading-none font-semibold transition-colors duration-150",
                          isActive
                            ? "bg-seal text-background"
                            : "bg-background text-seal hover:bg-card",
                        )}
                        style={{ animationDelay: `${index * 120}ms` }}
                      >
                        {mark.tell}
                      </span>
                    </button>
                  );
                })}

                {activeMark && labelPos && (
                  <span
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-sm border border-seal/40 bg-background px-2 py-0.5 font-sans text-caption leading-snug whitespace-nowrap text-seal"
                    style={{
                      left: `${labelPos.left}%`,
                      top: `${labelPos.top}%`,
                    }}
                  >
                    {activeMark.label}
                  </span>
                )}
              </div>
            </div>
          ) : photo ? (
            <figure className="w-full max-w-xl">
              <div className="flex h-[min(42svh,22rem)] w-full items-center justify-center overflow-hidden rounded-sm bg-muted sm:h-[min(46svh,26rem)] lg:h-[min(80svh,50rem)]">
                <img
                  src={photo.src}
                  srcSet={photo.srcSet}
                  sizes="(min-width: 64rem) 46vw, 92vw"
                  width={photo.width}
                  height={photo.height}
                  alt={photo.alt}
                  loading="eager"
                  className="h-full w-full object-contain"
                />
              </div>
              <figcaption className="mt-2 text-center font-sans text-caption text-muted-foreground">
                {photo.locationOrObject} · {photo.targetInFrame}
              </figcaption>
            </figure>
          ) : null}
        </div>

        {/* 切换器与 ⓘ：手机在舞台下方一行，桌面贴在舞台左右底角 */}
        <div
          className={cn(
            "mt-2 flex w-full items-center justify-between gap-3 lg:pointer-events-none lg:absolute lg:z-20 lg:mt-0 lg:px-3",
            showingIllustration
              ? "lg:bottom-3 lg:w-[min(100%,calc(min(84svh,54rem)*0.75))]"
              : "lg:bottom-10 lg:max-w-xl",
          )}
        >
          <div className="lg:pointer-events-auto">
            {showSwitcher && (
              <ToggleGroup
                value={[mode]}
                onValueChange={handleModeChange}
                aria-label="画面切换"
                spacing={1}
                className="rounded-full border border-border bg-background p-0.5"
              >
                <ToggleGroupItem
                  value="illustration"
                  size="sm"
                  className="h-7 rounded-full px-3 font-sans text-caption text-muted-foreground transition-colors duration-150 hover:bg-transparent hover:text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground data-[pressed]:bg-primary data-[pressed]:text-primary-foreground"
                >
                  白描
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="photo"
                  size="sm"
                  className="h-7 rounded-full px-3 font-sans text-caption text-muted-foreground transition-colors duration-150 hover:bg-transparent hover:text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground data-[pressed]:bg-primary data-[pressed]:text-primary-foreground"
                >
                  实拍
                </ToggleGroupItem>
              </ToggleGroup>
            )}
          </div>

          <div className="lg:pointer-events-auto">
            <Popover>
              <PopoverTrigger
                aria-label={
                  showingIllustration ? "查看识别插画说明" : "查看实拍出处"
                }
                className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors duration-150 hover:border-foreground/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Info className="size-4" strokeWidth={1.35} />
              </PopoverTrigger>
              <PopoverContent
                side="top"
                align="end"
                sideOffset={8}
                className="w-72 rounded-md border border-border bg-popover p-3.5 font-sans text-caption text-popover-foreground shadow-float ring-0"
              >
                {showingIllustration && illustration ? (
                  <div className="space-y-2">
                    <p className="text-foreground">
                      AI 生成的识别插画，已对照实物核对：
                    </p>
                    <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                      {illustration.verifiedFeatures.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                ) : photo ? (
                  <div className="space-y-1.5">
                    <p className="font-medium text-foreground">
                      {photo.locationOrObject}
                    </p>
                    <p className="text-muted-foreground">{photo.credit}</p>
                    <p className="text-muted-foreground">
                      来源：
                      <a
                        href={photo.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-foreground underline decoration-seal/45 underline-offset-4 hover:text-seal"
                      >
                        {photo.source}
                      </a>
                    </p>
                    <p className="text-muted-foreground">许可：{licenseText}</p>
                  </div>
                ) : null}
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      {/* 三条识别口诀：手机在舞台与控制条之后，桌面在右栏标题下方 */}
      <div className="lg:col-start-2 lg:row-start-2 lg:mt-8">
        <div className="border-t border-foreground/80 pt-3 lg:pt-4">
          <h2 className="font-sans text-label font-medium tracking-[0.22em] text-muted-foreground">
            怎么认
          </h2>
          <ol className="mt-2.5 space-y-1.5 lg:mt-3.5 lg:space-y-2">
            {tells.map((tellText, index) => {
              const tellNumber = (index + 1) as 1 | 2 | 3;
              const mark = marksByTell.get(tellNumber);
              const isActive = activeTell === tellNumber && showingIllustration;

              if (mark && illustration) {
                return (
                  <li key={tellNumber}>
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() =>
                        selectTell(isActive ? null : tellNumber, {
                          scrollIntoView: true,
                        })
                      }
                      className={cn(
                        "flex w-full items-start gap-3 rounded-sm px-2.5 py-2 text-left transition-colors duration-[240ms] ease-[var(--ease-ink)]",
                        isActive ? "bg-card" : "hover:bg-card/65",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-seal font-sans text-caption leading-none font-semibold transition-colors duration-150",
                          isActive
                            ? "bg-seal text-background"
                            : "bg-background text-seal",
                        )}
                      >
                        {tellNumber}
                      </span>
                      <span className="font-serif text-body leading-snug font-semibold text-foreground lg:text-lead">
                        {tellText}
                      </span>
                    </button>
                  </li>
                );
              }

              return (
                <li key={tellNumber}>
                  <div className="flex items-start gap-3 px-2.5 py-2">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-border font-sans text-caption leading-none font-medium text-muted-foreground"
                    >
                      {tellNumber}
                    </span>
                    <span className="font-serif text-body leading-snug font-semibold text-foreground lg:text-lead">
                      {tellText}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          {downLinks.length > 0 && (
            <nav
              aria-label="页内导览"
              className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 px-2.5 font-sans text-label text-muted-foreground lg:mt-6"
            >
              <span>往下看</span>
              <span className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                {downLinks.map((link, index) => (
                  <span
                    key={link.href}
                    className="inline-flex items-baseline gap-x-1.5"
                  >
                    {index > 0 && <span aria-hidden="true">·</span>}
                    <a
                      href={link.href}
                      className="text-muted-foreground no-underline transition-colors duration-150 hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  </span>
                ))}
              </span>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
