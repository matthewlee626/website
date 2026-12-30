import { useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type CSSProperties } from "react";

const HOLD_MS = 500;
const REPEAT_MS = 1000;

type Press = {
  id: number | "space";
  x: number;
  y: number;
  timer: number;
  retryHaptic: boolean;
};

export function useSealPress(onTap: () => void, onHold: (button: HTMLElement) => void) {
  const press = useRef<Press | null>(null);
  const suppressClick = useRef(false);
  const [holding, setHolding] = useState(false);
  const [switchAtStart, setSwitchAtStart] = useState<boolean | null>(null);
  const burst = useRef(onHold);

  // Each tick needs the impressions from the previous tick, including manual ones.
  useLayoutEffect(() => { burst.current = onHold; }, [onHold]);

  function cancel() {
    if (!press.current) return;
    window.clearTimeout(press.current.timer);
    press.current = null;
    suppressClick.current = true;
    setSwitchAtStart(null);
    setHolding(false);
  }

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") cancel();
    }
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", escape);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("keydown", escape);
      document.removeEventListener("visibilitychange", cancel);
      if (press.current) window.clearTimeout(press.current.timer);
    };
  }, []);

  function start(button: HTMLElement, id: Press["id"], x = 0, y = 0) {
    suppressClick.current = false;
    setHolding(true);
    function tick() {
      if (!press.current) return;
      press.current.timer = window.setTimeout(tick, REPEAT_MS);
      suppressClick.current = true;
      // The first touch on a page may only grant vibration permission on release.
      press.current.retryHaptic ||= navigator.vibrate?.(20) === false;
      burst.current(button);
      setHolding(false);
    }
    const timer = window.setTimeout(tick, HOLD_MS);
    press.current = { id, x, y, timer, retryHaptic: false };
  }

  function finish() {
    if (!press.current) return;
    window.clearTimeout(press.current.timer);
    if (press.current.retryHaptic) navigator.vibrate?.(20);
    press.current = null;
    setHolding(false);
    // Normally onChange releases the switch. Also handle a release without a click.
    if (switchAtStart !== null) requestAnimationFrame(() => {
      if (!press.current) setSwitchAtStart(null);
    });
  }

  function onToggle() {
    setSwitchAtStart(null);
    if (!suppressClick.current) onTap();
    suppressClick.current = false;
  }

  const handlers: HTMLAttributes<HTMLElement> = {
    style: { "--hold-duration": `${HOLD_MS}ms` } as CSSProperties,
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0 || press.current) return;
      // Changing checked in the middle of a touch stops WebKit's native switch tracking.
      if (event.target instanceof HTMLInputElement) setSwitchAtStart(event.target.checked);
      if (event.pointerType === "mouse" && event.target instanceof Element) event.target.setPointerCapture(event.pointerId);
      start(event.currentTarget, event.pointerId, event.clientX, event.clientY);
    },
    onPointerMove(event) {
      const p = press.current;
      if (p?.id === event.pointerId && Math.hypot(event.clientX - p.x, event.clientY - p.y) >= 6) cancel();
    },
    onPointerUp(event) {
      if (press.current?.id === event.pointerId) finish();
    },
    onLostPointerCapture(event) {
      if (press.current?.id === event.pointerId) cancel();
    },
    onPointerCancel: cancel,
    onContextMenu: event => event.preventDefault(),
    onKeyDown(event) {
      if (event.key === "Enter") suppressClick.current = false;
      if (event.key === " " && !event.repeat && !press.current) start(event.currentTarget, "space");
    },
    onKeyUp(event) {
      if (event.key !== " ") return;
      if (press.current?.id === "space") finish();
      if (suppressClick.current) event.preventDefault();
    },
    onBlur: cancel,
  };
  return { handlers: { ...handlers, "data-holding": holding }, onToggle, switchAtStart };
}
