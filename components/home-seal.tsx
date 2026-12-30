import Image from "next/image";
import Link from "next/link";
import { sealSrc } from "@/lib/seal-src";

export function HomeSeal() {
  return (
    <Link href="/" className="block w-14 shrink-0 hover:opacity-80 sm:w-[68px]">
      <Image src={sealSrc} alt="home" width={68} height={68} loading="eager" decoding="sync" />
    </Link>
  );
}
