import { useEffect, useRef, useState, type HTMLAttributes, type CSSProperties } from "react";

const HOLD_MS = 500;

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

  function cancel() {
    if (!press.current) return;
    window.clearTimeout(press.current.timer);
    press.current = null;
    suppressClick.current = true;
    setHolding(false);
  }

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") cancel();
    }
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("keydown", escape);
      if (press.current) window.clearTimeout(press.current.timer);
    };
  }, []);

  function start(button: HTMLElement, id: Press["id"], x = 0, y = 0) {
    suppressClick.current = false;
    setHolding(true);
    const timer = window.setTimeout(() => {
      if (!press.current) return;
      suppressClick.current = true;
      // The first touch on a page may only grant vibration permission on release.
      press.current.retryHaptic = navigator.vibrate?.(20) === false;
      onHold(button);
      setHolding(false);
    }, HOLD_MS);
    press.current = { id, x, y, timer, retryHaptic: false };
  }

  function finish() {
    if (!press.current) return;
    window.clearTimeout(press.current.timer);
    if (press.current.retryHaptic) navigator.vibrate?.(20);
    press.current = null;
    setHolding(false);
  }

  function onToggle() {
    if (!suppressClick.current) onTap();
    suppressClick.current = false;
  }

  const handlers: HTMLAttributes<HTMLElement> = {
    style: { "--hold-duration": `${HOLD_MS}ms` } as CSSProperties,
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0 || press.current) return;
      // Keep the native switch as the touch target through release on iOS.
      if (event.target instanceof Element) event.target.setPointerCapture(event.pointerId);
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
  return { handlers: { ...handlers, "data-holding": holding }, onToggle };
}
