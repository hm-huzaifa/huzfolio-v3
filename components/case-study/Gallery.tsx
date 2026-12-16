"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import type { ImageAsset } from "@/content/types";

/** Product boards behind pill tabs. Arrow keys move between tabs, as the tabs pattern expects. */
export function Gallery({ images }: { images: ImageAsset[] }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    const next = (index + images.length) % images.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Products"
        className="flex flex-wrap gap-2"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") select(active + 1);
          else if (event.key === "ArrowLeft") select(active - 1);
          else if (event.key === "Home") select(0);
          else if (event.key === "End") select(images.length - 1);
          else return;
          event.preventDefault();
        }}
      >
        {images.map((image, index) => (
          <button
            key={image.src}
            ref={(node) => {
              tabs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${index}`}
            aria-selected={active === index}
            aria-controls={`${base}-panel`}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            className="tab btn btn-ghost btn-sm"
          >
            {image.caption}
          </button>
        ))}
      </div>

      <div
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${active}`}
        className="work-image relative mt-5 border border-line bg-raised shadow-[0_40px_100px_-50px_rgb(217_78_30/0.55)]"
        style={{
          aspectRatio: `${images[0].width} / ${images[0].height}`,
        }}
      >
        {images.map((image, index) => (
          <Image
            key={image.src}
            src={image.src}
            alt={active === index ? image.alt : ""}
            aria-hidden={active === index ? undefined : true}
            fill
            sizes="(min-width: 1280px) 1232px, 100vw"
            priority={index === 0}
            className={`object-cover transition-opacity duration-300 ease-(--ease-out-strong) ${
              active === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-sm text-faint">
        Left: the supplier&apos;s flat photos. Right: generated model shots that
        passed validation.
      </p>
    </div>
  );
}
