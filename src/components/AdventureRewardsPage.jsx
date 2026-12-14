import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Flame,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Upload,
} from 'lucide-react';
import {
  createRewardSubmission,
  fetchRewardSubmissions,
  isSupabaseReady,
  updateRewardSubmissionStatus,
} from '../lib/supabaseBackend';
import { BUCKETLISTT_BASE_URL } from '../data/missions';
import ReelGalleryRing from './ReelGalleryRing';

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const HOW_IT_WORKS_STEPS = [
  { step: '01', title: 'CREATE', desc: 'Film your real adventure.', icon: Camera },
  { step: '02', title: 'SHARE & TAG', desc: 'Post publicly & tag @bucketlistt.', icon: Flame },
  { step: '03', title: 'HIT 1M VIEWS', desc: 'Reach 1M+ genuine views.', icon: TrendingUp },
  { step: '04', title: 'GET REWARDED', desc: 'Unlock 1 free adventure + a surprise reward (1-yr validity).', icon: Award },
];

const VIEW_CATEGORY_TIERS = [
  {
    id: 'tier-1m',
    range: '1M – 3M Views',
    badge: 'EXPLORER PASS',
    validity: '1 Free Adventure · Redeem Within 1 Year',
    headline: 'Pick 1 Free Thrill or River Experience',
    image: '/images/rafting.jpg',
    suggestions: [
      { name: 'Ganga 16km River Rafting', city: 'Rishikesh, UK' },
      { name: 'Mussoorie Sky Zipline', city: 'Mussoorie, UK' },
      { name: 'Jim Corbett Safari', city: 'Corbett, UK' },
    ],
  },
  {
    id: 'tier-3m',
    range: '3M – 5M Views',
    badge: 'ADRENALINE PASS',
    validity: '1 Free Adventure · Redeem Within 1 Year',
    headline: 'Pick 1 Free High-Altitude Jump or Flight',
    image: '/images/bungee.jpg',
    suggestions: [
      { name: 'Rishikesh 83m Bungee Jump', city: 'Rishikesh, UK' },
      { name: 'Bir Billing Paragliding', city: 'Bir Billing, HP' },
      { name: 'Tehri Lake Swing & Ride', city: 'Tehri, UK' },
    ],
  },
  {
    id: 'tier-5m',
    range: '5M+ Views',
    badge: 'EXPEDITION PASS',
    validity: '1 Free Adventure · Redeem Within 1 Year',
    headline: 'Pick 1 Free Flagship Creator Expedition',
    image: '/images/swing.jpg',
    suggestions: [
      { name: 'Tehri Swing + Bungee Combo', city: 'Tehri & Rishikesh' },
      { name: 'Bir Paragliding Weekend', city: 'Himachal Pradesh' },
      { name: 'Bucketlistt Creator Retreat', city: 'Pan-India' },
    ],
  },
];

const KEY_RULES = [
  'Only original, public adventure videos that tag @bucketlistt qualify.',
  'Minimum 1,000,000 genuine views — bots or fake spikes are disqualified.',
  'Approved creators get 1 free adventure — redeemable anytime within 1 year (not guaranteed).',
];

const TOP_FAQS = [
  {
    q: 'How do you verify views are real & not bots?',
    a: 'We check your engagement-to-views ratio automatically and manually audit your public reel and insights screenshot.',
  },
  {
    q: 'What do I get & how does the 1-year validity work?',
    a: 'You unlock 1 free adventure from your view tier (1M–3M, 3M–5M, or 5M+) plus a Surprise Bonus Reward (like a free GoPro POV reel or VIP jump slot) — redeemable anytime within 1 year of approval.',
  },
  {
    q: 'How long does manual verification take?',
    a: 'Usually 5–7 business days. Track your live status (Pending, Under Review, Approved, Rejected) right above.',
  },
];

const STATUS_STYLES = {
  Pending: 'bg-[#EAE7E1] text-[#141416]',
  'Under Review': 'bg-amber-100 text-amber-900',
  Approved: 'bg-emerald-600 text-white',
  Rejected: 'bg-[#EA493A] text-white',
};

function getTierForViews(views) {
  if (views >= 5000000) return VIEW_CATEGORY_TIERS[2];
  if (views >= 3000000) return VIEW_CATEGORY_TIERS[1];
  return VIEW_CATEGORY_TIERS[0];
}

