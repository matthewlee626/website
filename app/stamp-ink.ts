// Keep the grain on the scale of paper fibres, independent of the display's pixel ratio.
export const INK_SIZE = 192;

export function makeStencil(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = INK_SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx || !image.naturalWidth) return null;
  ctx.drawImage(image, 0, 0, INK_SIZE, INK_SIZE);
  return ctx.getImageData(0, 0, INK_SIZE, INK_SIZE).data;
}

// A random, soft patch of light or heavy pressure at each grid point.
function noiseField(step: number) {
  const stride = Math.ceil(INK_SIZE / step) + 1;
  const grid = Float32Array.from({ length: stride * stride }, () => Math.random() - 0.5);
  return (x: number, y: number) => {
    const i = Math.floor(y / step) * stride + Math.floor(x / step);
    const u = (x % step) / step;
    const v = (y % step) / step;
    return (grid[i] * (1 - u) + grid[i + 1] * u) * (1 - v)
      + (grid[i + stride] * (1 - u) + grid[i + stride + 1] * u) * v;
  };
}

export function printInk(canvas: HTMLCanvasElement, stencil: Uint8ClampedArray) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = INK_SIZE;
  const print = ctx.createImageData(size, size);
  const pressure = noiseField(58);
  const grain = noiseField(3);
  const density = 0.87 + Math.random() * 0.12;
  const sample = (x: number, y: number) =>
    x < 0 || y < 0 || x >= size || y >= size ? 0 : stencil[(y * size + x) * 4 + 3] / 255;
  const jitter = (radius: number) => Math.round((Math.random() * 2 - 1) * radius);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Ink bleeds past the stroke, with occasional isolated flecks beyond its edge.
      const edge = sample(x + jitter(1), y + jitter(1));
      const coverage = Math.max(sample(x, y), edge);
      if (!coverage && (Math.random() > 0.045 || !sample(x + jitter(5), y + jitter(5)))) continue;

      const ink = density + pressure(x, y) * 0.6 + grain(x, y) * 0.85;
      const i = (y * size + x) * 4;
      print.data[i] = 255;
      print.data[i + 1] = 78 + jitter(16);
      print.data[i + 2] = 48 + jitter(12);
      // Thresholding gives dry areas torn edges and pinholes instead of a smooth fade.
      print.data[i + 3] = Math.random() < ink ? 255 * (coverage || 0.85) * ink : 0;
    }
  }
  ctx.putImageData(print, 0, 0);
}
