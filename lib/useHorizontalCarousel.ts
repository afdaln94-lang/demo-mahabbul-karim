"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface ScrollSnapChangeEvent extends Event {
  snapTargetInline?: Element | null;
}

export function useHorizontalCarousel(
  itemCount: number,
  prefersReduced: boolean | null
) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const updateScrollBounds = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const { scrollLeft, clientWidth, scrollWidth } = scroller;
    const maxScroll = scrollWidth - clientWidth;
    setCanScrollPrev(scrollLeft > 4);
    setCanScrollNext(maxScroll > 4 && scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    updateScrollBounds();
    const rafId = window.requestAnimationFrame(updateScrollBounds);

    scroller.addEventListener("scroll", updateScrollBounds, { passive: true });
    window.addEventListener("resize", updateScrollBounds, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      scroller.removeEventListener("scroll", updateScrollBounds);
      window.removeEventListener("resize", updateScrollBounds);
    };
  }, [itemCount, updateScrollBounds]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || itemCount <= 1) return;

    const nodes = cardRefs.current.slice(0, itemCount);

    if ("onscrollsnapchange" in HTMLElement.prototype) {
      const onSnapChange = (event: Event) => {
        const target = (event as ScrollSnapChangeEvent).snapTargetInline;
        if (!target) return;
        const idx = nodes.findIndex((el) => el === target);
        if (idx >= 0) setActiveIndex(idx);
        updateScrollBounds();
      };

      scroller.addEventListener("scrollsnapchange", onSnapChange);
      return () => {
        scroller.removeEventListener("scrollsnapchange", onSnapChange);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            const idx = nodes.findIndex((el) => el === entry.target);
            if (idx >= 0) {
              bestRatio = entry.intersectionRatio;
              bestIdx = idx;
            }
          }
        }
        if (bestIdx >= 0) setActiveIndex(bestIdx);
      },
      {
        root: scroller,
        threshold: [0.55, 0.75],
      }
    );

    nodes.forEach((node) => {
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [itemCount, updateScrollBounds]);

  useEffect(() => {
    if (activeIndex >= itemCount && itemCount > 0) {
      setActiveIndex(0);
    }
  }, [itemCount, activeIndex]);

  const scrollByCard = useCallback(
    (direction: "prev" | "next") => {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const firstCard = cardRefs.current[0];
      const step = (firstCard?.offsetWidth ?? 340) + 24;
      scroller.scrollBy({
        left: direction === "next" ? step : -step,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    },
    [prefersReduced]
  );

  const scrollToIndex = useCallback(
    (index: number) => {
      const target = cardRefs.current[index];
      if (!target) return;
      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
      setActiveIndex(index);
    },
    [prefersReduced]
  );

  return {
    activeIndex,
    canScrollPrev,
    canScrollNext,
    scrollerRef,
    cardRefs,
    scrollByCard,
    scrollToIndex,
  };
}
