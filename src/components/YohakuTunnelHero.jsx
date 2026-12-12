import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

const TUNNEL_CARDS = [
  { id: 't1', title: 'Rishikesh 83m Bungee', image: '/images/bungee.jpg', tag: '01' },
  { id: 't2', title: 'Ganga 16km Rafting', image: '/images/rafting.jpg', tag: '02' },
  { id: 't3', title: 'Bir Billing Paragliding', image: '/images/paragliding.jpg', tag: '03' },
  { id: 't4', title: 'Tehri Giant Swing', image: '/images/swing.jpg', tag: '04' },
  { id: 't5', title: 'Mussoorie Sky Zipline', image: '/images/zipline.jpg', tag: '05' },
  { id: 't6', title: 'Solo Explorers · Delhi', image: '/images/rafting.jpg', tag: '06' },
  { id: 't7', title: 'Spot The Fraidy-Cat', image: '/images/bungee.jpg', tag: '07' },
  { id: 't8', title: 'Sunrise Valley Crew', image: '/images/paragliding.jpg', tag: '08' },
  { id: 't9', title: 'Canyon Tandem Arc', image: '/images/swing.jpg', tag: '09' },
  { id: 't10', title: 'Pine Ridge Flight', image: '/images/zipline.jpg', tag: '10' },
  { id: 't11', title: 'Cliff Jump Squad', image: '/images/rafting.jpg', tag: '11' },
  { id: 't12', title: 'Surprise Reward', image: '/images/bungee.jpg', tag: '12' },
  { id: 't13', title: 'Himalayan Mist', image: '/images/paragliding.jpg', tag: '13' },
  { id: 't14', title: 'Emerald Lake Drop', image: '/images/swing.jpg', tag: '14' },
  { id: 't15', title: 'Rishikesh Rapids', image: '/images/rafting.jpg', tag: '15' },
  { id: 't16', title: 'Cloud Nine Glide', image: '/images/paragliding.jpg', tag: '16' },
];

export default function YohakuTunnelHero({ onStartMatch, onSeeRadar, matchedCount }) {
  const [angleOffset, setAngleOffset] = useState(0);
  const velocityRef = useRef(-8); // smooth continuous glide (deg/sec)
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!draggingRef.current) {
        // Gently ease velocity back toward steady cruise speed (-9 deg/sec)
        velocityRef.current += (-9 - velocityRef.current) * 0.04;
        setAngleOffset((prev) => prev + velocityRef.current * dt);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    velocityRef.current = 0;
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    const deltaDeg = dx * 0.14;
    velocityRef.current = deltaDeg * 35; // inertia on release
    setAngleOffset((prev) => prev + deltaDeg);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const total = TUNNEL_CARDS.length;
  const stepDeg = 360 / total; // 22.5 deg per card, or tight ribbon arc

  return (
    <section className="relative w-full min-h-[94vh] bg-[#F5F4F0] text-[#141416] pt-24 pb-7 flex flex-col justify-between overflow-hidden select-none border-b border-black/10">
      {/* Top Editorial Centered Block (exact 1:1 Yohaku layout) */}
      <div className="max-w-3xl mx-auto text-center px-5 pt-4 sm:pt-8 z-20">
        <div className="inline-flex items-center gap-2 text-[11px] font-medium text-black/65 mb-4">
          <span className="w-2 h-2 rounded-full bg-[#EA493A]" />
          <span>Solo Explorers — Max 20 Strangers Per Trip</span>
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-[72px] font-medium tracking-[-0.04em] leading-[1.0] text-[#141416]">
          Travel solo,
          <br />
          <span className="text-[#78756E]">never alone.</span>
        </h1>

        <p className="text-xs sm:text-[15px] text-black/60 mt-5 max-w-md mx-auto leading-relaxed">
          Don&apos;t wait on your group. Match with solo explorers picking the same activity and
          time slot — and spot the hidden Fraidy-Cat to win a surprise reward.
        </p>

        <div className="mt-7 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={onStartMatch}
            className="inline-flex items-center gap-2 bg-[#141416] text-white text-xs font-semibold tracking-wide px-6 py-3.5 rounded-xl hover:bg-[#EA493A] transition-colors cursor-pointer shadow-sm"
          >
            Join a Strangers Trip
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onSeeRadar}
            className="text-xs font-medium text-[#141416] underline underline-offset-4 hover:text-[#EA493A] transition-colors cursor-pointer"
          >
            See Secret Radar
          </button>
        </div>
      </div>

      {/* Exact 1:1 Concave 3D Cylinder Tunnel Ribbon (yohaku-tunnel-hero-thumb.mp4) */}
      <div
        className="relative w-full h-[290px] sm:h-[360px] mt-4 flex items-center justify-center cursor-grab active:cursor-grabbing overflow-hidden"
        style={{ perspective: '760px', perspectiveOrigin: '50% 50%' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {TUNNEL_CARDS.map((card, idx) => {
            // Wrap angle into [-180, +180]
            let theta = ((idx * stepDeg + angleOffset) % 360 + 360) % 360;
            if (theta > 180) theta -= 360;

            // Only render the front-facing concave arc [-78deg, +78deg]
            if (Math.abs(theta) > 78) return null;

            // True inside-cylinder math:
            // Center of cylinder at z = +680px, radius = 920px -> center card at -240px, edges curve forward!
            return (
              <div
                key={card.id}
                onClick={onStartMatch}
                className="absolute w-[170px] sm:w-[215px] aspect-[4/3] rounded-xl overflow-hidden bg-white shadow-[0_14px_35px_rgba(0,0,0,0.12)] cursor-pointer group"
                style={{
                  transform: `translateZ(680px) rotateY(${theta}deg) translateZ(-920px)`,
                  backfaceVisibility: 'hidden',
                }}
              >
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  draggable={false}
                />
                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white">
                  <span className="text-[10px] font-semibold truncate">{card.title}</span>
                  <span className="text-[9px] font-mono opacity-75">{card.tag}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Corner Micro Labels (exact 1:1 Yohaku footer bar) */}
      <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 flex items-center justify-between text-[11px] font-medium text-black/55 z-20">
        <span>Drag to explore</span>
        <span>{matchedCount}/20 explorers</span>
      </div>
    </section>
  );
}
