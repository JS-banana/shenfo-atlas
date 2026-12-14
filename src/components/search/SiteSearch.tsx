import { Search, X } from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  resultHref,
  type SearchIndexEntry,
  searchIndex,
} from "@/lib/search-index";
import { cn } from "@/lib/utils";

let cachedIndex: SearchIndexEntry[] | null = null;
let inflightIndex: Promise<SearchIndexEntry[]> | null = null;

function loadSearchIndex(): Promise<SearchIndexEntry[]> {
  if (cachedIndex) return Promise.resolve(cachedIndex);
  if (!inflightIndex) {
    inflightIndex = fetch("/search-index.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json() as Promise<SearchIndexEntry[]>;
      })
      .then((entries) => {
        cachedIndex = entries;
        return entries;
      })
      .catch((err) => {
        inflightIndex = null;
        throw err;
      });
  }
  return inflightIndex;
}

function firstChar(text: string): string {
  return Array.from(text)[0] ?? "";
}

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return true;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData?.platform ??
    navigator.platform ??
    navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
}

export default function SiteSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchIndexEntry[] | null>(cachedIndex);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const finalFocusRef = useRef<HTMLElement | null>(null);
  const optionRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const listboxId = useId();

  const ensureIndexLoaded = useCallback(() => {
    if (cachedIndex) {
      setIndex(cachedIndex);
      return;
    }
    setLoading(true);
    setError(false);
    void loadSearchIndex()
      .then((entries) => {
        setIndex(entries);
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const openSearch = useCallback(
    (initialQuery?: string) => {
      if (initialQuery !== undefined) {
        setQuery(initialQuery);
        setActiveIndex(0);
      }
      ensureIndexLoaded();
      setOpen(true);
    },
    [ensureIndexLoaded],
  );

  // 挂载后：按平台替换快捷键提示，并支持 ?search=... 直达搜索态。
  useEffect(() => {
    if (!isApplePlatform()) {
      for (const node of document.querySelectorAll<HTMLElement>(
        "[data-search-shortcut]",
      )) {
        node.textContent = "Ctrl K";
      }
    }

    const params = new URLSearchParams(window.location.search);
    if (params.has("search")) {
      openSearch(params.get("search") ?? "");
    }
  }, [openSearch]);

  // 绑定 ⌘K / Ctrl+K 以及全站所有 [data-open-search] 触发器（页眉、手机工具条、404）。
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        if (open) {
          setOpen(false);
        } else {
          if (document.activeElement instanceof HTMLElement) {
            finalFocusRef.current = document.activeElement;
          }
          openSearch();
        }
      }
    };

    const onDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const trigger = target.closest<HTMLElement>("[data-open-search]");
      if (!trigger) return;
      event.preventDefault();
      finalFocusRef.current = trigger;
      openSearch();
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onDocumentClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onDocumentClick);
    };
  }, [open, openSearch]);

  const trimmedQuery = query.trim();
  const results = useMemo(() => {
    if (!index || !trimmedQuery) return [];
    return searchIndex(index, trimmedQuery);
  }, [index, trimmedQuery]);

  // 键盘切换当前项时确保其滚入可视区。
  useEffect(() => {
    if (!open || results.length === 0) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex, results.length]);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
      setActiveIndex(0);
    }
  };

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      const target = results[activeIndex];
      if (!target) return;
      event.preventDefault();
      handleOpenChange(false);
      window.location.assign(resultHref(target));
    }
  };

  const activeOptionId =
    results.length > 0 && activeIndex >= 0 && activeIndex < results.length
      ? `${listboxId}-opt-${activeIndex}`
      : undefined;

  let liveMessage = "";
  if (open && trimmedQuery) {
    if (loading && !index) {
      liveMessage = "正在加载索引";
    } else if (error) {
      liveMessage = "搜索索引加载失败";
    } else if (results.length > 0) {
      liveMessage = `找到 ${results.length} 条结果`;
    } else {
      liveMessage = `没有找到「${trimmedQuery}」`;
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        initialFocus={inputRef}
        finalFocus={finalFocusRef}
        className={cn(
          // 借助 data-slot 覆盖 shadcn 默认居中弹框尺寸与圆角，不改动 src/components/ui/dialog.tsx 原文件。
          "data-[slot=dialog-content]:top-0 data-[slot=dialog-content]:left-0 data-[slot=dialog-content]:flex data-[slot=dialog-content]:max-h-[85svh] data-[slot=dialog-content]:w-full data-[slot=dialog-content]:max-w-none data-[slot=dialog-content]:translate-x-0 data-[slot=dialog-content]:translate-y-0 data-[slot=dialog-content]:flex-col data-[slot=dialog-content]:gap-0 data-[slot=dialog-content]:overflow-hidden data-[slot=dialog-content]:rounded-none data-[slot=dialog-content]:border-0 data-[slot=dialog-content]:border-b data-[slot=dialog-content]:border-border data-[slot=dialog-content]:bg-popover data-[slot=dialog-content]:p-0 data-[slot=dialog-content]:text-body data-[slot=dialog-content]:text-popover-foreground data-[slot=dialog-content]:shadow-float data-[slot=dialog-content]:ring-0",
          "data-[slot=dialog-content]:md:top-[12vh] data-[slot=dialog-content]:md:left-1/2 data-[slot=dialog-content]:md:max-w-[36rem] data-[slot=dialog-content]:md:-translate-x-1/2 data-[slot=dialog-content]:md:rounded-lg data-[slot=dialog-content]:md:border",
        )}
      >
        <DialogTitle className="sr-only">搜索神佛图鉴</DialogTitle>
        <DialogDescription className="sr-only">
          可查神像、特征、组合、殿名和专题，用上下方向键选择，按回车打开。
        </DialogDescription>

        <div className="flex items-center gap-2.5 border-b border-border px-4 py-2">
          <Search
            className="size-5 shrink-0 text-muted-foreground"
            strokeWidth={1.35}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-label="搜索神像、别称、特征、组合、殿名或专题"
            aria-autocomplete="list"
            aria-expanded={results.length > 0}
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="搜名字、特征、组合或殿名"
            className="min-w-0 flex-1 border-0 bg-transparent font-serif text-lead text-foreground placeholder:font-sans placeholder:text-body placeholder:text-muted-foreground focus:outline-none md:placeholder:text-lead [&::-webkit-search-cancel-button]:hidden"
          />
          <DialogClose
            aria-label="关闭搜索"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-5" strokeWidth={1.35} aria-hidden="true" />
          </DialogClose>
        </div>

        <p
          className="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {liveMessage}
        </p>

        <div className="overflow-y-auto">
          {!trimmedQuery ? (
            <div className="flex flex-wrap items-center gap-x-4 px-4 py-2 font-sans text-label text-muted-foreground">
              试试
              {["南海观音", "红脸", "三清", "天王殿"].map((term) => (
                <button
                  key={term}
                  type="button"
                  className="min-h-11 text-foreground hover:text-seal"
                  onClick={() => {
                    setQuery(term);
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          ) : loading && !index ? (
            <p className="px-4 py-5 font-sans text-label text-muted-foreground">
              正在加载索引…
            </p>
          ) : error ? (
            <div className="px-4 py-5 font-sans text-label text-muted-foreground">
              搜索索引加载失败，可直接前往
              <a
                href="/deities/"
                className="mx-1 text-foreground underline decoration-seal/45 underline-offset-4 transition-colors duration-150 hover:text-seal"
              >
                图鉴
              </a>
              浏览。
            </div>
          ) : results.length > 0 ? (
            <div
              id={listboxId}
              role="listbox"
              aria-label="搜索结果"
              className="divide-y divide-border/60 py-1.5"
            >
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                const optionId = `${listboxId}-opt-${idx}`;
                return (
                  <a
                    key={item.id}
                    id={optionId}
                    ref={(node) => {
                      optionRefs.current[idx] = node;
                    }}
                    href={resultHref(item)}
                    onClick={() => handleOpenChange(false)}
                    role="option"
                    aria-selected={isActive}
                    tabIndex={-1}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-2 no-underline transition-colors duration-150",
                      isActive ? "bg-card" : "bg-popover hover:bg-card",
                    )}
                  >
                    {/* 小插画垫 bg-card，不直接放在 bg-popover 上，避免 plate-img 露出纸底方框。 */}
                    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-card">
                      {item.thumb ? (
                        <img
                          src={item.thumb}
                          alt=""
                          width={112}
                          height={149}
                          loading="eager"
                          className="plate-img h-full w-full object-contain"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="font-serif text-body font-semibold text-muted-foreground"
                        >
                          {firstChar(item.name)}
                        </span>
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif text-body leading-snug font-semibold text-foreground">
                        {item.name}
                      </span>
                      {item.match.type === "alias" && (
                        <span className="block truncate font-sans text-caption text-muted-foreground">
                          {item.href
                            ? `搜索「${item.match.alias}」`
                            : `又称 ${item.match.alias}`}
                        </span>
                      )}
                    </span>

                    <span className="apparatus shrink-0">{item.category}</span>
                  </a>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1.5 px-4 py-5 font-sans text-label text-muted-foreground">
              <p className="text-foreground">没有找到「{trimmedQuery}」。</p>
              <p>
                不知道名字？
                <a
                  href="/find/"
                  className="ml-1 text-foreground underline decoration-seal/45 underline-offset-4 transition-colors duration-150 hover:text-seal"
                >
                  按看到的特征找
                </a>
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