const MONTHLY_LEADERBOARD_SEED = [
  { id: 'lb-1', name: 'Aarav Sharma', handle: '@aarav.explores', platform: 'Instagram', title: '83m Rishikesh Bungee Freefall', views: 4620000, status: 'Approved' },
  { id: 'lb-2', name: 'Meera Kapoor', handle: '@meera.trails', platform: 'Instagram', title: 'Ganga Grade III+ Rapids POV', views: 3840000, status: 'Approved' },
  { id: 'lb-3', name: 'Kabir Malhotra', handle: '@kabir.flies', platform: 'YouTube', title: 'Flying Above Clouds at 8,000ft', views: 3150000, status: 'Approved' },
  { id: 'lb-4', name: 'Rohan Verma', handle: '@rohan.adrenaline', platform: 'Instagram', title: '120 km/h Tehri Giant Swing', views: 2480000, status: 'Approved' },
  { id: 'lb-5', name: 'Zoya Khan', handle: '@zoya.wander', platform: 'Instagram', title: '600m Misty Pine Zipline', views: 1920000, status: 'Approved' },
  { id: 'lb-6', name: 'Dev Joshi', handle: '@dev.unfiltered', platform: 'YouTube', title: '20ft Ganga Cliff Jump Dare', views: 1640000, status: 'Approved' },
  { id: 'lb-7', name: 'Ananya Nair', handle: '@ananya.reels', platform: 'Instagram', title: 'First-Time Bungee Reaction', views: 1410000, status: 'Approved' },
  { id: 'lb-8', name: 'Vikram Gill', handle: '@vikram.vlogs', platform: 'YouTube', title: 'Bir Sunset Tandem Spiral', views: 1290000, status: 'Under Review' },
  { id: 'lb-9', name: 'Tara Singh', handle: '@tara.travels', platform: 'Instagram', title: 'Tehri Lake Canyon Tandem', views: 1120000, status: 'Under Review' },
];

