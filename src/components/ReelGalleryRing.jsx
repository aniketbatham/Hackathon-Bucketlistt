import React, { useEffect, useRef, useState } from 'react';
import { Play, Sparkles, X } from 'lucide-react';
import { BUCKETLISTT_BASE_URL } from '../data/missions';

const SQUAD_REELS = [
  {
    id: 'r1',
    title: '83m Rishikesh Bungee Freefall',
    creator: '@aarav.explores',
    city: 'Rishikesh, UK',
    views: '4.6M Views',
    image: '/images/bungee.jpg',
    hook: '“3... 2... 1... and straight into the Himalayan gorge.”',
  },
  {
    id: 'r2',
    title: 'Ganga Grade III+ Rapids POV',
    creator: '@meera.trails',
    city: 'Rishikesh, UK',
    views: '3.8M Views',
    image: '/images/rafting.jpg',
    hook: '“When the 6ft Rollercoaster wave hit our whole raft.”',
  },
  {
    id: 'r3',
    title: 'Flying Above Clouds at 8,000ft',
    creator: '@kabir.flies',
    city: 'Bir Billing, HP',
    views: '3.1M Views',
    image: '/images/paragliding.jpg',
    hook: '“Five steps off the ridge and pure silence above the Himalayas.”',
  },
  {
    id: 'r4',
    title: '120 km/h Tehri Giant Swing',
    creator: '@rohan.adrenaline',
    city: 'Tehri Lake, UK',
    views: '2.4M Views',
    image: '/images/swing.jpg',
    hook: '“That 1-second weightless drop over emerald water.”',
  },
  {
    id: 'r5',
    title: '600m Misty Pine Zipline',
    creator: '@zoya.wander',
    city: 'Mussoorie, UK',
    views: '1.9M Views',
    image: '/images/zipline.jpg',
    hook: '“Gliding across two mountain peaks at 70 km/h.”',
  },
  {
    id: 'r6',
    title: '20ft Ganga Cliff Jump Dare',
    creator: '@dev.unfiltered',
    city: 'Rishikesh, UK',
    views: '1.6M Views',
    image: '/images/rafting.jpg',
    hook: '“No countdown, no hesitation — whole squad jumped together.”',
  },
  {
    id: 'r7',
    title: 'First-Time Bungee Reaction',
    creator: '@ananya.reels',
    city: 'Rishikesh, UK',
    views: '1.4M Views',
    image: '/images/bungee.jpg',
    hook: '“Went from terrified on the platform to booking the next trip.”',
  },
  {
    id: 'r8',
    title: 'Bir Sunset Tandem Spiral',
    creator: '@vikram.vlogs',
    city: 'Bir Billing, HP',
    views: '1.3M Views',
    image: '/images/paragliding.jpg',
    hook: '“Golden hour spirals above the Kangra valley.”',
  },
  {
    id: 'r9',
    title: 'Tehri Lake Canyon Tandem',
    creator: '@tara.travels',
    city: 'Tehri, UK',
    views: '1.2M Views',
    image: '/images/swing.jpg',
    hook: '“Best friends screaming at the exact same second.”',
  },
  {
    id: 'r10',
    title: 'Pine Valley Sky Crossing',
    creator: '@kunal.roams',
    city: 'Mussoorie, UK',
    views: '1.1M Views',
    image: '/images/zipline.jpg',
    hook: '“Zero flaking — booked and flown in one weekend.”',
  },
];

