"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

const MIN_SCALE = 1;
const MAX_SCALE = 4;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** React.TouchList och DOM-TouchList delar inte typ – håll dig till koordinater. */
function pinchDistance(touches: ArrayLike<{ clientX: number; clientY: number }>) {
  if (touches.length < 2) return 0;
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

export function ImageZoomStage({ src, alt }: { src: string; alt: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinchRef = useRef<{ distance: number; scale: number } | null>(null);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY > 0 ? 0.9 : 1.12;
      setScale((current) => clamp(current * factor, MIN_SCALE, MAX_SCALE));
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    if (scale === MIN_SCALE) setOffset({ x: 0, y: 0 });
  }, [scale]);

  return (
    <div className="flex h-full flex-col">
      <div
        ref={stageRef}
        className="relative h-[min(62vh,32rem)] w-full touch-none overflow-hidden rounded-xl bg-black/20"
        onPointerDown={(event) => {
          if (event.pointerType === "touch") return;
          dragRef.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!dragRef.current || scale <= MIN_SCALE) return;
          setOffset({
            x: dragRef.current.ox + (event.clientX - dragRef.current.x),
            y: dragRef.current.oy + (event.clientY - dragRef.current.y),
          });
        }}
        onPointerUp={() => {
          dragRef.current = null;
        }}
        onDoubleClick={() => {
          setScale((current) => (current > MIN_SCALE ? MIN_SCALE : 2.2));
        }}
        onTouchStart={(event) => {
          if (event.touches.length === 2) {
            pinchRef.current = { distance: pinchDistance(event.touches), scale };
          }
        }}
        onTouchMove={(event) => {
          if (event.touches.length === 2 && pinchRef.current) {
            event.preventDefault();
            const next = pinchDistance(event.touches) / pinchRef.current.distance;
            setScale(clamp(pinchRef.current.scale * next, MIN_SCALE, MAX_SCALE));
          } else if (event.touches.length === 1 && scale > MIN_SCALE && dragRef.current) {
            const touch = event.touches[0];
            setOffset({
              x: dragRef.current.ox + (touch.clientX - dragRef.current.x),
              y: dragRef.current.oy + (touch.clientY - dragRef.current.y),
            });
          } else if (event.touches.length === 1 && scale > MIN_SCALE && !dragRef.current) {
            const touch = event.touches[0];
            dragRef.current = { x: touch.clientX, y: touch.clientY, ox: offset.x, oy: offset.y };
          }
        }}
        onTouchEnd={() => {
          pinchRef.current = null;
          dragRef.current = null;
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transformOrigin: "center center",
          }}
        >
          <Image src={src} alt={alt} fill className="object-contain" unoptimized />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-2">
        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,171,110,0.35)] text-lg"
          aria-label="Zooma ut"
          onClick={() => setScale((current) => clamp(current / 1.25, MIN_SCALE, MAX_SCALE))}
        >
          −
        </button>
        <span className="min-w-12 text-center text-xs">{Math.round(scale * 100)}%</span>
        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,171,110,0.35)] text-lg"
          aria-label="Zooma in"
          onClick={() => setScale((current) => clamp(current * 1.25, MIN_SCALE, MAX_SCALE))}
        >
          +
        </button>
      </div>
      <p className="mt-1 text-center text-xs text-[rgba(245,240,232,0.75)]">
        Nyp, rulla eller använd + / − för att zooma. Dra för att flytta.
      </p>
    </div>
  );
}
