import { X } from "lucide-react";
import {
  type MouseEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import CropCircle, {
  type FeatureCropVisual,
} from "@/components/finder/CropCircle";
import QuickCheckSheet, {
  type FinderDeityItem,
} from "@/components/finder/QuickCheckSheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type FeatureChoice, findDeities } from "@/lib/feature-finder";
import {
  type FeatureGroup,
  featureGroups,
  featureHints,
  featureTerms,
} from "@/lib/feature-terms";
import { parseChoices, searchWithChoices } from "@/lib/finder-url";
import { cn } from "@/lib/utils";

export interface FeatureFinderProps {
  entries: readonly FinderDeityItem[];
  crops: Readonly<Record<string, FeatureCropVisual>>;
}

const QUICK_CUES: readonly FeatureChoice[] = [
  { group: "mount", value: "虎" },
  { group: "mount", value: "狮子" },
  { group: "mount", value: "白象" },
  { group: "face_body", value: "黑脸" },
  { group: "face_body", value: "红脸" },
  { group: "face_body", value: "大肚笑相" },
  { group: "face_body", value: "多臂" },
  { group: "attributes", value: "瓶" },
];

const GROUP_TABS: Record<FeatureGroup, string> = {
  mount: "脚下身旁",
  attributes: "手里",
  head: "头上",
  face_body: "脸与身",
  hands: "手势",
};

function choiceKey(group: FeatureGroup, value: string): string {
  return `${group}:${value}`;
}

function firstChar(term: string): string {
  return Array.from(term)[0] ?? "";
}

function syncUrlWithChoices(choices: readonly FeatureChoice[]): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.search = searchWithChoices(url.search, choices);
  window.history.replaceState(window.history.state, "", url);
}

