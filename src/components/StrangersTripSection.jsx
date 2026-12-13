import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowUpRight,
  Calendar,
  Eye,
  EyeOff,
  Gift,
  HelpCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { MISSIONS, ROAST_BADGES } from '../data/missions';
import YohakuTunnelHero from './YohakuTunnelHero';
import {
  clearFattuTagsRemote,
  fetchStrangerMembersRemote,
  fetchStrangerPostVotesRemote,
  joinStrangerTripRemote,
  recordStrangerGuessRemote,
  recordStrangerPostVoteRemote,
} from '../lib/supabaseBackend';

const TIME_SLOTS = [
  'Morning Batch (07:00 AM)',
  'Sunset Batch (04:30 PM)',
  'Sunrise Crew (05:30 AM)',
];

const GROUP_PREFERENCES = [
  { id: 'all', label: 'All Vibes / Mixed', vibeTag: 'Mixed Explorer' },
  { id: 'adrenaline', label: 'Adrenaline Junkies', vibeTag: 'Adrenaline Junkie' },
  { id: 'creators', label: 'Reel & Photo Creators', vibeTag: 'Reel Creator' },
  { id: 'chill', label: 'Chill & First-Timers', vibeTag: 'First-Timer' },
  { id: 'backpackers', label: 'Solo Backpackers', vibeTag: 'Solo Backpacker' },
  { id: 'women', label: 'Women-Only Crew', vibeTag: 'Women-Only Explorer' },
];

const formatIsoDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (iso) => {
  try {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
};

const getRollingDateBounds = () => {
  const today = new Date();
  const max = new Date(today);
  max.setMonth(max.getMonth() + 3);
  const nextWeekend = new Date(today);
  const day = nextWeekend.getDay();
  const daysToSat = (6 - day + 7) % 7 || 7;
  nextWeekend.setDate(nextWeekend.getDate() + daysToSat);
  const nextMonth = new Date(today);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  return {
    minDate: formatIsoDate(today),
    maxDate: formatIsoDate(max),
    weekendDate: formatIsoDate(nextWeekend),
    nextMonthDate: formatIsoDate(nextMonth),
  };
};

const SURPRISE_REWARDS = [
  'Free GoPro POV Jump Video',
  'VIP First-Jump Priority Slot',
  'Complimentary Riverside Bonfire & Chai Pass',
  'Free Polaroid Squad Souvenir Pack',
];

const INITIAL_STRANGERS = [
  { id: 's1', name: 'Aarav (Delhi)', vibe: 'Thrill Seeker', pref: 'adrenaline', secretBadge: 'sher' },
  { id: 's2', name: 'Meera (Chandigarh)', vibe: 'First-Timer', pref: 'chill', secretBadge: 'fraidy-cat' },
  { id: 's3', name: 'Kabir (Jaipur)', vibe: 'Solo Backpacker', pref: 'backpackers', secretBadge: 'kanjoos' },
  { id: 's4', name: 'Riya (Pune)', vibe: 'Women-Only Crew', pref: 'women', secretBadge: 'sher' },
  { id: 's5', name: 'Dev (Noida)', vibe: 'Adrenaline Junkie', pref: 'adrenaline', secretBadge: 'fraidy-cat' },
  { id: 's6', name: 'Sana (Mumbai)', vibe: 'Reel Creator', pref: 'creators', secretBadge: 'drama' },
  { id: 's7', name: 'Vikram (Gurgaon)', vibe: 'Calm & Steady', pref: 'chill', secretBadge: 'sher' },
  { id: 's8', name: 'Ananya (Dehradun)', vibe: 'Women-Only Crew', pref: 'women', secretBadge: 'sher' },
  { id: 's9', name: 'Rohan (Lucknow)', vibe: 'Solo Backpacker', pref: 'backpackers', secretBadge: 'sher' },
  { id: 's10', name: 'Tara (Bengaluru)', vibe: 'Reel Creator', pref: 'creators', secretBadge: 'sher' },
  { id: 's11', name: 'Kunal (Indore)', vibe: 'Adrenaline Junkie', pref: 'adrenaline', secretBadge: 'sher' },
  { id: 's12', name: 'Naina (Ahmedabad)', vibe: 'Women-Only Crew', pref: 'women', secretBadge: 'sher' },
];

export default function StrangersTripSection({ onIncrementMetric, onBackHome }) {
  const dateBounds = useMemo(() => getRollingDateBounds(), []);
  const [selectedMissionId, setSelectedMissionId] = useState(MISSIONS[0].id);
  const [tripDate, setTripDate] = useState(() => getRollingDateBounds().weekendDate);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [preference, setPreference] = useState('all');
  const [userName, setUserName] = useState('');
  const [joinedSlots, setJoinedSlots] = useState({});
  const [strangers, setStrangers] = useState(INITIAL_STRANGERS);

  const slotKey = `${selectedMissionId}::${tripDate}::${timeSlot}::${preference}`;
  const hasJoined = Boolean(joinedSlots[slotKey]);

  // Secret Fraidy-Cat Guess Game
  const [guessedId, setGuessedId] = useState(null);
  const [revealResult, setRevealResult] = useState(null); // 'won' | 'escaped' | null
  const [rewardWon, setRewardWon] = useState(SURPRISE_REWARDS[0]);
  const [maskRadar, setMaskRadar] = useState(false);

  // Post-Trip Strangers Vote
  const [postVotes, setPostVotes] = useState({});

  const remoteSlotTag = `${tripDate}::${timeSlot}::${preference}`;

  useEffect(() => {
    let mounted = true;
    setGuessedId(null);
    setRevealResult(null);
    const defaultFiltered =
      preference === 'all'
        ? INITIAL_STRANGERS
        : INITIAL_STRANGERS.filter(
            (s) => s.pref === preference || s.secretBadge === 'fraidy-cat'
          );

    Promise.all([
      fetchStrangerMembersRemote(selectedMissionId, remoteSlotTag),
      fetchStrangerPostVotesRemote(selectedMissionId, remoteSlotTag),
    ]).then(([remoteMembers, remoteVotes]) => {
      if (!mounted) return;
      if (remoteMembers && remoteMembers.length > 0) {
        const mergedIds = new Set(remoteMembers.map((m) => m.id));
        const remainingDefaults = defaultFiltered.filter((s) => !mergedIds.has(s.id));
        setStrangers([...remoteMembers, ...remainingDefaults].slice(0, 20));
      } else {
        setStrangers(defaultFiltered);
      }
      if (remoteVotes) {
        setPostVotes(remoteVotes);
      }
    });
    return () => {
      mounted = false;
    };
  }, [selectedMissionId, remoteSlotTag, preference]);

  const mission = useMemo(
    () => MISSIONS.find((m) => m.id === selectedMissionId) || MISSIONS[0],
    [selectedMissionId]
  );

  // Hidden badge counts shown to everyone WITHOUT revealing who has them
  const hiddenCounts = useMemo(() => {
    const counts = { 'fraidy-cat': 0, kanjoos: 0, drama: 0, sher: 0 };
    strangers.forEach((s) => {
      counts[s.secretBadge] = (counts[s.secretBadge] || 0) + 1;
    });
    return counts;
  }, [strangers]);

  const handleJoinStrangers = (e) => {
    e.preventDefault();
    const trimmed = userName.trim() || 'You (Solo Explorer)';
    if (strangers.length >= 20) return;

    if (!hasJoined) {
      const prefObj = GROUP_PREFERENCES.find((p) => p.id === preference) || GROUP_PREFERENCES[0];
      const newMember = {
        id: `s-you-${Date.now().toString(36)}`,
        name: `${trimmed} (You)`,
        vibe: prefObj.vibeTag,
        pref: preference,
        secretBadge: 'sher',
      };
      setStrangers((prev) => [newMember, ...prev]);
      setJoinedSlots((prev) => ({ ...prev, [slotKey]: true }));
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      onIncrementMetric('squadsLocked');
      joinStrangerTripRemote(selectedMissionId, remoteSlotTag, newMember);
    }
  };

  const handleUndoMatch = () => {
    setStrangers((prev) => prev.filter((s) => !s.id.startsWith('s-you')));
    setJoinedSlots((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
    setGuessedId(null);
    setRevealResult(null);
  };

  const handleLockGuess = () => {
    if (!guessedId) return;
    const target = strangers.find((s) => s.id === guessedId);
    if (!target) return;

    if (target.secretBadge === 'fraidy-cat') {
      const randomReward =
        SURPRISE_REWARDS[Math.floor(Math.random() * SURPRISE_REWARDS.length)];
      setRewardWon(randomReward);
      setRevealResult('won');
      confetti({ particleCount: 80, spread: 75, origin: { y: 0.65 } });
      recordStrangerGuessRemote({
        missionId: selectedMissionId,
        timeSlot: remoteSlotTag,
        guesserName: userName.trim() || 'Solo Explorer',
        guessedMemberId: guessedId,
        result: 'won',
        rewardWon: randomReward,
      });
    } else {
      // Nobody caught the real Fraidy-Cat — they clear their tag!
      setRevealResult('escaped');
      setStrangers((prev) =>
        prev.map((s) =>
          s.secretBadge === 'fraidy-cat' ? { ...s, secretBadge: 'sher', clearedTag: true } : s
        )
      );
      clearFattuTagsRemote(selectedMissionId, remoteSlotTag);
      recordStrangerGuessRemote({
        missionId: selectedMissionId,
        timeSlot: remoteSlotTag,
        guesserName: userName.trim() || 'Solo Explorer',
        guessedMemberId: guessedId,
        result: 'escaped',
      });
    }
  };

  const handlePostVote = (personId, badgeId) => {
    setPostVotes((prev) => ({ ...prev, [personId]: badgeId }));
    recordStrangerPostVoteRemote({
      missionId: selectedMissionId,
      timeSlot: remoteSlotTag,
      targetMemberId: personId,
      badgeId,
    });
  };

  const handleBookSolo = () => {
    onIncrementMetric('bucketlisttClicks');
    window.open(mission.bucketlisttUrl, '_blank', 'noopener,noreferrer');
  };

  const scrollToBlock = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#141416]">
      <YohakuTunnelHero
        matchedCount={strangers.length}
        onStartMatch={() => scrollToBlock('strangers-matcher')}
        onSeeRadar={() => scrollToBlock('strangers-radar')}
        onBackHome={onBackHome}
      />

      <section
        id="strangers-matcher"
        className="relative z-30 bg-[#F3F1EC] text-[#141416] py-16 sm:py-24 px-5 sm:px-10"
      >
      <div className="max-w-6xl mx-auto">
        {/* KILN Studio Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-black/10">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C93325] block mb-3">
              SOLO EXPLORERS · MAX 20 STRANGERS PER TRIP
            </span>
            <h2 className="text-4xl sm:text-6xl font-normal tracking-[-0.035em] leading-[1.02]">
              Strangers <span className="text-black/65">Mystery Trip.</span>
            </h2>
            <p className="text-xs sm:text-sm text-black/65 mt-3 max-w-2xl leading-relaxed">
              Don&apos;t wait on your group. Match with solo explorers picking the same activity and
              time slot (max 20 people) — and{' '}
              <strong className="text-[#141416]">
                spot the hidden Fraidy-Cat during the trip to win a surprise reward!
              </strong>
            </p>
          </div>

          <div className="inline-flex items-center gap-3 bg-white border border-black/10 px-5 py-3 rounded-full self-start shrink-0">
            <Users className="w-4 h-4 text-[#EA493A]" />
            <span className="text-xs font-semibold tracking-wide">
              {strangers.length} / 20 Explorers Matched
            </span>
          </div>
        </div>

        {/* Step 1: Activity & Time Preference Matcher */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10">
          {/* Left Column: Match Preferences + Secret Counts */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-black/8">
              <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-black/45 block mb-4">
                01 · PICK YOUR SOLO VIBE
              </span>

              {/* Activity Pills */}
              <label className="text-[11px] font-semibold uppercase tracking-wider text-black/60 block mb-2">
                Activity
              </label>
              <div className="flex flex-wrap gap-2 mb-5">
                {MISSIONS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMissionId(m.id)}
                    className={`px-3.5 py-2 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${
                      selectedMissionId === m.id
                        ? 'bg-[#141416] text-white border-[#141416]'
                        : 'bg-[#FAF9F6] text-black/70 border-black/10 hover:border-black/30'
                    }`}
                  >
                    {m.shortLabel}
                  </button>
                ))}
              </div>

              {/* Pre-Book Date (Rolling up to 3 Months Ahead) */}
              <div className="mb-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-black/60 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#EA493A]" />
                    Pre-Book Date (Up to 3 Months)
                  </label>
                  <span className="text-[10px] font-medium text-black/45">
                    Till {formatDisplayDate(dateBounds.maxDate)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {[
                    { label: 'This Weekend', val: dateBounds.weekendDate },
                    { label: 'Next Month', val: dateBounds.nextMonthDate },
                    { label: '+3 Months', val: dateBounds.maxDate },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setTripDate(preset.val)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer border ${
                        tripDate === preset.val
                          ? 'bg-[#141416] text-white border-[#141416]'
                          : 'bg-[#FAF9F6] text-black/70 border-black/10 hover:border-black/30'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <input
                  type="date"
                  min={dateBounds.minDate}
                  max={dateBounds.maxDate}
                  value={tripDate}
                  onChange={(e) => {
                    if (e.target.value) setTripDate(e.target.value);
                  }}
                  className="w-full bg-[#FAF9F6] border border-black/12 rounded-xl px-4 py-2.5 text-xs font-medium text-[#141416] outline-none focus:border-[#141416]"
                />
              </div>

              {/* Group Vibe / Preference */}
              <div className="mb-5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-black/60 block mb-2">
                  Group Preference
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {GROUP_PREFERENCES.map((pref) => (
                    <button
                      key={pref.id}
                      type="button"
                      onClick={() => setPreference(pref.id)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer border ${
                        preference === pref.id
                          ? 'bg-[#141416] text-white border-[#141416]'
                          : 'bg-[#FAF9F6] text-black/70 border-black/10 hover:border-black/30'
                      }`}
                    >
                      {pref.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Window Pills */}
              <label className="text-[11px] font-semibold uppercase tracking-wider text-black/60 block mb-2">
                Same-Time Batch
              </label>
              <div className="flex flex-col gap-2 mb-5">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setTimeSlot(slot)}
                    className={`px-4 py-2.5 rounded-xl text-left text-xs font-medium transition-all cursor-pointer border ${
                      timeSlot === slot
                        ? 'bg-[#141416] text-white border-[#141416]'
                        : 'bg-[#FAF9F6] text-black/75 border-black/10 hover:border-black/30'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>

              {/* Join Strangers Squad Form */}
              {!hasJoined ? (
                <form onSubmit={handleJoinStrangers} className="space-y-3 pt-2">
                  <input
                    type="text"
                    placeholder="Your name & city (e.g. Aryan, Delhi)"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-black/10 rounded-full px-5 py-3 text-xs sm:text-sm outline-none focus:ring-1 focus:ring-[#141416]"
                  />
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#EA493A] text-white text-[11px] font-semibold tracking-[0.1em] uppercase hover:bg-[#141416] transition-colors cursor-pointer"
                  >
                    Match Me Into Strangers Group →
                  </button>
                </form>
              ) : (
                <div className="bg-[#141416] text-white rounded-2xl p-4 text-xs flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#EA493A] mb-0.5">
                      MATCHED · LIVE ✓
                    </div>
                    <span>
                      <strong>{mission.shortLabel}</strong> · {formatDisplayDate(tripDate)} ({timeSlot})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleUndoMatch}
                    className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-[#EA493A] text-white text-[10px] font-semibold uppercase tracking-wider px-3.5 py-2 rounded-full transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Undo
                  </button>
                </div>
              )}

              <button
                onClick={handleBookSolo}
                className="mt-3 w-full py-3.5 rounded-full bg-white border border-black/15 text-[#141416] text-[11px] font-semibold tracking-[0.1em] uppercase flex items-center justify-center gap-1.5 hover:bg-[#141416] hover:text-white transition-colors cursor-pointer"
              >
                Book Solo Spot on Bucketlistt
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] text-emerald-800 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>8-Week Emergency Flexi-Pass · Zero deduction if rescheduled</span>
              </div>
            </div>

            {/* Studio Stone Card: Hidden Badge Radar (NO NAMES REVEALED!) */}
            <div id="strangers-radar" className="bg-[#EAE7E1] rounded-2xl p-6 sm:p-7 border border-black/8">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-black/65">
                  SECRET GROUP RADAR
                </span>
                <button
                  type="button"
                  onClick={() => setMaskRadar((prev) => !prev)}
                  aria-label={maskRadar ? 'Show Radar Counts' : 'Hide Radar Counts'}
                  title={maskRadar ? 'Show Radar Counts' : 'Hide Radar Counts'}
                  className="w-8 h-8 rounded-full bg-white/85 border border-black/10 text-[#141416] hover:bg-[#141416] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  {maskRadar ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
              <h3 className="text-2xl font-normal tracking-[-0.02em] text-[#141416]">
                Hidden Tags Inside This Group
              </h3>
              <p className="text-xs text-black/65 mt-1.5 leading-relaxed">
                Everyone sees how many Fraidy-Cats or Cheapskates are in the group —{' '}
                <strong>but nobody knows WHO they are!</strong>
              </p>

              <div className="grid grid-cols-3 gap-2.5 mt-5">
                <div className="bg-white rounded-xl p-3.5 text-center">
                  <div className="text-2xl font-semibold text-[#EA493A]">
                    {maskRadar ? '••' : hiddenCounts['fraidy-cat']}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
                    🐔 Fraidy-Cat
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3.5 text-center">
                  <div className="text-2xl font-semibold text-[#141416]">
                    {maskRadar ? '••' : hiddenCounts.kanjoos}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
                    💸 Cheapskate
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3.5 text-center">
                  <div className="text-2xl font-semibold text-[#141416]">
                    {maskRadar ? '••' : hiddenCounts.drama}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
                    🎭 Drama
                  </div>
                </div>
              </div>

              <div className="mt-4 bg-white/85 rounded-xl p-3.5 text-[11px] text-black/75 leading-relaxed">
                <strong>Rule:</strong> Spot the real Fraidy-Cat during the trip to win a{' '}
                <strong>Surprise Experience Reward</strong> (no discounts). If nobody catches them,
                their <strong>Fraidy-Cat tag is cleared forever!</strong>
              </div>
            </div>
          </div>

          {/* Right Column: Strangers Roster + Spot The Fraidy-Cat + Post-Trip Vote */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-black/8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-black/10">
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-black/45">
                    02 · SPOT THE HIDDEN FRAIDY-CAT & POST-TRIP VOTE
                  </span>
                  <h3 className="text-2xl font-normal tracking-[-0.02em] mt-1">
                    {mission.shortLabel} · {strangers.length}/20 Strangers
                  </h3>
                </div>

                {guessedId && !revealResult && (
                  <button
                    onClick={handleLockGuess}
                    className="inline-flex items-center gap-1.5 bg-[#EA493A] text-white text-[11px] font-semibold tracking-wider uppercase px-5 py-2.5 rounded-full hover:bg-[#141416] transition-colors cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Reveal My Guess
                  </button>
                )}
              </div>

              {/* Reveal Banner */}
              {revealResult === 'won' && (
                <div className="mt-5 bg-[#141416] text-white rounded-2xl p-5 flex items-start gap-3.5">
                  <Gift className="w-6 h-6 text-[#EA493A] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#EA493A]">
                      NAILED IT · YOU SPOTTED THE HIDDEN FRAIDY-CAT!
                    </div>
                    <p className="text-sm font-medium mt-1">
                      Surprise Reward Unlocked: <strong>{rewardWon}</strong> (Valid on this trip or
                      your next Bucketlistt mission!)
                    </p>
                  </div>
                </div>
              )}

              {revealResult === 'escaped' && (
                <div className="mt-5 bg-[#FAF9F6] border border-black/15 rounded-2xl p-5 flex items-start gap-3.5">
                  <Sparkles className="w-6 h-6 text-[#141416] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#141416]">
                      WRONG GUESS · THE FRAIDY-CAT ESCAPED UNDETECTED!
                    </div>
                    <p className="text-xs text-black/70 mt-1">
                      Nobody spotted them — so the hidden Fraidy-Cat’s tag has been{' '}
                      <strong>successfully cleared!</strong>
                    </p>
                  </div>
                </div>
              )}

              {/* Strangers List (Hairline Studio Rows) */}
              <div className="mt-5 divide-y divide-black/10 border-t border-b border-black/10 max-h-[500px] overflow-y-auto pr-1">
                {strangers.map((person) => {
                  const isSelectedGuess = guessedId === person.id;
                  const votedBadgeId = postVotes[person.id];
                  const votedBadge = ROAST_BADGES.find((b) => b.id === votedBadgeId);

                  return (
                    <div
                      key={person.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#FAF9F6] border border-black/8 text-[#141416] text-xs font-semibold flex items-center justify-center shrink-0">
                          {person.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-medium flex items-center gap-2">
                            {person.name}
                            {person.clearedTag && (
                              <span className="bg-[#141416] text-white text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase">
                                TAG CLEARED ✓
                              </span>
                            )}
                            {revealResult &&
                              person.secretBadge === 'fraidy-cat' &&
                              !person.clearedTag && (
                                <span className="bg-[#EA493A] text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                                  WAS HIDDEN FRAIDY-CAT 🐔
                                </span>
                              )}
                          </div>
                          <div className="text-[11px] text-black/45 flex items-center gap-1.5">
                            <span>{person.vibe}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5">
                              <HelpCircle className="w-3 h-3" />
                              Secret Tag Hidden
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Guess Button + Post-Trip Quick Vote */}
                      <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center">
                        <button
                          onClick={() => {
                            setGuessedId(person.id);
                            setRevealResult(null);
                          }}
                          className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-wider uppercase transition-colors cursor-pointer border ${
                            isSelectedGuess
                              ? 'bg-[#EA493A] text-white border-[#EA493A]'
                              : 'bg-white text-black/70 border-black/15 hover:border-black/40'
                          }`}
                        >
                          {isSelectedGuess ? 'Suspect Selected' : 'Spot as Fraidy-Cat?'}
                        </button>

                        {/* Post-trip quick roast vote with instant hover meaning tooltips */}
                        <div className="flex items-center gap-1 bg-[#FAF9F6] p-1 rounded-full">
                          {ROAST_BADGES.map((b) => (
                            <div key={b.id} className="relative group/tip">
                              <button
                                type="button"
                                aria-label={b.label}
                                onClick={() => handlePostVote(person.id, b.id)}
                                className={`w-7 h-7 rounded-full text-[12px] flex items-center justify-center transition-transform cursor-pointer ${
                                  votedBadgeId === b.id
                                    ? 'bg-[#141416] scale-110'
                                    : 'opacity-65 hover:opacity-100 hover:scale-110'
                                }`}
                              >
                                {b.emoji}
                              </button>
                              <div className="pointer-events-none opacity-0 group-hover/tip:opacity-100 translate-y-1 group-hover/tip:translate-y-0 transition-all duration-150 absolute bottom-full right-0 mb-2 z-50 w-44 bg-[#141416] text-white text-[10px] rounded-xl px-3 py-2 shadow-xl">
                                <div className="font-bold uppercase tracking-wider text-[#EA493A]">
                                  {b.emoji} {b.label}
                                </div>
                                <div className="text-white/75 mt-0.5 leading-snug">{b.desc}</div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {votedBadge && (
                          <span className="text-[9px] font-bold uppercase tracking-wider text-black/60">
                            {votedBadge.label.split(' ')[1] || votedBadge.label}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-black/55">
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#EA493A]" />
                Max group size: 20 strangers · Suggested tags only — members choose their own votes.
              </span>
            </div>
          </div>
        </div>
      </div>
      </section>
    </div>
  );
}
