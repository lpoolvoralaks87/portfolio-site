"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

export type CollagePhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Small caption shown with the photo when it is opened. Leave "" for none. */
  caption: string;
};

/**
 * Where each print sits on the "table", as percentages of the scrapbook area
 * (which keeps a fixed shape, so everything scales together). Index lines up
 * with the photo order. They overlap on purpose.
 */
const LAYOUT = [
  { left: 0, top: 3.5, width: 57.7, rotate: -4, z: 1 },
  { left: 75.4, top: 1.75, width: 22.7, rotate: 4, z: 2 },
  { left: 23.1, top: 33.3, width: 42.3, rotate: 3, z: 3 },
  { left: 50.4, top: 60.5, width: 45.2, rotate: -3, z: 4 },
];
const TAPES = ["bg-[#C1362B]/30", "bg-[#D8B98A]/70", "bg-[#D8B98A]/70", "bg-[#C1362B]/30"];
const TAPE_EDGE =
  "[clip-path:polygon(0_0,100%_0,96%_25%,100%_50%,96%_75%,100%_100%,0_100%,4%_75%,0_50%,4%_25%)]";

/**
 * A scrapbook page: prints overlapping each other, each a little crooked. They
 * lift to the top and straighten on hover; click one to see it in full.
 */
export default function PhotoCollage({ photos }: { photos: CollagePhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(null);
    setTimeout(() => lastTrigger.current?.focus(), 0);
  }, []);
  const step = useCallback(
    (dir: 1 | -1) => {
      setOpen((i) => (i === null ? i : (i + dir + photos.length) % photos.length));
    },
    [photos.length],
  );

  return (
    <>
      <div className="relative mx-auto aspect-[520/570] w-full max-w-[520px] lg:ml-auto lg:mr-10">
        {photos.map((photo, i) => {
          const l = LAYOUT[i % LAYOUT.length];
          return (
            <button
              key={photo.src}
              type="button"
              aria-haspopup="dialog"
              aria-label={`Open photo: ${photo.alt}`}
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setOpen(i);
              }}
              className="group absolute cursor-zoom-in outline-none hover:!z-30 focus-visible:!z-30"
              style={{
                left: `${l.left}%`,
                top: `${l.top}%`,
                width: `${l.width}%`,
                zIndex: l.z,
                ["--r" as string]: `${l.rotate}deg`,
              }}
            >
              <span
                className="relative block bg-[#FBF9F5] p-1.5 pb-2 shadow-[0_6px_16px_-5px_rgba(23,20,18,0.35)] transition-[transform,translate,rotate,box-shadow] duration-300 ease-out [rotate:var(--r)] group-hover:-translate-y-2 group-hover:scale-[1.06] group-hover:[rotate:0deg] group-hover:shadow-[0_20px_34px_-10px_rgba(23,20,18,0.45)] group-focus-visible:ring-2 group-focus-visible:ring-[#C1362B] motion-reduce:transition-none sm:p-2 sm:pb-3"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -top-2.5 left-1/2 z-10 h-4 w-11 -translate-x-1/2 sm:h-5 sm:w-14 ${
                    i % 2 === 0 ? "-rotate-3" : "rotate-3"
                  } ${TAPES[i % TAPES.length]} ${TAPE_EDGE}`}
                />
                <Image
                  src={photo.src}
                  alt=""
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 1024px) 300px, 60vw"
                  className="block h-auto w-full border border-[#171412]/10"
                />
                {photo.caption && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1.5 bottom-2 flex items-end bg-gradient-to-t from-[#171412]/85 via-[#171412]/55 to-transparent px-2 pb-2 pt-10 font-mono text-[8px] uppercase leading-snug tracking-[0.08em] text-[#fbf9f5] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 sm:inset-x-2 sm:bottom-3 sm:text-[10px] sm:tracking-[0.1em]"
                  >
                    {photo.caption}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {open !== null && (
        <PhotoLightbox
          photo={photos[open]}
          position={open + 1}
          total={photos.length}
          onClose={close}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </>
  );
}

type LightboxProps = {
  photo: CollagePhoto;
  position: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

function PhotoLightbox({ photo, position, total, onClose, onPrev, onNext }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.alt}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8"
    >
      <div
        className="lightbox-fade absolute inset-0 bg-[#171412]/60 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div className="lightbox-in relative z-10 flex max-h-[94vh] max-w-full flex-col items-center">
        <div className="relative -rotate-1 bg-[#FBF9F5] p-3 pb-4 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.65)] sm:p-4 sm:pb-5">
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-[#D8B98A]/70"
          />
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 1024px) 700px, 90vw"
            className="lightbox-text block h-auto max-h-[68vh] w-auto max-w-[min(86vw,760px)] border border-[#171412]/10"
          />
          {photo.caption && (
            <p className="mt-3 max-w-[min(86vw,760px)] font-mono text-[11px] uppercase tracking-[0.12em] text-[#171412]/65">
              {photo.caption}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em] text-[#fbf9f5]/85">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous photo"
            className="transition-colors hover:text-[#fff]"
          >
            ← Prev
          </button>
          <span className="text-[#fbf9f5]/50">
            {position} / {total}
          </span>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next photo"
            className="transition-colors hover:text-[#fff]"
          >
            Next →
          </button>
        </div>
      </div>

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-20 rounded-full border border-[#fbf9f5]/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#fbf9f5]/85 outline-none transition-colors hover:border-[#fbf9f5] hover:text-[#fff] focus-visible:ring-2 focus-visible:ring-[#C1362B] sm:right-6 sm:top-6"
      >
        Close ✕
      </button>
    </div>
  );
}
