/**
 * 逛寺观页：IntersectionObserver 同步平面图高亮、手机吸顶殿名条，以及平滑跳转。
 */
export function initTemplePlanSync() {
  const hallCards = Array.from(
    document.querySelectorAll<HTMLElement>("[data-hall-card]"),
  );
  const planLinks = Array.from(
    document.querySelectorAll<Element>("[data-plan-hall]"),
  );
  const strip = document.querySelector<HTMLElement>("[data-mobile-strip]");
  const stripLinks = Array.from(
    strip?.querySelectorAll<HTMLAnchorElement>("[data-strip-target]") ?? [],
  );

  if (hallCards.length === 0 || planLinks.length === 0) return;

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const validIds = new Set(
    hallCards
      .map((card) => card.dataset.hallCard)
      .filter((id): id is string => Boolean(id)),
  );
  const hashId = window.location.hash.slice(1);
  let currentId = validIds.has(hashId)
    ? hashId
    : (hallCards[0].dataset.hallCard ?? "");

  const setActive = (hallId: string) => {
    if (!hallId) return;
    currentId = hallId;

    for (const link of planLinks) {
      const active = link.getAttribute("data-plan-hall") === hallId;
      link.setAttribute("data-active", active ? "true" : "false");
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }

    for (const link of stripLinks) {
      const active = link.dataset.stripTarget === hallId;
      link.dataset.active = active ? "true" : "false";
      if (active) {
        link.setAttribute("aria-current", "location");
        if (strip?.clientWidth) {
          const left = strip.getBoundingClientRect().left + strip.clientLeft;
          const right = left + strip.clientWidth;
          const linkRect = link.getBoundingClientRect();
          if (linkRect.left < left) {
            strip.scrollLeft += linkRect.left - left;
          } else if (linkRect.right > right) {
            strip.scrollLeft += linkRect.right - right;
          }
        }
      } else {
        link.removeAttribute("aria-current");
      }
    }
  };

  const scrollToTarget = (targetId: string, event: Event) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    if (target.dataset.hallCard) {
      setActive(target.dataset.hallCard);
    }
    window.history.replaceState(null, "", `#${targetId}`);
  };

  for (const link of planLinks) {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("data-plan-hall");
      if (targetId) scrollToTarget(targetId, event);
    });
  }

  for (const link of stripLinks) {
    link.addEventListener("click", (event) => {
      const targetId = link.dataset.stripTarget;
      if (targetId) scrollToTarget(targetId, event);
    });
  }

  // 顶部避开手机的殿名条。按殿卡的底边判定，详注展开后也能跟随。
  const observer = new IntersectionObserver(
    () => {
      const current =
        hallCards.find((card) => card.getBoundingClientRect().bottom > 96) ??
        hallCards.at(-1);
      const id = current?.dataset.hallCard;
      if (id && id !== currentId) setActive(id);
    },
    { rootMargin: "-96px 0px 0px" },
  );

  for (const card of hallCards) {
    observer.observe(card);
  }

  setActive(currentId);
}
