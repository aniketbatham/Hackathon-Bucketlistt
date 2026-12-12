import React, { useEffect, useRef, useState } from 'react';

const STATEMENT_WORDS = (
  'Most trips die in the group chat. Someone drops a reel, everyone replies "yesss", and two weeks later nobody has booked. SquadBet turns every Bucketlistt adventure into a live Fattu Challenge — lock your squad with 10%, survive the mission, and roast whoever chickens out.'
).split(' ');

export default function ManifestoSection() {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = null;
    const updateProgress = () => {
      rafId = null;
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const winH = window.innerHeight;
      // Map scroll from when section enters bottom to when it reaches top third
      const total = rect.height + winH * 0.35;
      const current = winH * 0.85 - rect.top;
      const clamped = Math.max(0, Math.min(1, current / (total * 0.65)));
      setProgress(clamped);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="manifesto-section"
      ref={sectionRef}
      className="relative z-30 -mt-14 bg-transparent"
    >
      {/* Curved White Arc Transition (exact 1:1 match to frame_007) */}
      <div className="w-full overflow-hidden leading-none">
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="w-full h-10 sm:h-16 md:h-20 block"
        >
          <path
            d="M0,80 Q720,0 1440,80 L1440,80 L0,80 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      {/* Editorial Word-by-Word Scrubbed Reveal */}
      <div className="bg-white px-6 sm:px-12 pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#FF3B30] mb-6">
            THE TRIP THAT ALMOST HAPPENED → FIXED
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-[38px] font-normal leading-[1.35] tracking-[-0.02em]">
            {STATEMENT_WORDS.map((word, idx) => {
              const wordThreshold = idx / STATEMENT_WORDS.length;
              const isLit = progress >= wordThreshold;
              return (
                <span
                  key={idx}
                  className="inline-block mr-[0.28em] transition-colors duration-300"
                  style={{
                    color: isLit ? '#111111' : '#D4D4D8',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </h2>
        </div>
      </div>
    </section>
  );
}
