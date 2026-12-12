import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { MISSIONS } from '../data/missions';

export default function MissionsShowcase({ onSelectMission }) {
  const containerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = null;
    const update = () => {
      rafId = null;
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      setScrollProgress(p);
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

  const total = MISSIONS.length;
  // Active index 0..4
  const floatIdx = scrollProgress * (total - 1);
  const activeIndex = Math.min(total - 1, Math.max(0, Math.round(floatIdx)));

  return (
    <section
      id="missions-section"
      ref={containerRef}
      className="relative w-full h-[250vh] bg-white z-30"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center bg-white">
        {/* Left Edge Vertical Progress Counter (exact frame_011 / frame_013 match) */}
        <div className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-2 text-[10px] font-semibold tracking-widest text-[#111111]/60 select-none">
          <span>0{activeIndex + 1}</span>
          <div className="w-[1px] h-10 bg-black/15 relative overflow-hidden">
            <div
              className="w-full bg-[#111111] transition-all duration-150"
              style={{ height: `${((activeIndex + 1) / total) * 100}%` }}
            />
          </div>
          <span>0{total}</span>
        </div>

        {/* Giant Background Display Word ("MISSIONS" — exact KILN "WORK" style) */}
        <div className="relative z-10 w-full flex items-center justify-center pointer-events-none select-none px-4">
          <h2 className="text-[17.5vw] sm:text-[17vw] font-normal tracking-[-0.04em] leading-none text-[#111111] uppercase">
            MISSIONS
          </h2>
        </div>

        {/* 3D Vertical Scrolling Card Stack Passing Over MISSIONS */}
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          {MISSIONS.map((mission, idx) => {
            const delta = idx - floatIdx; // 0 when centered, -1 above, +1 below
            const translateY = delta * 74; // vh
            const scale = Math.max(0.78, 1 - Math.abs(delta) * 0.12);
            const rotateX = delta * -10;
            const opacity = Math.abs(delta) > 1.7 ? 0 : 1 - Math.abs(delta) * 0.22;
            const zIndex = 20 - Math.round(Math.abs(delta) * 5);

            return (
              <div
                key={mission.id}
                onClick={() => onSelectMission(mission.id)}
                className={`absolute w-[84vw] sm:w-[58vw] md:w-[44vw] max-w-[580px] aspect-[4/3] rounded-xl overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.22)] cursor-pointer group transition-shadow duration-300 hover:shadow-[0_32px_85px_rgba(255,59,48,0.28)] ${
                  opacity > 0.2 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
                style={{
                  transform: `perspective(1200px) translate3d(0, ${translateY}vh, 0) scale(${scale}) rotateX(${rotateX}deg)`,
                  opacity,
                  zIndex,
                }}
              >
                <img
                  src={mission.image}
                  alt={mission.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Subtle bottom gradient for crisp pill legibility */}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 via-black/15 to-transparent pointer-events-none" />

                {/* Bottom Pills Row — prevents overlap on narrow viewports */}
                <div className="absolute bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-4 flex items-center justify-between gap-2">
                  <div className="bg-white/95 backdrop-blur-md text-[#111111] px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5 min-w-0">
                    <span className="text-[9px] sm:text-[11px] font-bold tracking-[0.06em] uppercase truncate">
                      {mission.shortLabel}
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-semibold text-[#FF3B30] shrink-0">
                      ₹{mission.lockPrice}
                    </span>
                  </div>

                  <div className="bg-[#111111] text-white px-3 py-1.5 rounded-full text-[9px] sm:text-[11px] font-semibold tracking-[0.05em] uppercase inline-flex items-center gap-1 group-hover:bg-[#FF3B30] transition-colors shrink-0">
                    Challenge
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Helper Caption */}
        <div className="absolute bottom-6 left-0 right-0 z-30 text-center pointer-events-none">
          <span className="text-[10px] uppercase tracking-[0.2em] text-black/45 font-medium">
            Tap any mission card to throw a Fattu Challenge
          </span>
        </div>
      </div>
    </section>
  );
}
