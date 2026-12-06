"use client";

import Image from "next/image";

export type CollagePhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Small handwritten-style caption under the photo. Leave "" for none. */
  caption: string;
  /** Which of the two columns it sits in (defaults to alternating). */
  column?: 0 | 1;
  /** Width within its column, e.g. "78%". Handy for tall photos like the photo strip. */
  displayWidth?: string;
};

// Slightly crooked, like prints stuck on a wall. Index lines up with the photo order.
const TILTS = ["-rotate-2", "rotate-[2.5deg]", "rotate-[1.5deg]", "-rotate-[2.5deg]"];
const TAPES = ["bg-[#C1362B]/30", "bg-[#D8B98A]/70", "bg-[#D8B98A]/70", "bg-[#C1362B]/30"];
const TAPE_EDGE =
  "[clip-path:polygon(0_0,100%_0,96%_25%,100%_50%,96%_75%,100%_100%,0_100%,4%_75%,0_50%,4%_25%)]";

/**
 * A few taped-up prints that sit next to the About text. They straighten and
 * lift when you hover, like picking one up off the wall.
 */
export default function PhotoCollage({ photos }: { photos: CollagePhoto[] }) {
  // two columns, the right one dropped a little so the edges are staggered
  const columns: CollagePhoto[][] = [[], []];
  const order: number[][] = [[], []];
  photos.forEach((p, i) => {
    const col = p.column ?? i % 2;
    columns[col].push(p);
    order[col].push(i);
  });

  return (
    <div className="grid w-full max-w-[520px] grid-cols-2 gap-x-5 gap-y-0 sm:gap-x-8 lg:ml-auto">
      {columns.map((col, c) => (
        <div key={c} className={`flex flex-col gap-8 sm:gap-10 ${c === 1 ? "mt-10 sm:mt-14" : ""}`}>
          {col.map((photo, j) => {
            const i = order[c][j];
            return (
              <figure
                key={photo.src}
                style={photo.displayWidth ? { width: photo.displayWidth } : undefined}
                className={`group relative ${photo.displayWidth ? "self-center" : ""} bg-[#FBF9F5] p-2 pb-3 shadow-[0_8px_20px_-6px_rgba(23,20,18,0.28)] transition-[transform,translate,rotate,box-shadow] duration-300 ease-out hover:z-10 hover:-translate-y-1.5 hover:rotate-0 hover:scale-[1.03] hover:shadow-[0_18px_30px_-10px_rgba(23,20,18,0.38)] motion-reduce:transition-none sm:p-2.5 sm:pb-4 ${TILTS[i % TILTS.length]}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -top-3 left-1/2 z-10 h-5 w-14 -translate-x-1/2 sm:h-6 sm:w-16 ${
                    i % 2 === 0 ? "-rotate-3" : "rotate-3"
                  } ${TAPES[i % TAPES.length]} ${TAPE_EDGE}`}
                />
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 640px) 240px, 45vw"
                  className="h-auto w-full border border-[#171412]/10"
                />
                {photo.caption && (
                  <figcaption className="mt-2 font-mono text-[10px] uppercase leading-snug tracking-[0.1em] text-[#171412]/55 sm:text-[11px]">
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      ))}
    </div>
  );
}
