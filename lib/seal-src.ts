import { readFileSync } from "node:fs";
import { join } from "node:path";

// Embed the same small SVG in both static pages, including the stamp's ink mask.
const svg = readFileSync(join(process.cwd(), "public/white-name-stamp.svg"));
export const sealSrc = `data:image/svg+xml;base64,${svg.toString("base64")}`;
