import { sealSrc } from "@/lib/seal-src";
import { StampBurst } from "./stamp-burst";

export const metadata = { title: "404 · Matthew Lee" };

export default function NotFound() {
  return <StampBurst src={sealSrc} />;
}
