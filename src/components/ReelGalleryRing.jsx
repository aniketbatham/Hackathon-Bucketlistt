import React, { useEffect, useRef, useState } from 'react';
import { Eye, Play, Sparkles, X } from 'lucide-react';
import { BUCKETLISTT_BASE_URL } from '../data/missions';

const TOP_REELS = [
  {
    id: 'r1',
    title: '83m Rishikesh Bungee Freefall',
    creator: '@aarav.explores',
    views: '5.4M Views',
    city: 'Rishikesh, UK',
    image: '/images/bungee.jpg',
    hook: '“3... 2... 1... and straight into the Himalayan gorge.”',
  },
  {
    id: 'r2',
    title: 'Ganga Grade III+ Rapids POV',
    creator: '@meera.trails',
    views: '4.1M Views',
    city: 'Rishikesh, UK',
    image: '/images/rafting.jpg',
    hook: '“When the 6ft Rollercoaster wave hit our whole raft.”',
  },
  {
    id: 'r3',
    title: 'Flying Above Clouds at 8,000ft',
    creator: '@kabir.flies',
    views: '3.6M Views',
    city: 'Bir Billing, HP',
    image: '/images/paragliding.jpg',
    hook: '“Five steps off the ridge and pure silence above the Himalayas.”',
  },
  {
    id: 'r4',
    title: '120 km/h Tehri Giant Swing',
    creator: '@rohan.adrenaline',
    views: '2.9M Views',
    city: 'Tehri Lake, UK',
    image: '/images/swing.jpg',
    hook: '“That 1-second weightless drop over emerald water.”',
  },
  {
    id: 'r5',
    title: '600m Misty Pine Zipline',
    creator: '@zoya.wander',
    views: '2.4M Views',
    city: 'Mussoorie, UK',
    image: '/images/zipline.jpg',
    hook: '“Gliding across two mountain peaks at 70 km/h.”',
  },
  {
    id: 'r6',
    title: '20ft Ganga Cliff Jump Dare',
    creator: '@dev.unfiltered',
    views: '1.9M Views',
    city: 'Rishikesh, UK',
    image: '/images/rafting.jpg',
    hook: '“No countdown, no hesitation — whole squad jumped together.”',
  },
  {
    id: 'r7',
    title: 'First-Time Bungee Reaction',
    creator: '@ananya.reels',
    views: '1.7M Views',
    city: 'Rishikesh, UK',
    image: '/images/bungee.jpg',
    hook: '“Went from terrified on the platform to booking the next trip.”',
  },
  {
    id: 'r8',
    title: 'Bir Sunset Tandem Spiral',
    creator: '@vikram.vlogs',
    views: '1.5M Views',
    city: 'Bir Billing, HP',
    image: '/images/paragliding.jpg',
    hook: '“Golden hour spirals above the Kangra valley.”',
  },
  {
    id: 'r9',
    title: 'Tehri Lake Canyon Tandem',
    creator: '@tara.travels',
    views: '1.3M Views',
    city: 'Tehri, UK',
    image: '/images/swing.jpg',
    hook: '“Best friends screaming at the exact same second.”',
  },
  {
    id: 'r10',
    title: 'Pine Valley Sky Crossing',
    creator: '@kunal.roams',
    views: '1.1M Views',
    city: 'Mussoorie, UK',
    image: '/images/zipline.jpg',
    hook: '“POV footage that hit 1.1M in 48 hours.”',
  },
];

