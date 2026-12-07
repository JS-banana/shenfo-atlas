import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { AltarMark, IllustrationHalf } from "@/lib/altar-stage";
import { GroupPlateFigure, type StageIllustration } from "./AltarFigure";
import { CenterAltar, OrderedAltar, UnorderedGroupStage } from "./AltarLayouts";

export type { StageIllustration };

export interface StageSource {
  title: string;
  url: string;
}

export interface StageMember {
  slotKey: string;
  name: string;
  deityId?: string;
  tell: string;
  illustration?: StageIllustration;
  half?: IllustrationHalf;
  primaryMark?: AltarMark;
}

export type StageArrangement =
  | {
      type: "order";
      title: string;
      order: string[];
      sources: StageSource[];
    }
  | {
      type: "center";
      title: string;
      center: string;
      sources: StageSource[];
    };

export interface AltarStageProps {
  groupName: string;
  members: StageMember[];
  arrangements: StageArrangement[];
  groupIllustration?: StageIllustration;
  groupMarks: AltarMark[];
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function AltarStage({
  groupName,
  members,
  arrangements,
  groupIllustration,
  groupMarks,
}: AltarStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showMarks, setShowMarks] = useState(false);

  // 支持 ?marks=1 初始开启“标出怎么分”，便于核对与自检。
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("marks") === "1") {
      setShowMarks(true);
    }
  }, []);

  const memberByName = new Map(members.map((member) => [member.name, member]));
  const activeLayout = arrangements[activeIndex];
  const hasMultipleLayouts = arrangements.length > 1;
  const hasAnyMark =
    members.some((member) => member.primaryMark && member.illustration) ||
    Boolean(groupIllustration && groupMarks.length > 0);

  const handleLayoutChange = (values: string[]) => {
    const raw = values[0];
    if (raw === undefined) return;
    const nextIndex = Number(raw);
    if (
      Number.isNaN(nextIndex) ||
      nextIndex === activeIndex ||
      nextIndex < 0 ||
      nextIndex >= arrangements.length
    ) {
      return;
    }

    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => unknown;
    };
    if (
      typeof doc.startViewTransition === "function" &&
      !prefersReducedMotion()
    ) {
      doc.startViewTransition(() => {
        flushSync(() => {
          setActiveIndex(nextIndex);
        });
      });
    } else {
      setActiveIndex(nextIndex);
    }
  };

  const marksToggle = hasAnyMark ? (
    <Toggle
      variant="outline"
      size="sm"
      pressed={showMarks}
      onPressedChange={setShowMarks}
      aria-label="标出怎么分"
      className="h-8 shrink-0 rounded-full border-border bg-background px-3.5 font-sans text-label font-normal text-foreground transition-colors duration-150 hover:bg-card aria-pressed:border-seal aria-pressed:bg-card aria-pressed:text-seal data-[pressed]:border-seal data-[pressed]:bg-card data-[pressed]:text-seal"
    >
      标出怎么分
    </Toggle>
  ) : null;

  if (arrangements.length === 0) {
    return (
      <section aria-label={`${groupName}识别舞台`} className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-sans text-label text-muted-foreground">
            座次随寺观而异，按持物与像前题牌辨认
          </p>
          {marksToggle}
        </div>
        <UnorderedGroupStage
          illustration={groupIllustration}
          marks={groupMarks}
          members={members}
          showMarks={showMarks}
        />
      </section>
    );
  }

  return (
    <section aria-label={`${groupName}佛坛舞台`} className="mt-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0 sm:flex-1">
          {hasMultipleLayouts ? (
            <ToggleGroup
              value={[String(activeIndex)]}
              onValueChange={handleLayoutChange}
              aria-label="选择排位方式"
              spacing={1}
              className="flex w-full flex-col items-stretch rounded-sm border border-border bg-background p-0.5 sm:w-fit sm:flex-row sm:flex-wrap sm:items-center"
            >
              {arrangements.map((layout, index) => (
                <ToggleGroupItem
                  key={layout.title}
                  value={String(index)}
                  size="sm"
                  className="h-auto min-h-8 justify-start rounded-sm px-3 py-1 font-sans text-label font-normal whitespace-normal text-left text-muted-foreground transition-colors duration-150 hover:bg-card hover:text-foreground aria-pressed:bg-card aria-pressed:font-medium aria-pressed:text-seal data-[pressed]:bg-card data-[pressed]:font-medium data-[pressed]:text-seal sm:justify-center"
                >
                  {layout.title}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ) : (
            <p className="font-sans text-label text-muted-foreground">
              {activeLayout.title}
            </p>
          )}
        </div>
        {marksToggle && (
          <div className="self-end sm:self-auto">{marksToggle}</div>
        )}
      </div>

      {hasMultipleLayouts && activeLayout.sources.length > 0 && (
        <details className="group mt-2.5 border-y border-border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-2 font-sans text-caption text-muted-foreground select-none transition-colors duration-150 hover:text-seal [&::-webkit-details-marker]:hidden">
            <span>这组排位的出处 · {activeLayout.sources.length} 条</span>
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
            >
              <path d="M4 6l4 4 4-4" />
            </svg>
          </summary>
          <ul className="space-y-1.5 pt-1 pb-3 pl-4 font-sans text-label">
            {activeLayout.sources.map((source) => (
              <li
                key={source.url}
                className="list-disc text-foreground marker:text-border"
              >
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}

      {groupIllustration && (
        <>
          <div className="mt-4 flex justify-center">
            <GroupPlateFigure
              illustration={groupIllustration}
              marks={groupMarks}
              showMarks={showMarks}
              compact
            />
          </div>
          <p className="text-center font-sans text-caption text-muted-foreground">
            插画只示意形象，左右以下方神牌为准
          </p>
        </>
      )}

      {activeLayout.type === "order" ? (
        <OrderedAltar
          orderedMembers={activeLayout.order
            .map((name) => memberByName.get(name))
            .filter((member): member is StageMember => Boolean(member))}
          showMarks={showMarks}
          compactPlaque={Boolean(groupIllustration)}
        />
      ) : (
        (() => {
          const centerMember = memberByName.get(activeLayout.center);
          if (!centerMember) return null;
          return (
            <CenterAltar
              centerMember={centerMember}
              flankMembers={members.filter(
                (member) => member.name !== activeLayout.center,
              )}
              showMarks={showMarks}
            />
          );
        })()
      )}

      <div className="mt-4 flex items-center justify-center gap-2">
        <svg
          aria-hidden="true"
          width="12"
          height="10"
          viewBox="0 0 12 10"
          fill="none"
          className="shrink-0"
        >
          <polygon points="6,0.5 11.2,9.5 0.8,9.5" fill="var(--seal)" />
        </svg>
        <span className="font-sans text-caption text-muted-foreground">
          你站在这里
        </span>
      </div>
    </section>
  );
}
