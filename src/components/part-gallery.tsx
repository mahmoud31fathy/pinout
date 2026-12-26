"use client";

import Image from "next/image";
import { useState } from "react";
import type { Drawing } from "@/lib/constants";
import type { Photo } from "@/lib/photos";
import { PartDrawing } from "./part-drawing";

/** The catalog drawing with real photos beside it. A photo that fails to load drops out. */
export function PartGallery({ drawing, name, photos }: { drawing: Drawing; name: string; photos: Photo[] }) {
  const [selected, setSelected] = useState<string | null>(null); // null is the drawing
  const [broken, setBroken] = useState<string[]>([]);
  const working = photos.filter((photo) => !broken.includes(photo.src));
  const photo = working.find((item) => item.src === selected);
  const drop = (src: string) => setBroken((list) => [...list, src]);
  const thumb = (on: boolean) => `relative grid h-20 w-24 place-items-center border-2 p-1.5 ${on ? "border-ink" : "border-rule hover:border-soft"}`;

  return (
    <div>
      <figure>
        {photo ? (
          <div className="relative aspect-[6/5] border-2 border-rule bg-white">
            <Image key={photo.src} src={photo.src} alt={photo.alt} fill unoptimized className="object-contain p-4" onError={() => drop(photo.src)} />
          </div>
        ) : (
          <div className="grid aspect-[6/5] place-items-center bg-bag p-8 sm:p-14"><PartDrawing name={drawing} className="w-full max-w-lg" /></div>
        )}
        {photo && (
          <figcaption className="mt-2 text-[0.9375rem] text-soft">
            {photo.note && <span className="block text-base text-ink">{photo.note}</span>}
            <a className="link" href={photo.source} target="_blank" rel="noreferrer">Photo</a> by {photo.author},{" "}
            {photo.licenseUrl ? <a className="link" href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a> : photo.license.toLowerCase()}
          </figcaption>
        )}
      </figure>
      {working.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-3" aria-label={`Pictures of ${name}`}>
          <li><button className={`${thumb(!photo)} bg-bag`} aria-pressed={!photo} aria-label="Drawing" onClick={() => setSelected(null)}><PartDrawing name={drawing} className="w-full" /></button></li>
          {working.map((item) => (
            <li key={item.src}>
              <button className={`${thumb(item === photo)} bg-white`} aria-pressed={item === photo} aria-label={`Photo: ${item.alt}`} onClick={() => setSelected(item.src)}>
                <Image src={item.src} alt="" fill unoptimized className="object-contain p-1" onError={() => drop(item.src)} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
