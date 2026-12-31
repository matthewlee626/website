export type Impression = { id: number; x: number; y: number; angle: number };

export function tilt() {
  return (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 10);
}

// The original burst scaled from 19 prints on a phone to 30 on a laptop.
function burstSize(area: number) {
  const phone = 390 * 844;
  const laptop = 1280 * 900;
  const scale = (area - phone) / (laptop - phone);
  return Math.min(80, Math.round(19 + 11 * scale));
}

type BurstMark = Impression & { delay: number };

export function scatter(paper: DOMRect, message: DOMRect, origin: { x: number; y: number }, marks: BurstMark[]) {
  const { width, height } = paper;
  const count = burstSize(width * height);
  // Half a print plus room for its rotation.
  const margin = width < 640 ? 34 : 41;
  const occupied = marks.map(mark => ({ x: mark.x * width / 100, y: mark.y * height / 100 }));
  const lastId = marks.at(-1)?.id ?? 0;
  const burst: BurstMark[] = [];
  for (let i = 0; i < count; i++) {
    // Prefer gaps in the ink. Keep the message and the way home legible.
    let best = { x: 0, y: 0 };
    let clearance = -Infinity;
    for (let attempt = 0; attempt < 24; attempt++) {
      const x = margin + Math.random() * (width - 2 * margin);
      const y = margin + Math.random() * (height - 2 * margin);
      const dx = Math.abs(x - width / 2) - message.width / 2;
      const dy = Math.abs(y - height / 2) - message.height / 2;
      const gap = Math.max(dx, dy);
      const nearest = Math.min(gap < margin ? gap - margin : gap, ...occupied.map(p => Math.hypot(p.x - x, p.y - y)));
      if (nearest > clearance) {
        best = { x, y };
        clearance = nearest;
      }
    }
    occupied.push(best);
    const distance = Math.hypot(best.x - origin.x, best.y - origin.y);
    burst.push({
      id: lastId + i + 1, x: best.x / width * 100, y: best.y / height * 100,
      angle: tilt(), delay: 300 * distance / Math.hypot(width, height),
    });
  }
  return [...marks, ...burst].slice(-160);
}
