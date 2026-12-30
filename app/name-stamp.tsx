"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { INK_SIZE, makeStencil, printInk } from "./stamp-ink";
import styles from "./name-stamp.module.css";

type Impression = { id: number; x: number; y: number; angle: number };

// Touch WebKit provides a system tick when a tap toggles a native switch.
const subscribe = () => () => {};
const supportsTouchSwitch = () =>
  navigator.maxTouchPoints > 0 && !navigator.vibrate && "switch" in HTMLInputElement.prototype;

function tilt() {
  return (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 10);
}

function InkPrint({ stencil }: { stencil: Uint8ClampedArray }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (canvas.current) printInk(canvas.current, stencil);
  }, [stencil]);
  return <canvas ref={canvas} width={INK_SIZE} height={INK_SIZE} />;
}

export function NameStamp({ src }: { src: string }) {
  const [mode, setMode] = useState<"off" | "active" | "clearing">("off");
  const [marks, setMarks] = useState<Impression[]>([]);
  const [angle, setAngle] = useState(-7);
  const cursor = useRef<HTMLSpanElement>(null);
  const seal = useRef<HTMLImageElement>(null);
  const [stencil, setStencil] = useState<Uint8ClampedArray | null>(null);
  const active = mode === "active";
  const nativeSwitch = useSyncExternalStore(subscribe, supportsTouchSwitch, () => false);
  const Seal = nativeSwitch ? "span" : "button";
  const Paper = nativeSwitch ? "label" : "div";

  useEffect(() => {
    if (!active) return;
    function clear(event: KeyboardEvent) {
      if (event.key === "Escape") setMode("clearing");
    }
    window.addEventListener("keydown", clear);
    return () => window.removeEventListener("keydown", clear);
  }, [active]);

  function toggle() {
    navigator.vibrate?.(10);
    if (active) {
      setMode("clearing");
    } else {
      if (!stencil && seal.current) setStencil(makeStencil(seal.current));
      setMarks([]);
      setAngle(tilt());
      setMode("active");
    }
  }

  function stamp(event: MouseEvent<HTMLElement>) {
    // Ignore the extra click that bubbles from the label's switch.
    if (event.target instanceof HTMLInputElement) return;
    navigator.vibrate?.(10);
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
    <>
      <Seal
        className={styles.seal}
        data-mode={mode}
        {...(nativeSwitch ? {} : {
          type: "button" as const, "aria-pressed": active, "aria-label": "Stamp mode", onClick: toggle,
        })}
        onAnimationEnd={() => {
          if (mode === "clearing") {
            setMarks([]);
            setMode("off");
          }
        }}
      >
        {nativeSwitch && (
          <input
            type="checkbox"
            role="switch"
            {...{ switch: "" }}
            aria-label="Stamp mode"
            checked={active}
            onChange={toggle}
          />
        )}
        <Image
          ref={seal}
          src={src}
          alt={nativeSwitch ? "" : "stamp of my name"}
          width={68}
          height={68}
          loading="eager"
          decoding="sync"
        />
      </Seal>
      {mode !== "off" && (
        <Paper
          className={styles.paper}
          data-mode={mode}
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
          {nativeSwitch && <input type="checkbox" {...{ switch: "" }} tabIndex={-1} />}
          {marks.map((mark, i) => (
            <span
              key={mark.id}
              className={styles.impression}
              style={{
                left: `${mark.x}%`, top: mark.y, rotate: `${mark.angle}deg`,
                animationDelay: active ? undefined : `${Math.min(8, marks.length - 1 - i) * 10}ms`,
              }}
            >
              {stencil && <InkPrint stencil={stencil} />}
            </span>
          ))}
          {active && <span ref={cursor} hidden className={styles.cursor} style={{ rotate: `${angle}deg` }} />}
        </Paper>
      )}
    </>
  );
}
