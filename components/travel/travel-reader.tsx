"use client";
import { useCallback, useState, useEffect, useRef, type ReactNode } from "react";
import { PageLayout } from "@/components/page-layout";
import TravelMap from "./travel-map";
import type { AtlasConfig } from "./types";
import styles from "./reader.module.css";
type ReaderProps = {
  config: AtlasConfig;
  header: ReactNode;
  children: (selectLocation: (id: string) => void, locationId: string) => ReactNode;
};

export default function TravelReader({ config, header, children }: ReaderProps) {
  const [area, setArea] = useState("");
  const [locationId, setLocationId] = useState("");
  const notes = useRef<HTMLDivElement>(null);
  const jumpTimer = useRef(0);
  const lastY = useRef(0);
  const jumpStartY = useRef(0);
  // A manual selection temporarily takes the place of the current reading area.
  const readingArea = useRef<string | null>("");
  const finishJump = useCallback(() => {
    window.clearTimeout(jumpTimer.current);
    jumpTimer.current = 0;
  }, []);
  const trackJump = useCallback(() => {
    // A jump to an already centered note may never emit scrollend.
    window.clearTimeout(jumpTimer.current);
    jumpTimer.current = window.setTimeout(finishJump, 250);
  }, [finishJump]);

  function selectLocation(id: string) {
    finishJump();
    lastY.current = window.scrollY;
    readingArea.current = null;
    setArea("");
    setLocationId(id);
  }
  function selectFromMap(id: string) {
    selectLocation(id);
    if (!id || !notes.current) return;
    const entry = notes.current.querySelector(`[data-map-location="${id}"]`)
      ?? notes.current.querySelector(`[data-inline-location="${id}"], [data-route="${id}"]`);
    if (!entry) return;
    // Center the name even when the rest of its note is taller than the mobile reading pane.
    const target = entry.querySelector(":scope > button") ?? entry;
    jumpStartY.current = window.scrollY;
    trackJump();
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "center",
    });
  }
  useEffect(() => {
    const followReading = () => {
      if (!notes.current) return;
      const anchor = window.innerWidth <= 760 ? window.innerHeight * .42 + 100 : window.innerHeight * .32;
      const targets = Array.from(notes.current.querySelectorAll<HTMLElement>("[data-map-area]"));
      let current: HTMLElement | undefined;
      for (const target of targets) {
        if (target.getBoundingClientRect().top <= anchor) current = target;
        else break;
      }
      // A short final section may never reach the reading position on tall screens.
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
        current = targets.at(-1);
      }
      if (!current && readingArea.current === "") return;
      const nextArea = current?.dataset.mapArea ?? "all";
      if (readingArea.current !== nextArea) {
        readingArea.current = nextArea;
        setLocationId("");
        setArea(nextArea);
      }
    };
    const onScroll = () => {
      if (lastY.current === window.scrollY) return;
      lastY.current = window.scrollY;
      // Keep a pin selected during its own jump, even across several sections.
      if (jumpTimer.current) return trackJump();
      if (config.showPlacePicker && document.querySelector("#place-picker:popover-open")) return;
      followReading();
    };
    const onResize = () => {
      if (readingArea.current) followReading();
    };
    const interrupt = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) finishJump();
    };
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    window.addEventListener("scroll", onScroll, options);
    window.addEventListener("resize", onResize, options);
    window.addEventListener("scrollend", () => {
      // Focusing a pin can finish an earlier scroll before the jump's first frame.
      if (window.scrollY !== jumpStartY.current) finishJump();
    }, options);
    window.addEventListener("wheel", finishJump, options);
    window.addEventListener("touchmove", finishJump, options);
    window.addEventListener("keydown", interrupt, options);
    followReading();
    return () => {
      controller.abort();
      finishJump();
    };
  }, [config.showPlacePicker, finishJump, trackJump]);
  return <PageLayout>
    <article className={styles.reader}>
      <div className={styles.intro}>{header}</div>
      <div className={styles.mapPane}><TravelMap config={config} area={area} locationId={locationId} onPlaceSelect={selectFromMap} /></div>
      <div ref={notes} className={styles.notes}>
        {/* The render prop passes selectLocation to click handlers; it does not call it during render. */}
        {/* eslint-disable-next-line react-hooks/refs */}
        {children(selectLocation, locationId)}
      </div>
    </article>
  </PageLayout>;
}