export default function ReelGalleryRing({
  onStartChallenge,
  showViews = false,
  onSubmitClick,
}) {
  const [angle, setAngle] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [snakeHover, setSnakeHover] = useState(false);
  const [selectedReel, setSelectedReel] = useState(null);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      if (!isPaused && !draggingRef.current) {
        setAngle((prev) => (prev - dt * 11) % 360);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused]);

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    setAngle((prev) => prev + dx * 0.35);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const total = SQUAD_REELS.length;
  const stepDeg = 360 / total;

  return (
    <section
      id="reel-ring-section"
      className="relative z-30 w-full bg-white text-[#141416] py-20 sm:py-28 overflow-hidden border-t border-black/10 select-none"
    >
      {/* Header above the 3D Gallery Ring */}
      <div className="max-w-4xl mx-auto text-center px-5 mb-6 sm:mb-10">
        <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C93325] block mb-3">
          {showViews ? 'ADVENTURE REWARDS · 1M+ VIEWS CHALLENGE' : 'REAL SQUAD MOMENTS · BUCKETLISTT'}
        </span>
        <h2 className="text-4xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.05]">
          {showViews ? (
            <>
              Turn Your Adventures <span className="text-black/40">Into Rewards.</span>
            </>
          ) : (
            <>
              Trips That <span className="text-black/40">Actually Happened.</span>
            </>
          )}
        </h2>
        <p className="text-xs sm:text-sm text-black/65 mt-3 max-w-xl mx-auto leading-relaxed">
          {showViews
            ? 'Hit 1M+ genuine views & tag @bucketlistt. Top 7 creators every month unlock 1 free adventure + a surprise reward.'
            : 'Real friend groups who beat the group chat, locked their slots, and lived the thrill.'}
        </p>
      </div>

      {!showViews ? (
        /* 2-Row Infinite Snake Loop (Front Page: Top Row -> Left, Bottom Row -> Right) */
        <div
          className="relative w-full"
          onMouseEnter={() => setSnakeHover(true)}
          onMouseLeave={() => setSnakeHover(false)}
        >
          <div className="relative overflow-hidden space-y-5">
            {/* Soft White Edge Fades */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-white to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-white to-transparent z-10" />

            {/* Row 1: Moves Left */}
            <div>
              <div
                className="animate-snake-left flex items-center"
                style={{
                  animationPlayState: snakeHover ? 'paused' : 'running',
                }}
              >
                {[0, 1].map((copyIdx) => (
                  <div
                    key={`row1-copy-${copyIdx}`}
                    className="flex items-center gap-4 sm:gap-5 pr-4 sm:pr-5 shrink-0"
                  >
                    {SQUAD_REELS.slice(0, 5).map((reel) => (
                      <div
                        key={`row1-${copyIdx}-${reel.id}`}
                        onClick={() => setSelectedReel(reel)}
                        className="relative w-[220px] sm:w-[270px] h-[270px] sm:h-[320px] shrink-0 rounded-2xl overflow-hidden bg-[#EAE7E1] border border-black/10 shadow-[0_12px_30px_rgba(0,0,0,0.08)] cursor-pointer group"
                      >
                        <img
                          src={reel.image}
                          alt={reel.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          draggable={false}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-[#141416] text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
                          {reel.city}
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-md text-[#141416] flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-[#EA493A] group-hover:text-white transition-all">
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </div>
                        </div>
                        <div className="absolute bottom-3 inset-x-3 text-white">
                          <div className="text-xs font-semibold leading-tight line-clamp-1">
                            {reel.title}
                          </div>
                          <div className="text-[10px] text-white/75 mt-0.5">{reel.creator}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Row 2: Moves Right (Opposite Direction) */}
            <div>
              <div
                className="animate-snake-right flex items-center"
                style={{
                  animationPlayState: snakeHover ? 'paused' : 'running',
                }}
              >
                {[0, 1].map((copyIdx) => (
                  <div
                    key={`row2-copy-${copyIdx}`}
                    className="flex items-center gap-4 sm:gap-5 pr-4 sm:pr-5 shrink-0"
                  >
                    {SQUAD_REELS.slice(5, 10).map((reel) => (
                      <div
                        key={`row2-${copyIdx}-${reel.id}`}
                        onClick={() => setSelectedReel(reel)}
                        className="relative w-[220px] sm:w-[270px] h-[270px] sm:h-[320px] shrink-0 rounded-2xl overflow-hidden bg-[#EAE7E1] border border-black/10 shadow-[0_12px_30px_rgba(0,0,0,0.08)] cursor-pointer group"
                      >
                        <img
                          src={reel.image}
                          alt={reel.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          draggable={false}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-[#141416] text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
                          {reel.city}
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-md text-[#141416] flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-[#EA493A] group-hover:text-white transition-all">
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </div>
                        </div>
                        <div className="absolute bottom-3 inset-x-3 text-white">
                          <div className="text-xs font-semibold leading-tight line-clamp-1">
                            {reel.title}
                          </div>
                          <div className="text-[10px] text-white/75 mt-0.5">{reel.creator}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
      /* True 3D Cylindrical Gallery Ring (Rewards Page with Views) */
      <div
        className="relative w-full h-[330px] sm:h-[400px] flex items-center justify-center cursor-grab active:cursor-grabbing"
        style={{ perspective: '1350px' }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          setIsPaused(false);
          draggingRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Tilted 3D Ring Plane */}
        <div
          className="relative w-[155px] sm:w-[195px] h-[215px] sm:h-[265px]"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(-7deg) rotateY(${angle}deg)`,
            transition: draggingRef.current ? 'none' : 'transform 0.04s linear',
          }}
        >
          {SQUAD_REELS.map((reel, idx) => {
            const cardAngle = idx * stepDeg;
            const rad = ((cardAngle + angle) * Math.PI) / 180;
            const frontFactor = Math.cos(rad);
            const opacity = 0.25 + ((frontFactor + 1) / 2) * 0.75;

            return (
              <div
                key={reel.id}
                onClick={() => setSelectedReel(reel)}
                className="absolute inset-0 rounded-2xl overflow-hidden bg-[#EAE7E1] border border-black/10 shadow-[0_18px_40px_rgba(0,0,0,0.12)] cursor-pointer group"
                style={{
                  transform: `rotateY(${cardAngle}deg) translateZ(360px)`,
                  opacity,
                  backfaceVisibility: 'visible',
                }}
              >
                <img
                  src={reel.image}
                  alt={reel.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                {/* Top Pill: Views on Rewards page, City on Main page */}
                <div
                  className={`absolute top-2.5 left-2.5 backdrop-blur-md text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm ${
                    showViews
                      ? 'bg-[#141416]/90 text-white'
                      : 'bg-white/95 text-[#141416]'
                  }`}
                >
                  {showViews ? `🔥 ${reel.views}` : reel.city}
                </div>

                {/* Center Play Icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-md text-[#141416] flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-[#EA493A] group-hover:text-white transition-all">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Bottom Title & Creator */}
                <div className="absolute bottom-2.5 inset-x-2.5 text-white">
                  <div className="text-[11px] font-semibold leading-tight line-clamp-1">
                    {reel.title}
                  </div>
                  <div className="text-[9px] text-white/75 mt-0.5">{reel.creator}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      )}

      {/* Caption Below Ring */}
      <div className="max-w-2xl mx-auto text-center px-5 mt-12 sm:mt-16">
        <div className="inline-flex items-center gap-1.5 bg-[#FAF9F6] border border-black/10 px-4 py-1.5 rounded-full text-[11px] font-semibold text-[#141416] mb-3">
          <Sparkles className="w-3.5 h-3.5 text-[#EA493A]" />
          Your Squad’s Next Reel Belongs Here
        </div>
        <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
          Stop letting adventure reels die in the group chat. Throw a Fraidy-Cat Challenge, lock
          your slots on Bucketlistt, and turn “someday” into your next story.
        </p>
        <div className="mt-5">
          <button
            type="button"
            onClick={showViews && onSubmitClick ? onSubmitClick : onStartChallenge}
            className="inline-flex items-center gap-2 bg-[#141416] text-white text-[11px] font-semibold tracking-[0.1em] uppercase px-6 py-3 rounded-full hover:bg-[#EA493A] transition-colors cursor-pointer"
          >
            {showViews ? 'Submit Your Adventure →' : 'Start Your Fraidy-Cat Challenge →'}
          </button>
        </div>
      </div>

      {/* Reel Preview Modal */}
      {selectedReel && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl">
            <div className="relative aspect-[3/4]">
              <img
                src={selectedReel.image}
                alt={selectedReel.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedReel(null)}
                aria-label="Close Reel Preview"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white text-[#141416] flex items-center justify-center shadow-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3.5 left-3.5 bg-white/95 text-[#141416] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                {showViews ? `${selectedReel.views} · ${selectedReel.city}` : selectedReel.city}
              </div>
            </div>
            <div className="p-6">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#EA493A]">
                SQUAD REEL · {selectedReel.creator}
              </div>
              <h4 className="text-xl font-medium mt-1">{selectedReel.title}</h4>
              <p className="text-xs text-black/65 mt-2">{selectedReel.hook}</p>
              <div className="mt-5 flex gap-2">
                <a
                  href={BUCKETLISTT_BASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 rounded-full bg-[#141416] text-white text-[11px] font-semibold uppercase tracking-wider text-center hover:bg-[#EA493A] transition-colors"
                >
                  Book This Trip
                </a>
                <button
                  onClick={() => {
                    setSelectedReel(null);
                    onStartChallenge();
                  }}
                  className="px-4 py-3 rounded-full bg-[#FAF9F6] border border-black/15 text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Challenge Squad
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
