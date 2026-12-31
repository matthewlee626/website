import type { Map } from "maplibre-gl";
import styles from "./map.module.css";

type Box = { left: number; top: number; right: number; bottom: number };
const overlaps = (a: Box, b: Box) =>
  a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

// Try the closest clear side first. For crowded sections, allow a short leader back to the pin.
function positionLabel(view: Box, occupied: Box[], text: Box[], pin: DOMRect, width: number, height: number, priority: boolean) {
  const x = pin.left + pin.width / 2;
  const y = pin.top + pin.height / 2;
  const radius = pin.width / 2;
  for (const distance of priority ? [5, 20, 38, 56] : [5]) {
    const gap = radius + distance;
    const offsets = [
      [gap, -height / 2], [-width - gap, -height / 2],
      [-width / 2, -height - gap], [-width / 2, gap],
      [gap, -height - gap], [-width - gap, -height - gap],
      [gap, gap], [-width - gap, gap],
    ];
    if (distance > 5) {
      for (const side of [-1, 1]) {
        offsets.push([side * gap - width / 2, -height - gap], [side * gap - width / 2, gap]);
      }
    }
    for (const [dx, dy] of offsets) {
      const left = clamp(x + dx, view.left + 8, view.right - width - 8);
      const top = clamp(y + dy, view.top + 8, view.bottom - height - 8);
      const box = { left, top, right: left + width, bottom: top + height };
      if (occupied.some(other => overlaps(box, other))) continue;
      const endX = clamp(x, left, box.right);
      const endY = clamp(y, top, box.bottom);
      const length = Math.hypot(endX - x, endY - y) - radius;
      if (length > 62) continue;
      // Reserve the connector too, so a later label cannot cover it or vice versa.
      const line: Box[] = [];
      if (length > 8) {
        for (let d = radius + 4; d < length + radius; d += 4) {
          const px = x + (endX - x) * d / (length + radius);
          const py = y + (endY - y) * d / (length + radius);
          line.push({ left: px, top: py, right: px, bottom: py });
        }
        if (line.some(point => text.some(other => overlaps(point, other)))) continue;
      }
      occupied.push(box, ...line);
      text.push(box);
      return {
        offset: `translate(${Math.round(left - x)}px, ${Math.round(top - y)}px)`,
        leader: `translate(${endX - left}px, ${endY - top}px) rotate(${Math.atan2(y - endY, x - endX)}rad)`,
        length,
      };
    }
  }
}

// Labels are children of their pins, so they move with the map and share the same click target.
export function placePinLabels(map: Map, areas: string[]) {
  const container = map.getContainer();
  const labels = Array.from(container.querySelectorAll<HTMLElement>(`.${styles.placeLabel}`));
  const layout = () => {
    const viewport = container.getBoundingClientRect();
    const obstacles = container.querySelectorAll<HTMLElement>(
      `.${styles.routeLabel}, .${styles.pinLabel}:not(.${styles.placeLabel}), .maplibregl-ctrl`
    );
    const text: Box[] = Array.from(obstacles, el => el.getBoundingClientRect()).filter(box => box.width && overlaps(box, viewport));
    const picker = container.parentElement?.querySelector(`.${styles.pickerButton}`);
    if (picker) text.push(picker.getBoundingClientRect());
    const pins = labels.map(label => {
      const pin = label.parentElement!.getBoundingClientRect();
      const priority = areas.includes(label.dataset.area!);
      return { label, pin, priority, width: label.offsetWidth, height: label.offsetHeight };
    }).sort((a, b) => Number(b.priority) - Number(a.priority));

    const occupied = [...text, ...Array.from(container.querySelectorAll<HTMLElement>(`.${styles.placeMarker}`),
      el => el.getBoundingClientRect()).filter(pin => overlaps(pin, viewport))];
    const hasSection = pins.some(({ pin, priority }) => priority && overlaps(pin, viewport));
    const nearby = map.getZoom() >= (hasSection ? 11.5 : 10.5);
    for (const { label, pin, priority, width, height } of pins) {
      const x = pin.left + pin.width / 2;
      const y = pin.top + pin.height / 2;
      if ((!priority && !nearby) || x < viewport.left || x > viewport.right || y < viewport.top || y > viewport.bottom) {
        label.removeAttribute("data-placed");
        continue;
      }

      const position = positionLabel(viewport, occupied, text, pin, width, height, priority);
      label.toggleAttribute("data-placed", !!position);
      if (!position) continue;
      label.style.setProperty("--pin-offset", position.offset);
      label.style.setProperty("--leader", position.leader);
      label.style.setProperty("--leader-width", position.length > 8 ? position.length + "px" : "0px");
    }
  };

  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(layout);
  };
  if (!map.isMoving()) schedule();
  map.on("moveend", schedule);
  map.on("resize", schedule);
  document.fonts.addEventListener("loadingdone", schedule);
  return () => {
    cancelAnimationFrame(frame);
    map.off("moveend", schedule);
    map.off("resize", schedule);
    document.fonts.removeEventListener("loadingdone", schedule);
    for (const label of labels) label.removeAttribute("data-placed");
  };
}
