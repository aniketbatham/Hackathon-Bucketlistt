import React, { useEffect, useState } from 'react';
import { ArrowRight, Flame } from 'lucide-react';

const MARQUEE_ITEMS = [
  { id: 'p1', text: 'Challenge Your Squad', sep: '&' },
  { id: 'p2', text: 'Kill The Flaking', sep: '·' },
  { id: 'p3', text: 'Book With 10%', sep: '·' },
];

export default function HeroSection({ onStartChallenge }) {
  const [scrollY, setScrollY] = useState(0);
  const [activeCharKey, setActiveCharKey] = useState(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let rafId = null;
    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        setScrollY(window.scrollY);
        rafId = null;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to +0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: nx, y: ny });
  };

  // Subtle parallax offsets mirroring the KILN hero cards
  const slowDrift = scrollY * 0.14;
  const medDrift = scrollY * 0.28;
  const fastDrift = scrollY * 0.42;

  return (
    <section
      id="hero-section"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMouseOffset({ x: 0, y: 0 })}
      className="relative w-full min-h-[105vh] bg-[#1E2A38] overflow-hidden flex flex-col justify-center select-none"
    >
      {/* Interactive 3D Perspective Camera Wrapper + Continuous Drone Glide */}
      <div
        className="absolute inset-0 pointer-events-none transition-transform duration-300 ease-out"
        style={{
          transform: `perspective(1200px) rotateX(${(-mouseOffset.y * 5).toFixed(
            2
          )}deg) rotateY(${(mouseOffset.x * 6).toFixed(2)}deg) translate3d(${(
            -mouseOffset.x * 26
          ).toFixed(1)}px, ${(-mouseOffset.y * 18).toFixed(1)}px, 0) scale(1.06)`,
        }}
      >
        <img
          src="/images/hero-bg.jpg"
          alt="Paragliding over misty Himalayan ridges"
          className="w-full h-full object-cover object-center animate-hero-glide select-none"
        />
      </div>

      {/* Drifting Valley Mist Layer for Living Video Depth */}
      <div
        className="absolute inset-x-0 bottom-0 h-[55%] pointer-events-none animate-mist-glide"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% 80%, rgba(255,255,255,0.22) 0%, rgba(210,225,235,0.12) 45%, transparent 75%)',
        }}
      />

      {/* Subtle atmospheric scrim so white marquee, white logo, and cards meet WCAG contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(14,22,32,0.42) 0%, rgba(14,22,32,0.16) 45%, rgba(14,22,32,0.46) 100%)',
        }}
      />

      {/* Glassmorphic Architectural Pattern Overlay */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {/* Subtle frosted glass grid lines */}
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
            backgroundSize: '120px 120px',
          }}
        />
        {/* Floating frosted glass geometric panels */}
        <div className="hidden md:block absolute top-[18%] left-[26%] w-56 h-32 rounded-3xl bg-white/[0.06] backdrop-blur-md border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.12)] -rotate-6" />
        <div className="hidden md:block absolute bottom-[22%] right-[24%] w-64 h-36 rounded-3xl bg-white/[0.07] backdrop-blur-md border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.12)] rotate-3" />
        <div className="hidden lg:block absolute top-[54%] left-[44%] w-44 h-24 rounded-full bg-white/[0.05] backdrop-blur-sm border border-white/15" />
      </div>

      {/* Floating Parallax Card 1 (Glassmorphic frame) */}
      <div
        className="absolute left-[4%] sm:left-[6%] top-[24%] sm:top-[22%] w-[132px] sm:w-[198px] md:w-[228px] aspect-[3/4] rounded-2xl p-1.5 bg-white/15 backdrop-blur-xl border border-white/25 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.22)] z-10 animate-float-slow"
        style={{ transform: `translate3d(0, ${-slowDrift}px, 0)` }}
      >
        <div className="relative w-full h-full rounded-xl overflow-hidden">
          <img
            src="/images/bungee.jpg"
            alt="Rishikesh Bungee"
            className="w-full h-full object-cover motion-bungee"
          />
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/45 backdrop-blur-md border border-white/20 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B30] animate-ping" />
            <span className="text-[8px] font-bold tracking-wider uppercase text-white">LIVE</span>
          </div>
          <div className="absolute bottom-2 left-2 bg-white/85 backdrop-blur-md text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full text-[#111111]">
            83M BUNGEE
          </div>
        </div>
      </div>

      {/* Floating Parallax Card 2 (Glassmorphic frame) */}
      <div
        className="absolute left-[11%] sm:left-[14%] bottom-[12%] sm:bottom-[10%] w-[158px] sm:w-[238px] md:w-[268px] aspect-[4/3] rounded-2xl p-1.5 bg-white/15 backdrop-blur-xl border border-white/25 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.22)] z-30 animate-float-delayed"
        style={{ transform: `translate3d(0, ${-fastDrift * 0.7}px, 0)` }}
      >
        <div className="relative w-full h-full rounded-xl overflow-hidden">
          <img
            src="/images/rafting.jpg"
            alt="Ganga River Rafting"
            className="w-full h-full object-cover motion-rafting"
          />
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/45 backdrop-blur-md border border-white/20 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B30] animate-ping" />
            <span className="text-[8px] font-bold tracking-wider uppercase text-white">LIVE</span>
          </div>
          <div className="absolute bottom-2 left-2 bg-white/85 backdrop-blur-md text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full text-[#111111]">
            GANGA RAFTING
          </div>
        </div>
      </div>

      {/* Floating Parallax Card 3 (Glassmorphic frame) */}
      <div
        className="absolute right-[8%] sm:right-[14%] top-[44%] sm:top-[42%] w-[142px] sm:w-[218px] md:w-[248px] aspect-[4/4] rounded-2xl p-1.5 bg-white/15 backdrop-blur-xl border border-white/25 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.24)] z-30 animate-float-slow"
        style={{ transform: `translate3d(0, ${-medDrift}px, 0)` }}
      >
        <div className="relative w-full h-full rounded-xl overflow-hidden">
          <img
            src="/images/paragliding.jpg"
            alt="Bir Paragliding"
            className="w-full h-full object-cover motion-paraglide"
          />
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/45 backdrop-blur-md border border-white/20 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B30] animate-ping" />
            <span className="text-[8px] font-bold tracking-wider uppercase text-white">LIVE</span>
          </div>
          <div className="absolute bottom-2 left-2 bg-[#141416]/75 backdrop-blur-md border border-white/20 text-white text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full">
            NO FRAIDY-CATS
          </div>
        </div>
      </div>

      {/* Floating Parallax Card 4 (Glassmorphic frame) */}
      <div
        className="hidden sm:block absolute right-[10%] sm:right-[14%] top-[8%] w-[228px] md:w-[278px] aspect-[4/3] rounded-2xl p-1.5 bg-white/15 backdrop-blur-xl border border-white/25 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.2)] z-10 animate-float-delayed"
        style={{ transform: `translate3d(0, ${-slowDrift * 1.2}px, 0)` }}
      >
        <div className="relative w-full h-full rounded-xl overflow-hidden">
          <img
            src="/images/swing.jpg"
            alt="Tehri Canyon Swing"
            className="w-full h-full object-cover motion-swing"
          />
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/45 backdrop-blur-md border border-white/20 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B30] animate-ping" />
            <span className="text-[8px] font-bold tracking-wider uppercase text-white">LIVE</span>
          </div>
        </div>
      </div>

      {/* Giant Crisp White Horizontal Marquee Text (every single letter pops up with glow & color wave!) */}
      <div
        className="relative z-20 w-full overflow-hidden py-12"
        style={{ fontFamily: "'Slabo 27px', serif" }}
      >
        <div className="animate-marquee flex items-center whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {MARQUEE_ITEMS.map((item, itemIdx) => (
                <React.Fragment key={`${dup}-${item.id}`}>
                  <span className="inline-flex items-center pr-10 sm:pr-12">
                    {item.text.split('').map((char, cIdx) => {
                      if (char === ' ') {
                        return (
                          <span
                            key={`${dup}-${item.id}-sp-${cIdx}`}
                            className="inline-block w-[0.26em] text-[18vw] sm:text-[13vw] md:text-[11.5vw]"
                          />
                        );
                      }

                      const key = `${dup}-${item.id}-${cIdx}`;
                      const isActive = activeCharKey === key;

                      return (
                        <span
                          key={key}
                          role="button"
                          tabIndex={0}
                          onClick={() =>
                            setActiveCharKey((prev) => (prev === key ? null : key))
                          }
                          onMouseLeave={() => {
                            if (activeCharKey === key) setActiveCharKey(null);
                          }}
                          className={`inline-block text-[18vw] sm:text-[13vw] md:text-[11.5vw] font-normal tracking-[-0.03em] leading-none transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer select-none hover:-translate-y-6 sm:hover:-translate-y-8 hover:scale-110 hover:text-[#111111] hover:drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)] ${
                            isActive
                              ? 'text-[#111111] scale-[0.84] -translate-y-3 drop-shadow-[0_14px_24px_rgba(0,0,0,0.4)]'
                              : 'text-white scale-100'
                          }`}
                        >
                          {char}
                        </span>
                      );
                    })}
                  </span>
                  <span className="text-[10vw] sm:text-[7vw] text-white/70 font-light pr-10 sm:pr-12 pointer-events-none">
                    {item.sep}
                  </span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Quick Action Pill + Bottom Center SCROLL DOWN (exact KILN position) */}
      <div className="absolute bottom-14 sm:bottom-16 left-0 right-0 z-40 flex flex-col items-center gap-4 px-4">
        <button
          onClick={onStartChallenge}
          className="inline-flex items-center gap-2 bg-[#141416] text-white text-xs sm:text-sm font-semibold tracking-[0.06em] uppercase px-6 py-3.5 rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.28)] hover:bg-[#EA493A] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Flame className="w-4 h-4 text-[#EA493A]" />
          Start Fraidy-Cat Challenge
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() =>
            document.getElementById('manifesto-section')?.scrollIntoView({ behavior: 'smooth' })
          }
          className="flex flex-col items-center gap-1.5 mt-1 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <span className="text-[9px] tracking-[0.22em] uppercase text-white/90 font-semibold">
            SCROLL DOWN
          </span>
          <div className="w-7 h-[1.5px] bg-white/80 rounded-full animate-scroll-line" />
        </button>
      </div>
    </section>
  );
}
