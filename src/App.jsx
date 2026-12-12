import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ManifestoSection from './components/ManifestoSection';
import MissionsShowcase from './components/MissionsShowcase';
import RoastWallSection from './components/RoastWallSection';
import SquadGameArena from './components/SquadGameArena';
import StrangersTripSection from './components/StrangersTripSection';
import AdventureRewardsPage from './components/AdventureRewardsPage';
import { BUCKETLISTT_BASE_URL } from './data/missions';
import { ArrowUpRight } from 'lucide-react';
import { fetchCampaignMetrics, syncCampaignMetric } from './lib/supabaseBackend';

const INITIAL_METRICS = {
  challengesCreated: 14,
  squadsLocked: 42,
  bucketlisttClicks: 19,
  cardsShared: 27,
};

export default function App() {
  const [activePage, setActivePage] = useState(() =>
    window.location.hash === '#rewards' ? 'rewards' : 'home'
  );
  const [selectedMissionId, setSelectedMissionId] = useState('rishikesh-bungee');
  const [activeTab, setActiveTab] = useState('level1');
  const [metrics, setMetrics] = useState(() => {
    try {
      const saved = localStorage.getItem('squadbet_metrics_v1');
      return saved ? JSON.parse(saved) : INITIAL_METRICS;
    } catch {
      return INITIAL_METRICS;
    }
  });

  useEffect(() => {
    let mounted = true;
    fetchCampaignMetrics().then((remote) => {
      if (mounted && remote) {
        setMetrics(remote);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('squadbet_metrics_v1', JSON.stringify(metrics));
    } catch {
      // Ignore storage quota errors
    }
  }, [metrics]);

  const incrementMetric = useCallback((key) => {
    setMetrics((prev) => {
      const next = {
        ...prev,
        [key]: (prev[key] || 0) + 1,
      };
      syncCampaignMetric(key, next);
      return next;
    });
  }, []);

  const handleNavigatePage = useCallback((page, targetSectionId = null) => {
    setActivePage(page);
    if (page === 'rewards') {
      window.location.hash = '#rewards';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (window.location.hash === '#rewards') {
      history.replaceState(null, '', window.location.pathname);
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (targetSectionId) {
          const el = document.getElementById(targetSectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }, []);

  const scrollToGame = useCallback((tab = 'level1') => {
    setActivePage('home');
    setActiveTab(tab);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById('game-arena-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }, []);

  const handleSelectMissionFromShowcase = useCallback(
    (missionId) => {
      setSelectedMissionId(missionId);
      scrollToGame('level1');
    },
    [scrollToGame]
  );

  return (
    <div className="min-h-screen w-full bg-[#D0D3D6] text-[#111111] selection:bg-[#111111] selection:text-white">
      <Navbar
        metrics={metrics}
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onOpenGame={scrollToGame}
        onTrackBucketlistt={() => incrementMetric('bucketlisttClicks')}
      />

      {activePage === 'rewards' ? (
        <main>
          <AdventureRewardsPage onBackHome={() => handleNavigatePage('home')} />
        </main>
      ) : (
        <main>
          {/* 1. KILN Kinetic Grey Hero + Floating Parallax Cards + Giant White Marquee */}
          <HeroSection onStartChallenge={() => scrollToGame('level1')} />

          {/* 2. Curved White Arc + Word-by-Word Scrubbed Editorial Statement */}
          <ManifestoSection />

          {/* 3. Pinned Giant MISSIONS + 3D Vertical Card Stack */}
          <MissionsShowcase onSelectMission={handleSelectMissionFromShowcase} />

          {/* 4. Dark Tilted Masonry ROAST WALL (KILN ARCHIVE Style) */}
          <RoastWallSection onOpenRoast={() => scrollToGame('level3')} />

          {/* 5. Interactive 3-Level Multiplayer Squad Game */}
          <SquadGameArena
            selectedMissionId={selectedMissionId}
            onSelectMissionId={setSelectedMissionId}
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            onIncrementMetric={incrementMetric}
          />

          {/* 6. Solo / Strangers Mystery Trip (Max 20 + Secret Fraidy-Cat Spotter) */}
          <StrangersTripSection onIncrementMetric={incrementMetric} />
        </main>
      )}

      {/* Sleek Dark Closing Footer */}
      <footer className="bg-[#07070A] text-white py-12 px-6 sm:px-12 border-t border-white/10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-[0.16em] uppercase text-white">
                BUCKETLISTT
              </span>
              <span className="rounded-full bg-[#EA493A]/20 border border-[#EA493A]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#EA493A]">
                SQUADBET
              </span>
            </div>
            <p className="text-xs text-white/55 mt-1.5">
              From “we should do this someday” to “booked” — built for #TheNextBet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-4 py-2 text-xs text-white/70">
              <span>
                <strong className="text-white">{metrics.bucketlisttClicks}</strong> Bucketlistt Clicks
              </span>
              <span className="text-white/25">·</span>
              <span>
                <strong className="text-[#10B981]">{metrics.squadsLocked}</strong> Players Locked
              </span>
            </div>
            <a
              href={BUCKETLISTT_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => incrementMetric('bucketlisttClicks')}
              className="inline-flex items-center gap-1.5 bg-[#EA493A] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full hover:bg-white hover:text-[#111111] transition-colors shadow-[0_6px_22px_rgba(234,73,58,0.35)]"
            >
              Book on Bucketlistt
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
