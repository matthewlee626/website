"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import styles from "./name-stamp.module.css";

type Impression = { id: number; x: number; y: number; angle: number };

function tilt() {
  return (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 10);
}

function InkLayer({ onClear }: { onClear: () => void }) {
  const [marks, setMarks] = useState<Impression[]>([]);
  const [angle, setAngle] = useState(-7);
  const cursor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    function clear(event: KeyboardEvent) {
      if (event.key === "Escape") onClear();
    }
    window.addEventListener("keydown", clear);
    return () => window.removeEventListener("keydown", clear);
  }, [onClear]);

  function stamp(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = event.clientY - rect.top;
    setMarks(previous => [
      ...previous.slice(-99),
      { id: (previous.at(-1)?.id ?? 0) + 1, x, y, angle },
    ]);
    setAngle(tilt());
    if (cursor.current) cursor.current.hidden = true;
  }

  return (
    <div
      className={styles.paper}
      aria-hidden="true"
      onClick={stamp}
      onPointerMove={event => {
        if (!cursor.current || event.pointerType === "touch") return;
        cursor.current.hidden = false;
        cursor.current.style.translate = `${event.clientX}px ${event.clientY}px`;
      }}
      onPointerLeave={() => {
        if (cursor.current) cursor.current.hidden = true;
      }}
    >
      {marks.map(mark => (
        <span
          key={mark.id}
          className={styles.impression}
          style={{ left: `${mark.x}%`, top: mark.y, rotate: `${mark.angle}deg` }}
        />
      ))}
      <span ref={cursor} hidden className={styles.cursor} style={{ rotate: `${angle}deg` }} />
    </div>
  );
}

export function NameStamp() {
  const [active, setActive] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.seal}
        aria-pressed={active}
        aria-label="Stamp mode"
        onClick={() => setActive(!active)}
      >
        <Image src="/white-name-stamp.svg" alt="stamp of my name" width={68} height={68} priority />
      </button>
      {active && (
        <>
          <span role="status" className={styles.hint}>
            <span className="pointer-coarse:hidden">click anywhere · esc to clear</span>
            <span className="hidden pointer-coarse:inline">tap anywhere · tap seal to clear</span>
          </span>
          <InkLayer onClear={() => setActive(false)} />
        </>
      )}
    </>
  );
}
