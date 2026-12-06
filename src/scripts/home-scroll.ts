import {
  findActiveSegmentIndex,
  gapsToViewportNormalized,
  progressToMistOffset,
  progressToTranslateX,
  scrollYToProgress,
  targetProgressForElement,
} from "../lib/scroll-layout";
import { initMist, type MistController } from "./mist";

interface MeasuredSegment {
  id: string;
  el: HTMLElement;
  startX: number;
  endX: number;
  startProgress: number;
}

interface MeasuredGap {
  centerX: number;
  width: number;
}

const DESKTOP_QUERY = "(min-width: 64rem)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const INITIAL_REVEAL_COUNT = 8;
const INITIAL_REVEAL_STAGGER_MS = 70;

export function initHomeScroll(root: HTMLElement): () => void {
  const stageMaybe = root.querySelector<HTMLElement>("[data-scroll-stage]");
  const viewportMaybe = root.querySelector<HTMLElement>(
    "[data-scroll-viewport]",
  );
  const trackMaybe = root.querySelector<HTMLElement>("[data-scroll-track]");
  const canvas = root.querySelector<HTMLCanvasElement>("[data-mist-canvas]");
  const mistFallback = root.querySelector<HTMLElement>("[data-mist-fallback]");
  const rulerDot = root.querySelector<HTMLElement>("[data-ruler-dot]");
  const scrollCue = root.querySelector<HTMLElement>("[data-scroll-cue]");
  const popover = root.querySelector<HTMLElement>("[data-figure-popover]");
  const popoverName = root.querySelector<HTMLElement>("[data-popover-name]");
  const popoverCategory = root.querySelector<HTMLElement>(
    "[data-popover-category]",
  );
  const popoverTell = root.querySelector<HTMLElement>("[data-popover-tell]");

  if (!stageMaybe || !viewportMaybe || !trackMaybe) return () => {};
  const stage: HTMLElement = stageMaybe;
  const viewport: HTMLElement = viewportMaybe;
  const track: HTMLElement = trackMaybe;

  const segmentEls = Array.from(
    track.querySelectorAll<HTMLElement>("[data-scroll-segment]"),
  );
  const gapEls = Array.from(
    track.querySelectorAll<HTMLElement>("[data-scroll-gap]"),
  );
  const figureLinks = Array.from(
    track.querySelectorAll<HTMLAnchorElement>("[data-figure-link]"),
  );
  const rulerButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-ruler-segment]"),
  );
  const mobileButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-mobile-segment]"),
  );

  const desktopMql = window.matchMedia(DESKTOP_QUERY);
  const reducedMql = window.matchMedia(REDUCED_MOTION_QUERY);

  let isDesktopSticky = false;
  let viewportWidth = stage.clientWidth;
  let viewportHeight = stage.clientHeight;
  let maxTranslateX = 0;
  let scrollDistance = 0;
  let outerTop = 0;
  let currentTranslateX = 0;
  let segments: MeasuredSegment[] = [];
  let gaps: MeasuredGap[] = [];
  let activeFigureLink: HTMLAnchorElement | null = null;
  let scrollRafId = 0;
  let initialQueryApplied = false;

  let mist: MistController | undefined;

  function computeOuterTop(): number {
    return root.getBoundingClientRect().top + window.scrollY;
  }

  function revealImage(img: HTMLImageElement, delayMs = 0) {
    if (img.dataset.reveal !== "idle") return;
    if (reducedMql.matches) {
      img.dataset.reveal = "done";
      return;
    }
    const startAnimation = () => {
      if (reducedMql.matches) {
        img.dataset.reveal = "done";
        return;
      }
      if (delayMs > 0) {
        img.style.animationDelay = `${delayMs}ms`;
      }
      img.dataset.reveal = "animating";
      img.addEventListener(
        "animationend",
        () => {
          img.style.animationDelay = "";
          img.dataset.reveal = "done";
        },
        { once: true },
      );
    };

    if (img.complete) {
      if (img.naturalWidth > 0) startAnimation();
      else img.dataset.reveal = "done";
    } else {
      img.dataset.reveal = "pending";
      img.addEventListener("load", startAnimation, { once: true });
      img.addEventListener(
        "error",
        () => {
          img.dataset.reveal = "done";
        },
        { once: true },
      );
    }
  }

  // 检查进入视口的人像并触发显影（补足水平 left 位移场景）
  function revealVisibleFigures() {
    const viewRight = window.innerWidth + 120;
    const viewLeft = -120;
    for (const link of figureLinks) {
      const img = link.querySelector<HTMLImageElement>("[data-reveal]");
      if (img?.dataset.reveal !== "idle") continue;
      const rect = link.getBoundingClientRect();
      if (rect.right >= viewLeft && rect.left <= viewRight) {
        revealImage(img, 0);
      }
    }
  }

  const revealObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const img = entry.target as HTMLImageElement;
              revealImage(img, 0);
              revealObserver?.unobserve(img);
            }
          },
          { rootMargin: "0px 100px 0px 100px", threshold: 0.01 },
        )
      : null;

  // 首屏前约 8 尊依次间隔 70ms 显影，其余进入视口后各自显影
  figureLinks.forEach((link, index) => {
    const img = link.querySelector<HTMLImageElement>("[data-reveal]");
    if (!img) return;
    if (reducedMql.matches) {
      img.dataset.reveal = "done";
      return;
    }
    if (index < INITIAL_REVEAL_COUNT) {
      revealImage(img, index * INITIAL_REVEAL_STAGGER_MS);
    } else {
      revealObserver?.observe(img);
    }
  });

  function updateActiveButtons(activeIdx: number) {
    const activeId = segments[activeIdx]?.id ?? "";
    for (const btn of rulerButtons) {
      const active = btn.dataset.rulerSegment === activeId;
      btn.dataset.active = active ? "true" : "false";
      if (active) {
        btn.setAttribute("aria-current", "location");
      } else {
        btn.removeAttribute("aria-current");
      }
    }
    for (const btn of mobileButtons) {
      const active = btn.dataset.mobileSegment === activeId;
      btn.dataset.active = active ? "true" : "false";
      btn.setAttribute("aria-pressed", String(active));
    }
  }

  function positionPopover(link: HTMLAnchorElement) {
    if (!popover || !stage || !isDesktopSticky) return;
    const img = link.querySelector<HTMLElement>("img") ?? link;
    const stageRect = stage.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();
    const popRect = popover.getBoundingClientRect();
    const margin = 16;

    const rawLeft =
      imgRect.left - stageRect.left + imgRect.width / 2 - popRect.width / 2;
    const left = Math.min(
      Math.max(rawLeft, margin),
      Math.max(margin, stageRect.width - popRect.width - margin),
    );
    const rawTop = imgRect.top - stageRect.top - popRect.height - 12;
    const top = Math.max(margin, rawTop);

    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  }

  function showPopoverFor(link: HTMLAnchorElement) {
    if (!isDesktopSticky || !popover) return;
    if (activeFigureLink && activeFigureLink !== link) {
      activeFigureLink.closest("li")?.removeAttribute("data-active");
    }
    activeFigureLink = link;
    track.dataset.hasActive = "true";
    link.closest("li")?.setAttribute("data-active", "true");

    if (popoverName) popoverName.textContent = link.dataset.name ?? "";
    if (popoverCategory) {
      popoverCategory.textContent = link.dataset.category ?? "";
    }
    if (popoverTell) popoverTell.textContent = link.dataset.tell ?? "";

    popover.dataset.visible = "true";
    popover.setAttribute("aria-hidden", "false");
    positionPopover(link);
  }

  function hidePopover(link?: HTMLAnchorElement) {
    if (link && activeFigureLink !== link) return;
    if (activeFigureLink) {
      activeFigureLink.closest("li")?.removeAttribute("data-active");
      activeFigureLink = null;
    }
    delete track.dataset.hasActive;
    if (popover) {
      popover.dataset.visible = "false";
      popover.setAttribute("aria-hidden", "true");
    }
  }

  function syncHeaderOffset() {
    if (!isDesktopSticky) {
      stage.style.removeProperty("--header-offset");
      return;
    }
    const offset = Math.max(0, Math.round(stage.getBoundingClientRect().top));
    stage.style.setProperty("--header-offset", `${offset}px`);
  }

  function applyDesktopProgress(progress: number) {
    syncHeaderOffset();
    currentTranslateX = progressToTranslateX(progress, maxTranslateX);
    // 用 left 而非 transform 平移长卷，避免新建层叠上下文隔断 plate-img 与底层雾气画布的 darken 叠色。
    track.style.left = `${-currentTranslateX}px`;

    if (rulerDot) {
      rulerDot.style.left = `${(progress * 100).toFixed(3)}%`;
    }
    if (scrollCue) {
      scrollCue.dataset.faded = progress > 0.015 ? "true" : "false";
    }

    const activeIdx = findActiveSegmentIndex(
      segments,
      currentTranslateX,
      viewportWidth,
    );
    updateActiveButtons(activeIdx);

    if (mist) {
      const parallaxPx = progressToMistOffset(progress, maxTranslateX);
      const normGaps = gapsToViewportNormalized(
        gaps,
        currentTranslateX,
        viewportWidth,
      );
      mist.update(parallaxPx, normGaps);
    }

    if (activeFigureLink) {
      positionPopover(activeFigureLink);
    }

    revealVisibleFigures();
  }

  function measure() {
    isDesktopSticky = desktopMql.matches && !reducedMql.matches;
    root.dataset.scrollMode = isDesktopSticky ? "sticky" : "native";

    if (!mist && canvas?.clientWidth) {
      mist = initMist(canvas, mistFallback, stage);
    }

    if (!isDesktopSticky) {
      hidePopover();
      syncHeaderOffset();
      root.style.height = "";
      track.style.left = "";
      viewportWidth = viewport.clientWidth;
      segments = segmentEls.map((el) => ({
        id: el.dataset.scrollSegment ?? "",
        el,
        startX: el.offsetLeft,
        endX: el.offsetLeft + el.offsetWidth,
        startProgress: 0,
      }));
      const activeIdx = findActiveSegmentIndex(
        segments,
        viewport.scrollLeft,
        viewportWidth,
      );
      updateActiveButtons(activeIdx);
      mist?.resize();
      return;
    }

    viewport.scrollLeft = 0;
    viewportWidth = stage.clientWidth;
    viewportHeight = stage.clientHeight || window.innerHeight;
    const trackWidth = track.scrollWidth;
    maxTranslateX = Math.max(0, trackWidth - viewportWidth);
    scrollDistance = maxTranslateX;
    root.style.height = `${Math.round(viewportHeight + scrollDistance)}px`;

    const firstStartX = segmentEls[0]?.offsetLeft ?? 0;
    segments = segmentEls.map((el, index) => {
      const startX = el.offsetLeft;
      const endX = startX + el.offsetWidth;
      const startProgress =
        index === 0 || maxTranslateX <= 0
          ? 0
          : Math.min(Math.max((startX - firstStartX) / maxTranslateX, 0), 1);
      return {
        id: el.dataset.scrollSegment ?? "",
        el,
        startX,
        endX,
        startProgress,
      };
    });

    gaps = gapEls.map((el) => ({
      centerX: el.offsetLeft + el.offsetWidth / 2,
      width: el.offsetWidth,
    }));

    outerTop = computeOuterTop();
    mist?.resize();

    if (!initialQueryApplied) {
      initialQueryApplied = true;
      const pParam = new URLSearchParams(window.location.search).get("p");
      if (pParam !== null) {
        const parsed = Number.parseFloat(pParam);
        if (Number.isFinite(parsed)) {
          const clamped = Math.min(Math.max(parsed, 0), 1);
          window.scrollTo({
            top: outerTop + clamped * scrollDistance,
            behavior: "auto",
          });
          applyDesktopProgress(clamped);
          return;
        }
      }
    }

    const p = scrollYToProgress(window.scrollY, outerTop, scrollDistance);
    applyDesktopProgress(p);
  }

  function applyMobileInitialQuery() {
    if (isDesktopSticky || initialQueryApplied) return;
    initialQueryApplied = true;
    const pParam = new URLSearchParams(window.location.search).get("p");
    if (pParam === null) return;
    const parsed = Number.parseFloat(pParam);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(Math.max(parsed, 0), 1);
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    viewport.scrollLeft = clamped * maxScroll;
  }

  const onWindowScroll = () => {
    if (!isDesktopSticky || scrollRafId !== 0) return;
    scrollRafId = requestAnimationFrame(() => {
      scrollRafId = 0;
      outerTop = computeOuterTop();
      const p = scrollYToProgress(window.scrollY, outerTop, scrollDistance);
      applyDesktopProgress(p);
    });
  };

  const onViewportScroll = () => {
    if (isDesktopSticky) return;
    const activeIdx = findActiveSegmentIndex(
      segments,
      viewport.scrollLeft,
      viewport.clientWidth,
    );
    updateActiveButtons(activeIdx);
    revealVisibleFigures();
  };

  // 定位尺分段跳转（桌面）
  const onRulerClick = (event: Event) => {
    const btn = event.currentTarget as HTMLButtonElement;
    const id = btn.dataset.rulerSegment;
    const seg = segments.find((item) => item.id === id);
    if (!seg || !isDesktopSticky) return;
    outerTop = computeOuterTop();
    window.scrollTo({
      top: outerTop + seg.startProgress * scrollDistance,
      behavior: reducedMql.matches ? "auto" : "smooth",
    });
  };

  for (const btn of rulerButtons) {
    btn.addEventListener("click", onRulerClick);
  }

  // 手机 / 减弱动效分段跳转
  const onMobileClick = (event: Event) => {
    const btn = event.currentTarget as HTMLButtonElement;
    const id = btn.dataset.mobileSegment;
    const seg = segments.find((item) => item.id === id);
    if (!seg || isDesktopSticky) return;
    viewport.scrollTo({
      left: Math.max(0, seg.startX - 16),
      behavior: reducedMql.matches ? "auto" : "smooth",
    });
  };

  for (const btn of mobileButtons) {
    btn.addEventListener("click", onMobileClick);
  }

  // 人像指向与键盘聚焦
  const figureCleanups: (() => void)[] = [];
  for (const link of figureLinks) {
    const onEnter = () => showPopoverFor(link);
    const onLeave = () => hidePopover(link);
    const onFocus = () => {
      if (isDesktopSticky) {
        const li = link.closest("li");
        if (li) {
          const targetP = targetProgressForElement(
            li.offsetLeft,
            li.offsetWidth,
            currentTranslateX,
            maxTranslateX,
            viewportWidth,
          );
          if (targetP !== null) {
            outerTop = computeOuterTop();
            window.scrollTo({
              top: outerTop + targetP * scrollDistance,
              behavior: reducedMql.matches ? "auto" : "smooth",
            });
          }
        }
        showPopoverFor(link);
      }
    };
    const onBlur = () => hidePopover(link);

    link.addEventListener("pointerenter", onEnter);
    link.addEventListener("pointerleave", onLeave);
    link.addEventListener("focus", onFocus);
    link.addEventListener("blur", onBlur);
    figureCleanups.push(() => {
      link.removeEventListener("pointerenter", onEnter);
      link.removeEventListener("pointerleave", onLeave);
      link.removeEventListener("focus", onFocus);
      link.removeEventListener("blur", onBlur);
    });
  }

  const onResize = () => measure();
  window.addEventListener("scroll", onWindowScroll, { passive: true });
  viewport.addEventListener("scroll", onViewportScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  desktopMql.addEventListener("change", onResize);
  reducedMql.addEventListener("change", onResize);

  const resizeObserver =
    "ResizeObserver" in window ? new ResizeObserver(() => measure()) : null;
  resizeObserver?.observe(track);

  measure();
  applyMobileInitialQuery();
  revealVisibleFigures();

  return () => {
    if (scrollRafId !== 0) cancelAnimationFrame(scrollRafId);
    revealObserver?.disconnect();
    resizeObserver?.disconnect();
    window.removeEventListener("scroll", onWindowScroll);
    viewport.removeEventListener("scroll", onViewportScroll);
    window.removeEventListener("resize", onResize);
    desktopMql.removeEventListener("change", onResize);
    reducedMql.removeEventListener("change", onResize);
    for (const btn of rulerButtons) {
      btn.removeEventListener("click", onRulerClick);
    }
    for (const btn of mobileButtons) {
      btn.removeEventListener("click", onMobileClick);
    }
    for (const cleanup of figureCleanups) cleanup();
    mist?.destroy();
  };
}
