import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Flame, X } from 'lucide-react';
import { BUCKETLISTT_BASE_URL } from '../data/missions';

export default function Navbar({
  metrics,
  activePage,
  onNavigatePage,
  onOpenGame,
  onTrackBucketlistt,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('fraidy-cat');
  const [overLightBg, setOverLightBg] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      // Hero is 105vh; once scrolled near/past hero, switch logo to dark charcoal for WCAG AAA contrast on white
      setOverLightBg(window.scrollY > window.innerHeight * 0.88);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    if (activePage !== 'home') {
      onNavigatePage('home', id);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const pillClass = (isActive) =>
    `inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase px-4 py-2.5 rounded-full border shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA493A]/50 ${
      isActive
        ? 'bg-[#141416] text-white border-[#141416] hover:bg-[#EA493A] hover:border-[#EA493A]'
        : 'bg-white/90 backdrop-blur-md text-[#141416] border-black/10 hover:bg-[#EA493A] hover:text-white hover:border-[#EA493A]'
    }`;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 py-5 flex items-center justify-between pointer-events-none">
        {/* Top-left Official Bucketlistt Wordmark (White over Hero, Charcoal over White sections for WCAG AAA) */}
        <button
          onClick={() => scrollToSection('hero-section')}
          aria-label="Bucketlistt Home"
          className="pointer-events-auto flex items-center group cursor-pointer transition-transform hover:scale-105 active:scale-95 pt-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-lg"
        >
          <span
            className={`text-[30px] sm:text-[36px] font-normal tracking-[-0.04em] leading-none inline-flex items-baseline select-none transition-colors duration-300 ${
              activePage === 'rewards' || activePage === 'strangers' || overLightBg
                ? 'text-[#141416]'
                : 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]'
            }`}
          >
            <span>bucketl</span>
            <span className="relative inline-block">
              i
              <svg
                viewBox="0 0 28 20"
                className={`absolute -top-[10px] sm:-top-[12px] left-1/2 -translate-x-1/2 w-[18px] sm:w-[22px] h-auto pointer-events-none transition-colors duration-300 ${
                  activePage === 'rewards' || activePage === 'strangers' || overLightBg
                    ? 'text-[#D93829]'
                    : 'text-white'
                }`}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2 7C7.5 0.5 20.5 0.5 26 7L23 10C18.5 6 9.5 6 5 10L2 7Z"
                  fill="currentColor"
                />
                <path
                  d="M5 10L14 19M9.5 8L14 19M18.5 8L14 19M23 10L14 19"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span>stt</span>
          </span>
        </button>

        {/* Top-right pills: Play Fraidy-Cat | Strangers Trip | Rewards | 2-line menu */}
        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            onClick={() => {
              setActiveNav('fraidy-cat');
              if (activePage !== 'home') {
                onNavigatePage('home', 'game-arena-section');
              } else {
                onOpenGame('level1');
              }
            }}
            className={`hidden sm:inline-flex ${pillClass(
              activePage === 'home' && activeNav === 'fraidy-cat'
            )}`}
          >
            <Flame className="w-3.5 h-3.5" />
            Play Fraidy-Cat
          </button>

          <button
            onClick={() => {
              setActiveNav('strangers');
              setMenuOpen(false);
              onNavigatePage('strangers');
            }}
            className={`hidden md:inline-flex ${pillClass(activePage === 'strangers')}`}
          >
            Strangers Trip
          </button>

          <button
            onClick={() => {
              setActiveNav('rewards');
              setMenuOpen(false);
              onNavigatePage('rewards');
            }}
            className={`inline-flex ${pillClass(activePage === 'rewards')}`}
          >
            Rewards
          </button>

          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle Navigation Menu"
            className="w-11 h-11 rounded-full bg-white shadow-[0_4px_20px_rgba(0,0,0,0.10)] border border-black/5 flex flex-col items-center justify-center gap-[5px] cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            {menuOpen ? (
              <X className="w-4 h-4 text-[#111111]" />
            ) : (
              <>
                <span className="w-4 h-[1.5px] bg-[#111111] rounded-full block" />
                <span className="w-4 h-[1.5px] bg-[#111111] rounded-full block" />
              </>
            )}
          </button>
        </div>
      </header>

      {/* Fullscreen Editorial Navigation & Judge Metrics Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-[#111111]/95 backdrop-blur-xl text-white flex flex-col justify-between p-6 sm:p-12 animate-fadeIn">
          <div className="pt-16 max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-10">
            <nav className="flex flex-col gap-4">
              <p className="text-[11px] tracking-[0.2em] uppercase text-white/40 mb-1">
                EXPERIENCE
              </p>
              {[
                { label: '01 — The Hook', id: 'hero-section' },
                { label: '02 — Why Trips Die', id: 'manifesto-section' },
                { label: '03 — Bucketlistt Missions', id: 'missions-section' },
                { label: '04 — The Roast Wall', id: 'roast-wall-section' },
                { label: '05 — Play Fraidy-Cat', id: 'game-arena-section' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="text-left text-2xl sm:text-4xl font-light tracking-tight text-white/85 hover:text-white hover:translate-x-2 transition-all cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onNavigatePage('strangers');
                }}
                className="text-left text-2xl sm:text-4xl font-light tracking-tight text-white/85 hover:text-white hover:translate-x-2 transition-all cursor-pointer"
              >
                06 — Strangers Mystery Trip
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onNavigatePage('rewards');
                }}
                className="text-left text-2xl sm:text-4xl font-light tracking-tight text-[#EA493A] hover:text-white hover:translate-x-2 transition-all cursor-pointer"
              >
                07 — Adventure Rewards
              </button>
            </nav>

            {/* Live Impact Numbers (For Judges & Bucketlistt) */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#FF3B30] font-semibold mb-4">
                  LIVE IMPACT TRACKER (REAL-TIME)
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 rounded-2xl p-4">
                    <div className="text-2xl sm:text-3xl font-bold">{metrics.challengesCreated}</div>
                    <div className="text-xs text-white/60 mt-1">Challenges Thrown</div>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-4">
                    <div className="text-2xl sm:text-3xl font-bold">{metrics.squadsLocked}</div>
                    <div className="text-xs text-white/60 mt-1">Players Locked In</div>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-4">
                    <div className="text-2xl sm:text-3xl font-bold text-[#34D399]">
                      {metrics.bucketlisttClicks}
                    </div>
                    <div className="text-xs text-white/60 mt-1">Bucketlistt Click-Throughs</div>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-4">
                    <div className="text-2xl sm:text-3xl font-bold text-[#FBBF24]">
                      {metrics.cardsShared}
                    </div>
                    <div className="text-xs text-white/60 mt-1">IG / WA Roasts Shared</div>
                  </div>
                </div>
              </div>

              <a
                href={BUCKETLISTT_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onTrackBucketlistt}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-white text-[#111111] font-semibold text-xs tracking-[0.1em] uppercase px-5 py-3.5 rounded-full hover:bg-[#FF3B30] hover:text-white transition-colors"
              >
                Visit Bucketlistt.com (Team X Tag)
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="max-w-4xl mx-auto w-full flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-white/40">
            <span>Bucketlistt · Built for Friend Groups</span>
            <span>Zero Login · 10% Lock · Post-Trip Roast Loop</span>
          </div>
        </div>
      )}
    </>
  );
}
