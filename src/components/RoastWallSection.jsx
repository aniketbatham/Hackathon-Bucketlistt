import React, { useEffect, useRef, useState } from 'react';
import { Flame } from 'lucide-react';
import { ROAST_WALL_ITEMS } from '../data/missions';

export default function RoastWallSection({ onOpenRoast }) {
  const sectionRef = useRef(null);
  const [tilt, setTilt] = useState(-5);

  useEffect(() => {
    let rafId = null;
    const update = () => {
      rafId = null;
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const winH = window.innerHeight;
      const p = Math.max(0, Math.min(1, (winH - rect.top) / (winH + rect.height)));
      // Smoothly tilt from -5deg to +1.5deg like the ARCHIVE section in frame_020
      setTilt(-5 + p * 6.5);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="roast-wall-section"
      ref={sectionRef}
      className="relative w-full min-h-[92vh] bg-[#0A0A0A] overflow-hidden flex items-center justify-center py-20 z-30"
    >
      {/* Tilted Thick-Bordered Masonry Grid (exact 1:1 match to frame_017 & frame_020) */}
      <div
        className="w-[116vw] max-w-none grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5 px-4 transition-transform duration-100 ease-out"
        style={{ transform: `rotate(${tilt}deg) scale(1.04)` }}
      >
        {ROAST_WALL_ITEMS.map((item, idx) => (
          <div
            key={idx}
            onClick={onOpenRoast}
            className="relative aspect-[4/3] bg-[#141414] overflow-hidden group cursor-pointer border border-white/10"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover grayscale contrast-125 brightness-75 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3 sm:p-5 flex flex-col justify-end">
              <div className="inline-flex self-start items-center gap-1 bg-white text-[#111111] text-[9px] sm:text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full mb-1.5">
                {item.badge}
              </div>
              <div className="text-white font-semibold text-xs sm:text-sm tracking-wide">
                {item.name} · <span className="text-white/60 font-normal">{item.trip}</span>
              </div>
              <p className="text-white/75 text-[10px] sm:text-xs line-clamp-2 mt-0.5">
                “{item.quote}”
              </p>
              <span className="text-[9px] tracking-[0.14em] uppercase text-[#FF3B30] font-semibold mt-1.5">
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Giant Centered White Overlay Text ("ROAST WALL" — exact ARCHIVE frame_020 match) */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
        <h2 className="text-[13vw] sm:text-[10.5vw] font-normal tracking-[-0.03em] leading-none text-white drop-shadow-[0_10px_40px_rgba(0,0,0,0.65)] uppercase select-none">
          ROAST WALL
        </h2>
        <p className="mt-4 text-xs sm:text-sm text-white/85 bg-black/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/15">
          Get stamped <strong className="text-[#EA493A]">FRAIDY-CAT 🐔</strong> or{' '}
          <strong className="text-[#FBBF24]">CHIEF CHEAPSKATE 💸</strong> — remove it ONLY on your next Bucketlistt trip.
        </p>
        <button
          onClick={onOpenRoast}
          className="pointer-events-auto mt-6 inline-flex items-center gap-2 bg-white text-[#111111] text-xs font-bold tracking-[0.1em] uppercase px-6 py-3.5 rounded-full shadow-2xl hover:bg-[#FF3B30] hover:text-white transition-all cursor-pointer active:scale-95"
        >
          <Flame className="w-4 h-4" />
          Open Live Squad Game
        </button>
      </div>
    </section>
  );
}