function formatViewsCompact(num) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(2).replace(/\.00$/, '')}M`;
  if (num >= 1000) return `${Math.round(num / 1000)}K`;
  return String(num);
}

function runAuthenticityCheck({ platform, videoUrl, viewsCount, likesCount, commentsCount, proofName }) {
  const views = Number(viewsCount) || 0;
  const likes = Number(likesCount) || 0;
  const comments = Number(commentsCount) || 0;
  const engagementRate = views > 0 ? ((likes + comments) / views) * 100 : 0;

  let domainMatch = true;
  try {
    const host = new URL(videoUrl).hostname.toLowerCase();
    if (platform === 'Instagram' && !host.includes('instagram.com')) domainMatch = false;
    if (platform === 'YouTube' && !host.includes('youtube.com') && !host.includes('youtu.be')) {
      domainMatch = false;
    }
  } catch {
    domainMatch = false;
  }

  const hasEngagement = likes > 0 || comments > 0;
  if (!domainMatch) {
    return { level: 'warning', label: 'URL / Platform mismatch — manual audit needed' };
  }
  if (hasEngagement && engagementRate < 0.35) {
    return {
      level: 'flagged',
      label: `Low engagement (${engagementRate.toFixed(2)}%) — possible bot spike`,
    };
  }
  if (!hasEngagement && !proofName) {
    return { level: 'warning', label: 'Add likes or screenshot for faster verification' };
  }
  return {
    level: 'healthy',
    label: `Organic signal (${engagementRate.toFixed(2)}% engagement) — ready for review`,
  };
}

export default function AdventureRewardsPage({ onBackHome }) {
  const [activeRewardsTab, setActiveRewardsTab] = useState('overview'); // 'overview' | 'leaderboard'
  const [submissions, setSubmissions] = useState([]);
  const [storageSource, setStorageSource] = useState(isSupabaseReady ? 'supabase' : 'local');
  const [openFaq, setOpenFaq] = useState(0);
  const [adminMode, setAdminMode] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState('tier-1m');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    platform: 'Instagram',
    videoUrl: '',
    videoTitle: '',
    viewsCount: '',
    likesCount: '',
    commentsCount: '',
    proofName: '',
    proofDataUrl: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [reviewNotes, setReviewNotes] = useState({});

  useEffect(() => {
    let mounted = true;
    fetchRewardSubmissions().then(({ items, source }) => {
      if (!mounted) return;
      setSubmissions(items);
      setStorageSource(source);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const activeTier = useMemo(
    () => VIEW_CATEGORY_TIERS.find((t) => t.id === selectedTierId) || VIEW_CATEGORY_TIERS[0],
    [selectedTierId]
  );

  const livePreCheck = useMemo(() => {
    const views = Number(form.viewsCount);
    if (!views || views < 1000000 || !form.videoUrl) return null;
    return runAuthenticityCheck(form);
  }, [form]);

  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, proof: 'Screenshot must be under 2 MB.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        proofName: file.name,
        proofDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
      setErrors((prev) => ({ ...prev, proof: undefined }));
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    const nextErrors = {};
    if (form.fullName.trim().length < 2) nextErrors.fullName = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email.';
    }
    try {
      const parsed = new URL(form.videoUrl.trim());
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        nextErrors.videoUrl = 'URL must start with https:// or http://';
      }
    } catch {
      nextErrors.videoUrl = 'Enter a valid public video URL.';
    }
    if (form.videoTitle.trim().length < 3) nextErrors.videoTitle = 'Enter your video title.';
    const views = Number(form.viewsCount);
    if (!Number.isFinite(views) || views < 1000000) {
      nextErrors.viewsCount = 'Minimum 1,000,000 views required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateForm()) return;

    const views = Number(form.viewsCount);
    const matchedTier = getTierForViews(views);
    const preCheck = runAuthenticityCheck(form);

    setSubmitting(true);
    try {
      const { record, source } = await createRewardSubmission({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        platform: form.platform,
        videoUrl: form.videoUrl.trim(),
        videoTitle: form.videoTitle.trim(),
        viewsCount: views,
        proofName: form.proofName,
        proofDataUrl: form.proofDataUrl,
      });

      const enriched = {
        ...record,
        authenticityLabel: preCheck.label,
        authenticityLevel: preCheck.level,
        suggestedTier: `${matchedTier.range} · ${matchedTier.badge}`,
      };

      setSubmissions((prev) => [enriched, ...prev]);
      setStorageSource(source);
      setSubmittedRecord(enriched);
      setSelectedTierId(matchedTier.id);
      setForm({
        fullName: '',
        email: '',
        platform: 'Instagram',
        videoUrl: '',
        videoTitle: '',
        viewsCount: '',
        likesCount: '',
        commentsCount: '',
        proofName: '',
        proofDataUrl: '',
      });
      confetti({ particleCount: 65, spread: 70, origin: { y: 0.7 } });
    } catch {
      setSubmitError('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminStatusChange = async (id, nextStatus) => {
    const note = reviewNotes[id] ?? '';
    setSubmissions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus, reviewerNote: note } : item
      )
    );
    const { source } = await updateRewardSubmissionStatus(id, nextStatus, note);
    setStorageSource(source);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416]">
      {/* 1. UNIFIED 3D GALLERY RING + REWARDS HEADLINE (WITH VIEWS) */}
      <ReelGalleryRing
        showViews={true}
        onSubmitClick={() => {
          setActiveRewardsTab('overview');
          setTimeout(() => scrollToId('rewards-submit'), 60);
        }}
        onBackHome={onBackHome}
      />

      {/* REWARDS SUB-NAVBAR: Overview & Submit | Monthly Top 7 Leaderboard */}
      <div className="sticky top-16 sm:top-20 z-30 bg-[#FAF9F6]/92 backdrop-blur-md border-b border-black/10 py-3 px-5 sm:px-10">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex bg-[#EAE7E1] p-1 rounded-full gap-1">
            <button
              type="button"
              onClick={() => setActiveRewardsTab('overview')}
              className={`px-4 sm:px-5 py-2 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeRewardsTab === 'overview'
                  ? 'bg-[#141416] text-white shadow-sm'
                  : 'text-black/65 hover:text-[#141416]'
              }`}
            >
              ✨ Rewards &amp; Submit
            </button>
            <button
              type="button"
              onClick={() => setActiveRewardsTab('leaderboard')}
              className={`inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeRewardsTab === 'leaderboard'
                  ? 'bg-[#EA493A] text-white shadow-sm'
                  : 'text-black/65 hover:text-[#141416]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              Monthly Top 7 Leaderboard
            </button>
          </div>

          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-black/55">
            Min 1M+ Views · Top 7 Creators Win Every Month
          </span>
        </div>
      </div>

      {activeRewardsTab === 'leaderboard' ? (
        <section className="py-14 sm:py-20 px-5 sm:px-10 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-black/10">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C93325] block mb-2">
                  MONTHLY CREATOR RANKINGS · TOP 7 REWARDED
                </span>
                <h2 className="text-3xl sm:text-5xl font-normal tracking-[-0.03em]">
                  1M+ Views <span className="text-black/45">Top 7 Leaderboard.</span>
                </h2>
                <p className="text-xs sm:text-sm text-black/65 mt-2 max-w-2xl leading-relaxed">
                  Every month, creators with at least <strong>1,000,000 genuine views</strong>{' '}
                  (tagging <strong className="text-[#EA493A]">@bucketlistt</strong>) enter the
                  pool — and the <strong>Top 7 highest-viewed creators</strong> unlock 1 free
                  Bucketlistt adventure + a surprise reward!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveRewardsTab('overview');
                  setTimeout(() => scrollToId('rewards-submit'), 60);
                }}
                className="inline-flex items-center gap-2 bg-[#141416] text-white text-[11px] font-semibold tracking-[0.1em] uppercase px-5 py-3 rounded-full hover:bg-[#EA493A] transition-colors cursor-pointer shrink-0 self-start"
              >
                Submit Your 1M+ Reel →
              </button>
            </div>

            {(() => {
              const liveQualified = submissions
                .filter((s) => Number(s.viewsCount) >= 1000000 && s.status !== 'Rejected')
                .map((s) => ({
                  id: s.id,
                  name: s.fullName,
                  handle: `@${s.fullName.toLowerCase().replace(/\s+/g, '.')}`,
                  platform: s.platform,
                  title: s.videoTitle,
                  views: Number(s.viewsCount),
                  status: s.status,
                  isLiveSubmission: true,
                }));

              const combined = [...liveQualified, ...MONTHLY_LEADERBOARD_SEED].sort(
                (a, b) => b.views - a.views
              );

              return (
                <div className="mt-8 space-y-3">
                  {combined.map((entry, idx) => {
                    const rank = idx + 1;
                    const isTop7 = rank <= 7;
                    const tier = getTierForViews(entry.views);

                    return (
                      <div
                        key={entry.id}
                        className={`rounded-2xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                          isTop7
                            ? 'bg-[#FAF9F6] border-[#141416]/20 shadow-[0_6px_20px_rgba(0,0,0,0.04)]'
                            : 'bg-white border-black/8 opacity-75'
                        }`}
                      >
                        <div className="flex items-start sm:items-center gap-3.5">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                              rank === 1
                                ? 'bg-[#FBBF24] text-[#141416]'
                                : isTop7
                                  ? 'bg-[#141416] text-white'
                                  : 'bg-[#EAE7E1] text-black/60'
                            }`}
                          >
                            #{rank}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm sm:text-base font-semibold text-[#141416]">
                                {entry.name}
                              </span>
                              <span className="text-xs text-black/50">{entry.handle}</span>
                              {isTop7 ? (
                                <span className="bg-[#10B981]/15 text-emerald-800 border border-emerald-300 text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                                  🏆 TOP 7 WINNER
                                </span>
                              ) : (
                                <span className="bg-[#EAE7E1] text-black/60 text-[9px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                                  Qualified · #{rank}
                                </span>
                              )}
                              {entry.isLiveSubmission && (
                                <span className="bg-[#EA493A] text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                                  YOUR SUBMISSION
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-black/65 mt-0.5">
                              {entry.title} · <span className="font-medium">{entry.platform}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                          <div className="text-lg sm:text-xl font-bold text-[#141416]">
                            {formatViewsCompact(entry.views)} Views
                          </div>
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#EA493A]">
                            {isTop7 ? `${tier.badge} · 1-Yr Pass` : 'Needs Top 7 Rank'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </section>
      ) : (
        <>

      {/* 2. ANIMATED 4-STEP HOW IT WORKS STRIP */}
      <section className="py-14 px-5 sm:px-10 bg-[#FAF9F6] border-b border-black/10">
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
          {HOW_IT_WORKS_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.step} delay={idx * 90}>
                <div className="bg-white rounded-2xl p-5 border border-black/8 flex items-start gap-3.5 hover:-translate-y-1.5 hover:shadow-[0_14px_30px_rgba(0,0,0,0.06)] transition-all duration-300 h-full">
                  <div className="w-9 h-9 rounded-full bg-[#FAF9F6] border border-black/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#EA493A]" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono text-black/45">{item.step}</div>
                    <div className="text-sm font-semibold">{item.title}</div>
                    <p className="text-xs text-black/60 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 3. VIEW-CATEGORY DESTINATION SUGGESTER (1-YEAR VALIDITY) */}
      <section id="rewards-tiers" className="py-16 sm:py-20 px-5 sm:px-10 bg-white border-b border-black/10">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C93325] block mb-2">
                  VIEW-CATEGORY REWARDS · 1-YEAR VALIDITY
                </span>
                <h2 className="text-3xl sm:text-4xl font-normal tracking-[-0.03em]">
                  Where Your Views Can Take You
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 bg-[#EAE7E1] px-4 py-2 rounded-full text-[11px] font-medium">
                <Calendar className="w-4 h-4 text-[#EA493A]" />
                1 Free Adventure + Surprise Reward · 1-Yr Valid
              </div>
            </div>
          </Reveal>

          <div className="flex flex-wrap gap-2 pb-6">
            {VIEW_CATEGORY_TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTierId(tier.id)}
                className={`px-4 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase border transition-all duration-200 cursor-pointer hover:scale-[1.03] active:scale-95 ${
                  tier.id === selectedTierId
                    ? 'bg-[#141416] text-white border-[#141416] shadow-sm'
                    : 'bg-[#FAF9F6] text-[#141416] border-black/12 hover:border-black/40'
                }`}
              >
                {tier.range} · {tier.badge}
              </button>
            ))}
          </div>

          <Reveal delay={100}>
            <div
              key={activeTier.id}
              className="grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6] rounded-3xl overflow-hidden border border-black/10 transition-all duration-300"
            >
              <div className="lg:col-span-4 relative min-h-[220px] overflow-hidden">
                <img
                  src={activeTier.image}
                  alt={activeTier.headline}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute bottom-3.5 left-3.5 bg-[#141416]/90 text-white text-[10px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full">
                  {activeTier.validity}
                </div>
              </div>

              <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#EA493A]">
                    {activeTier.badge} · {activeTier.range}
                  </span>
                  <h3 className="text-2xl font-normal tracking-tight mt-1">{activeTier.headline}</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                    {activeTier.suggestions.map((place) => (
                      <a
                        key={place.name}
                        href={BUCKETLISTT_BASE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white border border-black/10 rounded-2xl p-4 hover:border-[#EA493A] hover:-translate-y-1 hover:shadow-md transition-all duration-200 group"
                      >
                        <div className="text-[10px] text-black/50 flex items-center gap-1 mb-1">
                          <MapPin className="w-3 h-3 text-[#EA493A]" />
                          {place.city}
                        </div>
                        <div className="text-xs font-semibold group-hover:text-[#EA493A] transition-colors">
                          {place.name}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                <p className="text-[11px] text-black/55 mt-5 pt-4 border-t border-black/10">
                  Rewards are subject to authenticity verification, approval &amp; availability.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. SUBMIT YOUR ADVENTURE + LIVE VERIFICATION QUEUE */}
      <section id="rewards-submit" className="py-16 sm:py-20 px-5 sm:px-10 bg-[#FAF9F6] border-b border-black/10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Submission Form */}
          <Reveal className="lg:col-span-7">
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C93325] block mb-2">
              EASY SUBMISSION &amp; AUTHENTICITY CHECK
            </span>
            <h2 className="text-3xl font-normal tracking-[-0.03em]">Submit Your Adventure</h2>
            <p className="text-xs text-black/60 mt-1">
              Don&apos;t forget to tag <strong className="text-[#EA493A]">@bucketlistt</strong> in
              your public reel or video before submitting!
            </p>

            {submittedRecord && (
              <div className="mt-5 bg-[#141416] text-white rounded-2xl p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm">
                  <strong className="text-emerald-400 uppercase tracking-wider text-[11px] block">
                    Submitted · Status: Pending
                  </strong>
                  Matched <strong>{submittedRecord.suggestedTier}</strong> (1-Yr Valid upon
                  approval). ID: <span className="font-mono">{submittedRecord.id}</span>
                </div>
              </div>
            )}

            {submitError && (
              <div className="mt-5 bg-red-50 border border-[#EA493A]/30 text-[#C93325] rounded-xl p-3 text-xs">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Full Name *"
                    className="w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#141416] transition-colors"
                  />
                  {errors.fullName && (
                    <p className="text-[11px] text-[#C93325] mt-1">{errors.fullName}</p>
                  )}
                </div>
                <div>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email Address *"
                    className="w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#141416] transition-colors"
                  />
                  {errors.email && (
                    <p className="text-[11px] text-[#C93325] mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <select
                  value={form.platform}
                  onChange={(e) => setForm({ ...form, platform: e.target.value })}
                  className="w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#141416] transition-colors"
                >
                  <option value="Instagram">Instagram</option>
                  <option value="YouTube">YouTube</option>
                  <option value="Other">Other</option>
                </select>
                <div>
                  <input
                    type="number"
                    min="0"
                    value={form.viewsCount}
                    onChange={(e) => setForm({ ...form, viewsCount: e.target.value })}
                    placeholder="Current Views * (Min 1,000,000)"
                    className="w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#141416] transition-colors"
                  />
                  {errors.viewsCount && (
                    <p className="text-[11px] text-[#C93325] mt-1">{errors.viewsCount}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="number"
                  min="0"
                  value={form.likesCount}
                  onChange={(e) => setForm({ ...form, likesCount: e.target.value })}
                  placeholder="Approx. Likes (for authenticity check)"
                  className="w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#141416] transition-colors"
                />
                <input
                  type="number"
                  min="0"
                  value={form.commentsCount}
                  onChange={(e) => setForm({ ...form, commentsCount: e.target.value })}
                  placeholder="Approx. Comments"
                  className="w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#141416] transition-colors"
                />
              </div>

              <div>
                <input
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="Public Video URL * (https://...)"
                  className="w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#141416] transition-colors"
                />
                {errors.videoUrl && (
                  <p className="text-[11px] text-[#C93325] mt-1">{errors.videoUrl}</p>
                )}
              </div>

              <div>
                <input
                  type="text"
                  value={form.videoTitle}
                  onChange={(e) => setForm({ ...form, videoTitle: e.target.value })}
                  placeholder="Video Title *"
                  className="w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#141416] transition-colors"
                />
                {errors.videoTitle && (
                  <p className="text-[11px] text-[#C93325] mt-1">{errors.videoTitle}</p>
                )}
              </div>

              <label className="flex items-center justify-between gap-3 bg-white border border-dashed border-black/25 rounded-xl px-4 py-3 cursor-pointer hover:border-[#141416] transition-colors">
                <span className="text-xs text-black/70 truncate">
                  {form.proofName || 'Upload Insights Screenshot (Optional, max 2MB)'}
                </span>
                <Upload className="w-4 h-4 text-black/60 shrink-0" />
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>

              {livePreCheck && (
                <div
                  className={`rounded-xl px-4 py-2.5 text-xs flex items-center gap-2 border ${
                    livePreCheck.level === 'healthy'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : livePreCheck.level === 'flagged'
                      ? 'bg-red-50 border-red-200 text-[#C93325]'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {livePreCheck.level === 'healthy' ? (
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{livePreCheck.label}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-full bg-[#141416] text-white font-semibold text-xs tracking-[0.12em] uppercase hover:bg-[#EA493A] hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'SUBMIT FOR VERIFICATION'}
              </button>
            </form>
          </Reveal>

          {/* Right Column: Verification Queue & Admin Review */}
          <Reveal delay={120} className="lg:col-span-5 bg-white rounded-2xl p-6 border border-black/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-black/10">
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-black/55 block">
                    VERIFICATION QUEUE ({submissions.length})
                  </span>
                  <h3 className="text-lg font-medium">Submitted Adventures</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAdminMode((prev) => !prev)}
                  className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-wider uppercase border cursor-pointer transition-colors ${
                    adminMode
                      ? 'bg-[#EA493A] text-white border-[#EA493A]'
                      : 'bg-[#FAF9F6] text-[#141416] border-black/15 hover:border-black/40'
                  }`}
                >
                  {adminMode ? 'Admin: ON' : 'Admin Review'}
                </button>
              </div>

              <div className="mt-4 space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {submissions.map((item) => {
                  const tier = getTierForViews(item.viewsCount);
                  return (
                    <div
                      key={item.id}
                      className="bg-[#FAF9F6] rounded-xl p-4 border border-black/8 space-y-2 hover:border-black/25 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold">{item.videoTitle}</div>
                          <div className="text-[11px] text-black/60">
                            {item.fullName} · {item.platform} ·{' '}
                            <strong>{item.viewsCount.toLocaleString()}</strong> views
                          </div>
                          <div className="text-[10px] font-semibold text-[#C93325] mt-0.5">
                            {item.suggestedTier || `${tier.range} · ${tier.badge}`} · 1-Yr Valid
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0 ${
                            STATUS_STYLES[item.status] || STATUS_STYLES.Pending
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      {item.authenticityLabel && (
                        <div className="text-[10px] bg-white px-2.5 py-1 rounded-lg text-black/75 border border-black/5">
                          {item.authenticityLabel}
                        </div>
                      )}

                      <div className="flex items-center gap-3 text-[11px]">
                        <a
                          href={item.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#C93325] font-semibold hover:underline"
                        >
                          Watch Video <ExternalLink className="w-3 h-3" />
                        </a>
                        {item.proofName && (
                          <span className="text-black/55">Proof: {item.proofName}</span>
                        )}
                      </div>

                      {adminMode && (
                        <div className="pt-2 border-t border-black/10 space-y-2">
                          <input
                            type="text"
                            placeholder="Manual audit note..."
                            value={reviewNotes[item.id] ?? item.reviewerNote ?? ''}
                            onChange={(e) =>
                              setReviewNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                            className="w-full bg-white border border-black/10 rounded-lg px-3 py-1.5 text-xs outline-none"
                          />
                          <div className="flex flex-wrap gap-1.5">
                            {['Pending', 'Under Review', 'Approved', 'Rejected'].map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleAdminStatusChange(item.id, st)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase border cursor-pointer transition-colors ${
                                  item.status === st
                                    ? 'bg-[#141416] text-white border-[#141416]'
                                    : 'bg-white text-black/70 border-black/15'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-black/10 flex items-center justify-between text-[10px] text-black/55">
              <span>
                Storage: <strong>{storageSource === 'supabase' ? 'Supabase' : 'Local Browser'}</strong>
              </span>
              <button
                type="button"
                onClick={onBackHome}
                className="font-semibold text-[#141416] hover:text-[#EA493A] cursor-pointer"
              >
                ← Back to Fraidy-Cat
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. ULTRA-COMPACT RULES + TOP 3 FAQS */}
      <section className="py-14 px-5 sm:px-10 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
          <Reveal>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C93325] block mb-2">
              KEY RULES
            </span>
            <h3 className="text-2xl font-normal tracking-tight mb-4">Eligibility</h3>
            <div className="space-y-2.5">
              {KEY_RULES.map((rule, idx) => (
                <div
                  key={idx}
                  className="bg-[#FAF9F6] rounded-xl p-4 border border-black/8 flex items-start gap-3 text-xs sm:text-sm text-black/80"
                >
                  <span className="font-mono font-bold text-[#EA493A]">0{idx + 1}</span>
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={100}>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C93325] block mb-2">
              QUICK ANSWERS
            </span>
            <h3 className="text-2xl font-normal tracking-tight mb-4">FAQ</h3>
            <div className="divide-y divide-black/10 border-t border-b border-black/10 bg-[#FAF9F6] rounded-2xl px-5">
              {TOP_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="text-sm font-medium">{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="text-xs text-black/65 pt-2 pr-6 leading-relaxed">{item.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>
        </>
      )}
    </div>
  );
}
