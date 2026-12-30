"use client";
import { useState, useEffect, useRef, type ReactNode } from "react";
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
  const pauseUntil = useRef(0);
  const readingArea = useRef("");
  function selectLocation(id: string) {
    // A scroll frame from bringing the clicked name into view can still be pending.
    pauseUntil.current = Date.now() + 250;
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
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "center",
    });
  }
  useEffect(() => {
    let frame = 0;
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
      if (!current && readingArea.current !== config.routeGroup?.id) return;
      const nextArea = current?.dataset.mapArea ?? "all";
      // Track the section reached by a pin jump without letting the scroll undo the selection.
      if (Date.now() < pauseUntil.current) {
        pauseUntil.current = Date.now() + 150;
        readingArea.current = nextArea;
        return;
      }
      if (readingArea.current !== nextArea) {
        readingArea.current = nextArea;
        setLocationId("");
        setArea(nextArea);
      }
    };
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(followReading); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    followReading();
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [config.routeGroup]);
  return <PageLayout>
    <article className={styles.reader}>
      <div className={styles.intro}>{header}</div>
      <div className={styles.mapPane}><TravelMap config={config} embedded area={area} locationId={locationId} onPlaceSelect={selectFromMap} /></div>
      <div ref={notes} className={styles.notes}>
        {/* The render prop passes selectLocation to click handlers; it does not call it during render. */}
        {/* eslint-disable-next-line react-hooks/refs */}
        {children(selectLocation, locationId)}
      </div>
    </article>
  </PageLayout>;
}
