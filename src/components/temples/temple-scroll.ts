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

    const card = hallCards.find((el) => el.dataset.hallCard === hallId);
    const stripTarget =
      card?.dataset.hallSection === "side" ? "side-halls" : hallId;

    for (const link of stripLinks) {
      const active = link.dataset.stripTarget === stripTarget;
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
    } else if (targetId === "side-halls") {
      const firstSide = hallCards.find(
        (el) => el.dataset.hallSection === "side",
      );
      if (firstSide?.dataset.hallCard) setActive(firstSide.dataset.hallCard);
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

  const visibleSet = new Set<HTMLElement>();
  const pickTopmostVisible = () => {
    if (visibleSet.size === 0) return;
    let chosen: HTMLElement | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    const anchorY = window.innerHeight * 0.22;
    for (const el of visibleSet) {
      const rect = el.getBoundingClientRect();
      const distance = Math.abs(rect.top - anchorY);
      if (distance < bestDistance) {
        bestDistance = distance;
        chosen = el;
      }
    }
    if (chosen?.dataset.hallCard && chosen.dataset.hallCard !== currentId) {
      setActive(chosen.dataset.hallCard);
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) visibleSet.add(el);
        else visibleSet.delete(el);
      }
      pickTopmostVisible();
    },
    {
      rootMargin: "-12% 0px -55% 0px",
      threshold: [0, 0.25, 0.5],
    },
  );

  for (const card of hallCards) {
    observer.observe(card);
  }

  setActive(currentId);
}
