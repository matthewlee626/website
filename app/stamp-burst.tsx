"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { InkPrint } from "./name-stamp";
import styles from "./name-stamp.module.css";
import { makeStencil } from "./stamp-ink";
import { scatter } from "./stamp-scatter";

export function StampBurst({ src }: { src: string }) {
  const seal = useRef<HTMLImageElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const [stencil, setStencil] = useState<Uint8ClampedArray | null>(null);
  const [marks, setMarks] = useState<ReturnType<typeof scatter>>([]);

  useEffect(() => {
    function clear(event: KeyboardEvent) {
      if (event.key === "Escape") setMarks([]);
    }
    window.addEventListener("keydown", clear);
    return () => window.removeEventListener("keydown", clear);
  }, []);

  function burst(event: MouseEvent<HTMLButtonElement>) {
    if (!seal.current || !message.current) return;
    if (!stencil) setStencil(makeStencil(seal.current));
    const paper = event.currentTarget.getBoundingClientRect();
    const origin = event.detail === 0
      ? { x: paper.width / 2, y: paper.height / 2 }
      : { x: event.clientX - paper.left, y: event.clientY - paper.top };
    navigator.vibrate?.(20);
    setMarks(scatter(paper, message.current.getBoundingClientRect(), origin, marks));
  }

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-clip px-6 py-8 lowercase">
      <button type="button" aria-label="Scatter stamps" onClick={burst}
        className={`${styles.burst} absolute inset-0 h-full w-full cursor-pointer touch-manipulation focus-visible:-outline-offset-4`}>
        {marks.map(mark => (
          <span key={mark.id} aria-hidden="true" className={styles.impression} style={{
            left: `${mark.x}%`, top: `${mark.y}%`, rotate: `${mark.angle}deg`,
            animationDelay: `${mark.delay}ms`,
          }}>
            {stencil && <InkPrint stencil={stencil} />}
          </span>
        ))}
      </button>
      <div ref={message} className="pointer-events-none relative flex select-none flex-col items-center">
        <h1 aria-label="404" className="flex items-center gap-2 text-[6rem] font-extrabold leading-none sm:text-[8rem]">
          4<Image key={marks.at(-1)?.id} ref={seal} src={src} alt="" width={88} height={88} loading="eager" decoding="sync"
            className={`size-16 sm:size-[5.5rem] ${marks.length ? styles.burstSeal : ""}`} />4
        </h1>
        <p className="mt-4 text-xl font-extrabold tracking-tight">a dead end!</p>
        <Link href="/" className="pointer-events-auto mt-2 flex min-h-11 items-center gap-[7px] px-2 text-link underline-offset-4 hover:underline">
          home <Image src="/arrow-up-right.svg" width={16} height={16} alt="" />
        </Link>
      </div>
    </main>
  );
}