export default function ReelGalleryRing({ onSubmitClick, onBackHome }) {
  const [angle, setAngle] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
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

  const total = TOP_REELS.length;
  const stepDeg = 360 / total;

  return (
    <section className="relative w-full bg-white text-[#141416] pt-28 pb-16 sm:pt-32 sm:pb-20 overflow-hidden border-b border-black/10 select-none">
      {/* Unified Rewards Hero Header + 3D Gallery Ring (Zero Duplicate Hero!) */}
      <div className="max-w-4xl mx-auto text-center px-5 mb-6 sm:mb-10">
        <div className="mb-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 bg-[#FAF9F6] border border-black/15 text-[#141416] text-[11px] font-semibold tracking-[0.08em] uppercase px-4 py-2 rounded-full hover:bg-[#141416] hover:text-white transition-colors cursor-pointer"
          >
            ← Back to Main Page
          </button>
        </div>
        <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C93325] block mb-3">
          ADVENTURE REWARDS · YOUR ADVENTURE COULD TAKE YOU SOMEWHERE EXTRAORDINARY
        </span>
        <h1 className="text-4xl sm:text-6xl font-normal tracking-[-0.035em] leading-[1.03]">
          Turn Your Adventures <span className="text-black/40">Into Rewards.</span>
        </h1>
        <p className="text-xs sm:text-sm text-black/65 mt-3 max-w-xl mx-auto leading-relaxed">
          Hit <strong className="text-[#141416]">1M+ genuine views</strong> on your adventure reel,{' '}
          <strong className="text-[#EA493A]">tag @bucketlistt</strong>, and unlock{' '}
          <strong className="text-[#141416]">1 free Bucketlistt adventure + a Surprise Reward</strong>{' '}
          — redeem anytime within <strong className="text-[#141416]">1 year</strong>.
        </p>
      </div>

      {/* True 3D Cylindrical Gallery Ring (exact match to lowfi-card-v1.mp4) */}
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
          {TOP_REELS.map((reel, idx) => {
            const cardAngle = idx * stepDeg;
            // Calculate front-facing factor (-1 back, +1 front) for subtle depth fade
            const rad = ((cardAngle + angle) * Math.PI) / 180;
            const frontFactor = Math.cos(rad); // +1 when facing user, -1 when in back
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

                {/* Top Views Pill */}
                <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-md text-[#141416] text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full inline-flex items-center gap-1 shadow-sm">
                  <Eye className="w-2.5 h-2.5 text-[#EA493A]" />
                  {reel.views}
                </div>

                {/* Center Play Icon (exact match to lowfi-card-v1) */}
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

      {/* Caption Below Ring: "Your Reel Could Be Featured Here" */}
      <div className="max-w-2xl mx-auto text-center px-5 mt-12 sm:mt-16">
        <div className="inline-flex items-center gap-1.5 bg-[#FAF9F6] border border-black/10 px-4 py-1.5 rounded-full text-[11px] font-semibold text-[#141416] mb-3">
          <Sparkles className="w-3.5 h-3.5 text-[#EA493A]" />
          Your Reel Could Be Featured Here Next
        </div>
        <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
          We spotlight the highest-viewed creator reels right in this 3D ring.{' '}
          <strong className="text-[#EA493A]">Don&apos;t forget to tag @bucketlistt</strong> when
          you post — hit <strong className="text-[#141416]">1M+ genuine views</strong> to unlock{' '}
          <strong className="text-[#141416]">1 free adventure + a Surprise Bonus Reward</strong>{' '}
          redeemable anytime within <strong className="text-[#141416]">1 year</strong>.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSubmitClick}
            className="inline-flex items-center gap-2 bg-[#141416] text-white text-[11px] font-semibold tracking-[0.1em] uppercase px-6 py-3 rounded-full hover:bg-[#EA493A] transition-colors cursor-pointer"
          >
            Submit Your Reel to Get Featured →
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 bg-[#FAF9F6] border border-black/15 text-[#141416] text-[11px] font-semibold tracking-[0.1em] uppercase px-5 py-3 rounded-full hover:bg-[#141416] hover:text-white transition-colors cursor-pointer"
          >
            ← Main Page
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
                {selectedReel.views} · {selectedReel.city}
              </div>
            </div>
            <div className="p-6">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#EA493A]">
                FEATURED TOP REEL · {selectedReel.creator}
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
                    onSubmitClick();
                  }}
                  className="px-4 py-3 rounded-full bg-[#FAF9F6] border border-black/15 text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Submit Yours
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
