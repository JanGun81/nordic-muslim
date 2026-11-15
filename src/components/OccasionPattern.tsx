/**
 * Mini-rum: islamisk tapetvägg + vitt marmorgolv.
 */

import Image from "next/image";

const WALLPAPERS: Record<string, string> = {
  vardag: "/images/wallpaper-vardag.jpg",
  festligt: "/images/wallpaper-festligt.jpg",
  natt: "/images/wallpaper-natt.jpg",
  bon: "/images/wallpaper-bon.jpg",
};

export function OccasionPattern({ occasionId }: { occasionId: string }) {
  const wallpaper = WALLPAPERS[occasionId] ?? WALLPAPERS.vardag;
  return (
    <div className="pointer-events-none absolute inset-0 z-0">
      <div className="absolute inset-x-0 top-0 bottom-[25%]">
        <Image
          src={wallpaper}
          alt=""
          fill
          aria-hidden
          className="object-cover"
          sizes="(max-width: 768px) 50vw, 280px"
          unoptimized
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[25%]">
        <Image
          src="/images/floor-marble.jpg"
          alt=""
          fill
          aria-hidden
          className="object-cover object-bottom"
          sizes="(max-width: 768px) 50vw, 280px"
          unoptimized
        />
      </div>
      <div className="absolute inset-x-0 bottom-[25%] h-px bg-black/20" />
    </div>
  );
}
