"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { INK_SIZE, makeStencil, printInk } from "./stamp-ink";
import { MAX_PRINTS, scatter, tilt, type Impression } from "./stamp-scatter";
import { useSealPress } from "./use-seal-press";
import styles from "./name-stamp.module.css";

// WebKit can give a native tick on a direct switch toggle. It controls the timing.
const subscribe = () => () => {};
const supportsTouchSwitch = () =>
  navigator.maxTouchPoints > 0 && !navigator.vibrate && "switch" in HTMLInputElement.prototype;
const stampLabel = { "aria-label": "Stamp mode", "aria-describedby": "stamp-instructions" };

function InkPrint({ stencil }: { stencil: Uint8ClampedArray }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (canvas.current) printInk(canvas.current, stencil);
  }, [stencil]);
  return <canvas ref={canvas} width={INK_SIZE} height={INK_SIZE} />;
}

export function NameStamp() {
  const [mode, setMode] = useState<"off" | "active" | "clearing">("off");
  const [marks, setMarks] = useState<Impression[]>([]);
  const [angle, setAngle] = useState(-7);
  const cursor = useRef<HTMLSpanElement>(null);
  const seal = useRef<HTMLImageElement>(null);
  const selectionTarget = useRef<HTMLSpanElement>(null);
  const [selectable, setSelectable] = useState(true);
  const [stencil, setStencil] = useState<Uint8ClampedArray | null>(null);
  const active = mode === "active";
  const nativeSwitch = useSyncExternalStore(subscribe, supportsTouchSwitch, () => false);
  const Seal = nativeSwitch ? "label" : "button";
  const Paper = nativeSwitch ? "label" : "div";

  useEffect(() => {
    const label = selectionTarget.current?.parentElement;
    if (!nativeSwitch || !label) return;
    // WebKit also fires selectstart between mousedown and click on a short tap.
    // Removing its text node then would swallow the switch click.
    function stopSelection(event: Event) {
      event.preventDefault();
    }
    function dismissSelection() {
      const selection = document.getSelection();
      if (!selection || selection.isCollapsed) return;
      if (label?.contains(selection.anchorNode) && label.contains(selection.focusNode)) {
        selection.removeAllRanges();
        setSelectable(false);
      }
    }
    label.addEventListener("selectstart", stopSelection);
    document.addEventListener("selectionchange", dismissSelection);
    return () => {
      label.removeEventListener("selectstart", stopSelection);
      document.removeEventListener("selectionchange", dismissSelection);
    };
  }, [nativeSwitch]);

  useEffect(() => {
    if (!active) return;
    function clear(event: KeyboardEvent) {
      if (event.key === "Escape") setMode("clearing");
    }
    window.addEventListener("keydown", clear);
    return () => window.removeEventListener("keydown", clear);
  }, [active]);

  function activate() {
    if (!stencil && seal.current) setStencil(makeStencil(seal.current));
    setAngle(tilt());
    setMode("active");
  }

  const { handlers, onToggle, switchAtStart } = useSealPress(nativeSwitch, () => {
    if (active) {
      navigator.vibrate?.(10);
      setMode("clearing");
    } else {
      setMarks([]);
      activate();
    }
  }, button => {
    if (nativeSwitch) setSelectable(false);
    setMarks(scatter(button, active ? marks : []));
    activate();
  });

  function stamp(event: MouseEvent<HTMLElement>) {
    // A label's native activation also bubbles a click from its switch.
    if (event.target instanceof HTMLInputElement) return;
    navigator.vibrate?.(10);
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = event.clientY - rect.top;
    setMarks(previous => [
      ...previous.slice(1 - MAX_PRINTS),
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
        {...handlers}
        {...(nativeSwitch ? {} : { ...stampLabel, type: "button" as const, "aria-pressed": active, onClick: onToggle })}
        onAnimationEnd={() => {
          if (mode === "clearing") {
            setMarks([]);
            setMode("off");
          }
        }}
      >
        {nativeSwitch && (
          <input
            {...stampLabel}
            type="checkbox"
            role="switch"
            {...{ switch: "" }}
            checked={switchAtStart ?? active}
            onChange={onToggle}
          />
        )}
        <Image
          ref={seal}
          src="/white-name-stamp.svg"
          alt={nativeSwitch ? "" : "stamp of my name"}
          width={68}
          height={68}
          draggable={false}
          priority
        />
        {nativeSwitch && (
          <span
            ref={selectionTarget}
            className={styles.selectionTarget}
            aria-hidden="true"
            onTouchStart={() => setSelectable(true)}
            onPointerCancel={() => setSelectable(false)}
          >
            {selectable ? "印" : null}
          </span>
        )}
      </Seal>
      <span className="sr-only" id="stamp-instructions">
        Hold the seal or Space to scatter stamps every second. Tap again or press Escape to clear.
      </span>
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