export default function FeatureFinder({ entries, crops }: FeatureFinderProps) {
  const [selected, setSelected] = useState<FeatureChoice[]>([]);
  const [activeGroup, setActiveGroup] = useState<FeatureGroup>("mount");
  const [activeDeityId, setActiveDeityId] = useState<string | null>(null);
  const selectedRef = useRef<FeatureChoice[]>([]);
  const triggerRef = useRef<HTMLElement | null>(null);
  const transitionCountRef = useRef(0);
  const hintPrefix = useId();

  // 挂载后从 URL 恢复选择，避免 SSR 与客户端初次水合内容不一致。
  useEffect(() => {
    const syncFromLocation = () => {
      const initial = parseChoices(window.location.search);
      selectedRef.current = initial;
      setSelected(initial);
      if (initial.length > 0) {
        setActiveGroup(initial[0].group);
      }
    };
    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, []);

  const updateSelection = useCallback((next: FeatureChoice[]) => {
    // 截图阶段会延迟提交，连点时仍需以最新选择为准。
    selectedRef.current = next;
    syncUrlWithChoices(next);

    const canTransition =
      typeof document !== "undefined" &&
      typeof document.startViewTransition === "function" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!canTransition) {
      setSelected(next);
      return;
    }

    transitionCountRef.current += 1;
    document.documentElement.dataset.finderTransition = "true";
    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setSelected(selectedRef.current);
      });
    });
    const finish = () => {
      transitionCountRef.current -= 1;
      if (transitionCountRef.current <= 0) {
        delete document.documentElement.dataset.finderTransition;
      }
    };
    void transition.finished.then(finish, finish);
  }, []);

  const selectedKeys = useMemo(
    () => new Set(selected.map(({ group, value }) => choiceKey(group, value))),
    [selected],
  );

  const selectedCountByGroup = useMemo(() => {
    const map: Record<FeatureGroup, number> = {
      mount: 0,
      attributes: 0,
      head: 0,
      face_body: 0,
      hands: 0,
    };
    for (const choice of selected) {
      map[choice.group] += 1;
    }
    return map;
  }, [selected]);

  const { matches, counts } = useMemo(
    () => findDeities(entries, selected),
    [entries, selected],
  );

  const toggleChoice = useCallback(
    (group: FeatureGroup, value: string) => {
      const current = selectedRef.current;
      const key = choiceKey(group, value);
      const exists = current.some(
        (item) => choiceKey(item.group, item.value) === key,
      );
      const next = exists
        ? current.filter((item) => choiceKey(item.group, item.value) !== key)
        : [...current, { group, value }];
      updateSelection(next);
    },
    [updateSelection],
  );

  const clearAll = useCallback(() => {
    if (selectedRef.current.length === 0) return;
    updateSelection([]);
  }, [updateSelection]);

  const activeDeity = useMemo(
    () =>
      activeDeityId
        ? (entries.find((entry) => entry.id === activeDeityId) ?? null)
        : null,
    [entries, activeDeityId],
  );

  const openQuickCheck = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, deityId: string) => {
      // 保留修饰键或中键直接新标签打开完整神像页的能力。
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }
      event.preventDefault();
      triggerRef.current = event.currentTarget;
      setActiveDeityId(deityId);
    },
    [],
  );

  const matchedSummary = useMemo(
    () => selected.map((choice) => choice.value).join(" · "),
    [selected],
  );

  return (
    <div className="pb-6">
      <p
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {selected.length > 0
          ? `已选 ${selected.map((choice) => choice.value).join("、")}，符合 ${matches.length} 尊`
          : `符合 ${matches.length} 尊`}
      </p>

      {/* 手机端吸顶候选带：单手选特征时随时扫一眼缩小后的候选。 */}
      <section
        data-finder-controls
        aria-label="候选神像"
        className="sticky top-0 z-30 -mx-[clamp(1.25rem,4vw,3.5rem)] border-y border-border bg-background px-[clamp(1.25rem,4vw,3.5rem)] py-1.5 lg:hidden"
      >
        <div className="flex items-center gap-3">
          <div className="shrink-0 border-r border-border pr-3 text-center">
            <span className="block font-sans text-caption leading-tight text-muted-foreground">
              符合
            </span>
            <span className="font-serif text-lead leading-tight font-semibold tabular-nums text-foreground">
              {matches.length}
            </span>
            <span className="ml-0.5 font-sans text-caption text-muted-foreground">
              尊
            </span>
          </div>

          {matches.length > 0 ? (
            <ul className="flex flex-1 items-start gap-2.5 overflow-x-auto py-0.5">
              {matches.map((entry, index) => (
                <li key={entry.id} className="shrink-0">
                  <a
                    href={`/deities/${entry.id}/`}
                    onClick={(event) => openQuickCheck(event, entry.id)}
                    className="group flex w-[4.5rem] flex-col items-center text-center no-underline focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span className="flex h-[5.5rem] w-[4.125rem] items-center justify-center bg-background">
                      <img
                        src={entry.image.src}
                        width={entry.image.width}
                        height={entry.image.height}
                        alt=""
                        loading={index < 8 ? "eager" : "lazy"}
                        className="plate-img h-full w-full object-contain"
                      />
                    </span>
                    <span className="mt-0.5 w-full truncate font-sans text-caption leading-tight text-foreground transition-colors duration-150 group-hover:text-seal">
                      {entry.name}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-sans text-caption text-muted-foreground">
              没有同时符合这些特征的神像，可点下方清空。
            </p>
          )}
        </div>
      </section>

      <div className="mt-4 lg:mt-5 lg:grid lg:grid-cols-[26rem_minmax(0,1fr)] lg:items-start lg:gap-8 xl:gap-10">
        {/* 筛选控制栏：手机位于结果上方，桌面作为左栏吸顶。 */}
        <section
          data-finder-controls
          aria-label="选择识别特征"
          className="space-y-4 lg:sticky lg:top-5 lg:max-h-[calc(100svh-2.5rem)] lg:overflow-y-auto lg:pr-2"
        >
          {/* 已选特征（印章式） */}
          {selected.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {selected.map(({ group, value }) => (
                <button
                  key={choiceKey(group, value)}
                  type="button"
                  onClick={() => toggleChoice(group, value)}
                  aria-label={`移除已选特征：${value}`}
                  className="inline-flex min-h-8 items-center gap-1 rounded-none border border-seal bg-background px-2 py-0.5 font-sans text-label leading-tight text-seal transition-colors duration-150 hover:bg-card focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span>{value}</span>
                  <X
                    className="size-3.5"
                    strokeWidth={1.35}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="min-h-8 px-1 font-sans text-label text-muted-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:text-seal focus-visible:outline-2 focus-visible:outline-ring"
              >
                清空
              </button>
            </div>
          )}

          {/* 一眼线索：8 个最显眼特征 */}
          <div>
            <h2 className="font-sans text-caption font-normal tracking-[0.14em] text-muted-foreground">
              一眼线索
            </h2>
            <div className="mt-2 flex gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-4 lg:gap-x-2 lg:gap-y-2.5 lg:overflow-visible lg:pb-0">
              {QUICK_CUES.map(({ group, value }) => {
                const key = choiceKey(group, value);
                const isSelected = selectedKeys.has(key);
                const remaining = counts[group][value];
                const disabled = remaining === 0 && !isSelected;
                const hint = featureHints[value];
                const hintId = hint ? `${hintPrefix}-quick-${key}` : undefined;

                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isSelected}
                    aria-describedby={hintId}
                    disabled={disabled}
                    title={hint}
                    onClick={() => toggleChoice(group, value)}
                    className={cn(
                      "group flex w-[4.25rem] shrink-0 flex-col items-center gap-1 rounded-sm py-1 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring lg:w-auto",
                      disabled
                        ? "cursor-not-allowed opacity-40"
                        : "hover:bg-card/60",
                    )}
                  >
                    <CropCircle
                      crop={crops[key]}
                      fallbackChar={firstChar(value)}
                      size="lg"
                      selected={isSelected}
                    />
                    <span
                      className={cn(
                        "font-sans text-caption leading-tight",
                        isSelected
                          ? "font-medium text-seal"
                          : "text-foreground group-hover:text-seal",
                      )}
                    >
                      {value}
                    </span>
                    {hint && (
                      <span id={hintId} className="sr-only">
                        {hint}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 看哪儿：五组部位切换与组内特征 */}
          <div className="border-t border-border pt-3">
            <h2 className="font-sans text-caption font-normal tracking-[0.14em] text-muted-foreground">
              看哪儿
            </h2>
            <Tabs
              value={activeGroup}
              onValueChange={(value) => setActiveGroup(value as FeatureGroup)}
              className="mt-1 gap-0"
            >
              <TabsList
                variant="line"
                className="data-[slot=tabs-list]:h-auto data-[slot=tabs-list]:w-full data-[slot=tabs-list]:justify-between data-[slot=tabs-list]:gap-1 data-[slot=tabs-list]:rounded-none border-b border-border data-[slot=tabs-list]:bg-transparent data-[slot=tabs-list]:p-0"
              >
                {featureGroups.map((group) => {
                  const groupSelectedCount = selectedCountByGroup[group];
                  return (
                    <TabsTrigger
                      key={group}
                      value={group}
                      className="-mb-px min-h-11 flex-none border-0 border-b-2 border-transparent font-sans font-normal whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground data-[slot=tabs-trigger]:rounded-none data-[slot=tabs-trigger]:bg-transparent data-[slot=tabs-trigger]:px-1 data-[slot=tabs-trigger]:py-2 data-[slot=tabs-trigger]:text-label data-[slot=tabs-trigger]:after:hidden data-[slot=tabs-trigger]:data-active:border-seal data-[slot=tabs-trigger]:data-active:bg-transparent data-[slot=tabs-trigger]:data-active:font-medium data-[slot=tabs-trigger]:data-active:text-seal data-[slot=tabs-trigger]:data-active:shadow-none"
                    >
                      <span>{GROUP_TABS[group]}</span>
                      {groupSelectedCount > 0 && (
                        <span className="font-sans text-caption tabular-nums text-seal">
                          {groupSelectedCount}
                        </span>
                      )}
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {featureGroups.map((group) => {
                const orderedTerms = featureTerms[group].toSorted(
                  (a, b) => counts[group][b] - counts[group][a],
                );
                return (
                  <TabsContent
                    key={group}
                    value={group}
                    className="pt-3 data-[slot=tabs-content]:text-label"
                  >
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
                      {orderedTerms.map((value) => {
                        const key = choiceKey(group, value);
                        const isSelected = selectedKeys.has(key);
                        const remaining = counts[group][value];
                        const disabled = remaining === 0 && !isSelected;
                        const hint = featureHints[value];
                        const hintId = hint
                          ? `${hintPrefix}-term-${key}`
                          : undefined;

                        return (
                          <button
                            key={key}
                            type="button"
                            aria-pressed={isSelected}
                            aria-describedby={hintId}
                            disabled={disabled}
                            title={hint}
                            onClick={() => toggleChoice(group, value)}
                            className={cn(
                              "group flex min-h-12 w-full items-center gap-2.5 rounded-sm px-1.5 py-1 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring",
                              disabled
                                ? "cursor-not-allowed opacity-40"
                                : "hover:bg-card/60",
                            )}
                          >
                            <CropCircle
                              crop={crops[key]}
                              fallbackChar={firstChar(value)}
                              size="md"
                              selected={isSelected}
                            />
                            <span className="min-w-0 flex-1">
                              <span
                                className={cn(
                                  "block font-sans text-label leading-snug break-words",
                                  isSelected
                                    ? "font-medium text-seal"
                                    : "text-foreground group-hover:text-seal",
                                )}
                              >
                                {value}
                              </span>
                              <span className="block font-sans text-caption leading-tight tabular-nums text-muted-foreground">
                                {remaining}
                              </span>
                            </span>
                            {hint && (
                              <span id={hintId} className="sr-only">
                                {hint}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </TabsContent>
                );
              })}
            </Tabs>
          </div>
        </section>

        {/* 结果网格：手机位于特征区下方（两列），桌面位于右栏（三至四列）。 */}
        <section
          aria-labelledby="finder-results-heading"
          className="mt-8 lg:mt-0"
        >
          <div className="flex items-baseline justify-between border-b border-border pb-2.5">
            <h2
              id="finder-results-heading"
              className="font-serif text-lead font-semibold tracking-[0.04em] text-foreground lg:text-title"
            >
              符合 {matches.length} 尊
            </h2>
            {selected.length > 0 && (
              <span className="font-sans text-caption text-muted-foreground">
                点卡片核对口诀
              </span>
            )}
          </div>

          {matches.length > 0 ? (
            <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4 xl:grid-cols-4">
              {matches.map((entry, index) => (
                <li key={entry.id}>
                  <a
                    href={`/deities/${entry.id}/`}
                    onClick={(event) => openQuickCheck(event, entry.id)}
                    className="group flex h-full flex-col rounded-sm bg-card p-2.5 text-center no-underline transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {/* 将 view-transition-name 挂在铺了 bg-card 的插画容器上，避免 isolation 隔断 plate-img 的 darken 混合。 */}
                    <div
                      className="flex aspect-[3/4] w-full items-center justify-center bg-card"
                      style={{ viewTransitionName: `plate-${entry.id}` }}
                    >
                      <img
                        src={entry.image.src}
                        width={entry.image.width}
                        height={entry.image.height}
                        alt=""
                        loading={index < 12 ? "eager" : "lazy"}
                        className="plate-img h-full w-full object-contain"
                      />
                    </div>
                    <span className="mt-2 font-serif text-body leading-snug font-semibold tracking-[0.06em] text-foreground transition-colors duration-150 group-hover:text-seal">
                      {entry.name}
                    </span>
                    <span className="apparatus mt-0.5">{entry.category}</span>
                    {selected.length > 0 && (
                      <span className="mt-1 font-sans text-caption leading-snug text-seal">
                        命中：{matchedSummary}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8 rounded-sm border border-border bg-card px-5 py-8 text-center">
              <p className="font-serif text-body text-foreground">
                没有同时符合「{matchedSummary}」的神像
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 inline-flex min-h-11 items-center rounded-sm border border-border bg-background px-4 font-sans text-label text-foreground transition-colors duration-150 hover:border-seal hover:text-seal focus-visible:outline-2 focus-visible:outline-ring"
              >
                清空已选特征
              </button>
            </div>
          )}
        </section>
      </div>

      <QuickCheckSheet
        deity={activeDeity}
        onClose={() => setActiveDeityId(null)}
        finalFocusRef={triggerRef}
      />
    </div>
  );
}
