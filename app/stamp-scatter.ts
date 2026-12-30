export type Impression = { id: number; x: number; y: number; angle: number };

export function tilt() {
  return (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 10);
}

// The original seal and 24 impressions make a full sheet of 25.
export function scatter(seal: HTMLButtonElement, marks: Impression[]) {
  const paper = seal.offsetParent!.getBoundingClientRect();
  const button = seal.getBoundingClientRect();
  const size = seal.offsetWidth;
  const inset = size * 0.6; // Leave room for the rotated corners.
  const top = Math.max(0, -paper.top);
  const bottom = Math.min(paper.height, window.innerHeight - paper.top);
  const occupied = marks.map(mark => ({ x: mark.x * paper.width / 100, y: mark.y }));
  occupied.push({
    x: button.left - paper.left + button.width / 2,
    y: button.top - paper.top + button.height / 2,
  });

  const burst: Impression[] = [];
  const lastId = marks.at(-1)?.id ?? 0;
  for (let i = 0; i < 24; i++) {
    // Prefer open space, but allow overlap as the page fills up.
    let best = { x: 0, y: 0 };
    let clearance = -1;
    for (let attempt = 0; attempt < 24; attempt++) {
      const x = inset + Math.random() * (paper.width - 2 * inset);
      const y = top + inset + Math.random() * (bottom - top - 2 * inset);
      const nearest = Math.min(...occupied.map(p => Math.hypot(p.x - x, p.y - y)));
      if (nearest > clearance) {
        best = { x, y };
        clearance = nearest;
      }
    }
    occupied.push(best);
    burst.push({ id: lastId + i + 1, x: best.x / paper.width * 100, y: best.y, angle: tilt() });
  }
  return burst;
}
