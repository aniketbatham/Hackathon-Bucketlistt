import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ManifestoSection from './components/ManifestoSection';
import MissionsShowcase from './components/MissionsShowcase';
import RoastWallSection from './components/RoastWallSection';
import SquadGameArena from './components/SquadGameArena';
import StrangersTripSection from './components/StrangersTripSection';
import AdventureRewardsPage from './components/AdventureRewardsPage';
import ReelGalleryRing from './components/ReelGalleryRing';
import { BUCKETLISTT_BASE_URL } from './data/missions';
import { ArrowUpRight } from 'lucide-react';
import {
  fetchCampaignMetrics,
  fetchRewardSubmissions,
  syncCampaignMetric,
  updateRewardSubmissionStatus,
} from './lib/supabaseBackend';

const INITIAL_METRICS = {
  siteVisits: 0,
  challengesCreated: 0,
  squadsLocked: 0,
  bucketlisttClicks: 0,
  cardsShared: 0,
};

export default function App() {
  const [activePage, setActivePage] = useState(() => {
    if (window.location.hash === '#admin' || new URLSearchParams(window.location.search).get('admin') === '1') {
      return 'admin';
    }
    if (window.location.hash === '#rewards') return 'rewards';
    if (window.location.hash === '#strangers') return 'strangers';
    return 'home';
  });
  const [selectedMissionId, setSelectedMissionId] = useState('rishikesh-bungee');
  const [activeTab, setActiveTab] = useState('level1');
  const [adminRewards, setAdminRewards] = useState([]);
  const [adminNotes, setAdminNotes] = useState({});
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
      if (!mounted) return;
      const base = remote || INITIAL_METRICS;
      try {
        if (!sessionStorage.getItem('bl_session_visited_v1')) {
          sessionStorage.setItem('bl_session_visited_v1', '1');
          const updated = { ...base, siteVisits: (base.siteVisits || 0) + 1 };
          setMetrics(updated);
          syncCampaignMetric('siteVisits', updated);
          return;
        }
      } catch {
        // Ignore sessionStorage errors
      }
      if (remote) setMetrics(remote);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (activePage !== 'admin') return;
    fetchRewardSubmissions().then(({ items }) => {
      setAdminRewards(items || []);
    });
  }, [activePage]);

  const handleAdminRewardStatus = async (id, nextStatus) => {
    const note = adminNotes[id] ?? '';
    setAdminRewards((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus, reviewerNote: note } : item
      )
    );
    await updateRewardSubmissionStatus(id, nextStatus, note);
  };

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') setActivePage('admin');
      else if (window.location.hash === '#rewards') setActivePage('rewards');
      else if (window.location.hash === '#strangers') setActivePage('strangers');
      else setActivePage('home');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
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
    if (page === 'strangers') {
      window.location.hash = '#strangers';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (window.location.hash === '#rewards' || window.location.hash === '#strangers' || window.location.hash === '#admin') {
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

      {activePage === 'admin' ? (
        <main className="min-h-screen bg-[#111111] text-white pt-28 pb-20 px-5 sm:px-10">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#EA493A] block">
                  OWNER ONLY · HIDDEN ANALYTICS
                </span>
                <h1 className="text-3xl sm:text-4xl font-normal tracking-tight mt-1">
                  Bucketlist0 Traffic &amp; Redirects
                </h1>
              </div>
              <button
                type="button"
                onClick={() => handleNavigatePage('home')}
                className="px-5 py-2.5 rounded-full bg-white text-[#111111] text-xs font-semibold uppercase tracking-wider hover:bg-[#EA493A] hover:text-white transition-colors cursor-pointer"
              >
                ← Back to Site
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="text-[10px] uppercase tracking-widest text-white/50 font-semibold">
                  Total Website Visits
                </div>
                <div className="text-4xl font-bold mt-2">{metrics.siteVisits || 0}</div>
                <div className="text-xs text-white/50 mt-1">Sessions on bucketlist0</div>
              </div>

              <div className="bg-white/5 border border-[#34D399]/30 rounded-2xl p-6">
                <div className="text-[10px] uppercase tracking-widest text-[#34D399] font-semibold">
                  Sent to Bucketlistt.com
                </div>
                <div className="text-4xl font-bold text-[#34D399] mt-2">
                  {metrics.bucketlisttClicks || 0}
                </div>
                <div className="text-xs text-white/50 mt-1">
                  UTM-tagged clicks to main site
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="text-[10px] uppercase tracking-widest text-[#FBBF24] font-semibold">
                  Redirect Rate
                </div>
                <div className="text-4xl font-bold text-[#FBBF24] mt-2">
                  {metrics.siteVisits > 0
                    ? `${Math.round(((metrics.bucketlisttClicks || 0) / metrics.siteVisits) * 100)}%`
                    : '0%'}
                </div>
                <div className="text-xs text-white/50 mt-1">Visitors who clicked Book</div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="text-[10px] uppercase tracking-widest text-white/50 font-semibold">
                  Squad Challenges Created
                </div>
                <div className="text-3xl font-bold mt-2">{metrics.challengesCreated || 0}</div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="text-[10px] uppercase tracking-widest text-white/50 font-semibold">
                  Players Locked / Matched
                </div>
                <div className="text-3xl font-bold mt-2">{metrics.squadsLocked || 0}</div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="text-[10px] uppercase tracking-widest text-white/50 font-semibold">
                  IG / WhatsApp Shares
                </div>
                <div className="text-3xl font-bold mt-2">{metrics.cardsShared || 0}</div>
              </div>
            </div>

            <div className="mt-8 bg-white/5 border border-white/10 rounded-2xl p-5 text-xs text-white/70 leading-relaxed">
              <strong className="text-white">Pro Tip:</strong> All booking links now pass{' '}
              <code className="text-[#EA493A]">?utm_source=bucketlist0&amp;utm_medium=referral</code>{' '}
              so the main <strong>bucketlistt.com</strong> Google Analytics also records every
              visitor sent from here. For global multi-user counts here, ensure Supabase{' '}
              <code>campaign_metrics</code> has the <code>site_visits</code> column (or check
              Vercel Analytics in your Vercel dashboard).
            </div>

            {/* Private Admin Rewards Verification Queue */}
            <div className="mt-10 pt-8 border-t border-white/10">
              <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#EA493A] block">
                ADMIN ONLY · ADVENTURE REWARDS QUEUE ({adminRewards.length})
              </span>
              <h2 className="text-2xl font-normal tracking-tight mt-1 mb-5">
                Review &amp; Approve Submitted Reels
              </h2>

              <div className="space-y-3">
                {adminRewards.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold">{item.videoTitle}</div>
                        <div className="text-xs text-white/60 mt-0.5">
                          {item.fullName} ({item.email}) · {item.platform} ·{' '}
                          <strong className="text-white">
                            {Number(item.viewsCount || 0).toLocaleString()}
                          </strong>{' '}
                          views
                        </div>
                        <a
                          href={item.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#EA493A] hover:underline mt-1"
                        >
                          Watch Submitted Video <ArrowUpRight className="w-3 h-3" />
                        </a>
                      </div>
                      <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white">
                        {item.status}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center gap-2.5">
                      <input
                        type="text"
                        placeholder="Manual audit note..."
                        value={adminNotes[item.id] ?? item.reviewerNote ?? ''}
                        onChange={(e) =>
                          setAdminNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        className="flex-1 bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/40 outline-none"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {['Pending', 'Under Review', 'Approved', 'Rejected'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleAdminRewardStatus(item.id, st)}
                            className={`px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase cursor-pointer transition-colors border ${
                              item.status === st
                                ? 'bg-[#EA493A] text-white border-[#EA493A]'
                                : 'bg-white/5 text-white/75 border-white/15 hover:bg-white/15'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      ) : activePage === 'rewards' ? (
        <main>
          <AdventureRewardsPage onBackHome={() => handleNavigatePage('home')} />
        </main>
      ) : activePage === 'strangers' ? (
        <main>
          <StrangersTripSection
            onIncrementMetric={incrementMetric}
            onBackHome={() => handleNavigatePage('home')}
          />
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

          {/* 5. 3D Round Reel Gallery (Real Squad Moments) */}
          <ReelGalleryRing onStartChallenge={() => scrollToGame('level1')} />

          {/* 6. Interactive 3-Level Multiplayer Squad Game */}
          <SquadGameArena
            selectedMissionId={selectedMissionId}
            onSelectMissionId={setSelectedMissionId}
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            onIncrementMetric={incrementMetric}
          />
        </main>
      )}

      {/* Clean Minimal Editorial Footer */}
      <footer className="bg-[#111111] text-white py-12 px-6 sm:px-12">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="text-sm font-bold tracking-[0.16em] uppercase">
              BUCKETLISTT
            </div>
            <p className="text-xs text-white/55 mt-1">
              From “we should do this someday” to “booked” — built for #TheNextBet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={BUCKETLISTT_BASE_URL}
              onClick={() => incrementMetric('bucketlisttClicks')}
              className="inline-flex items-center gap-1.5 bg-white text-[#111111] text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full hover:bg-[#FF3B30] hover:text-white transition-colors"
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
