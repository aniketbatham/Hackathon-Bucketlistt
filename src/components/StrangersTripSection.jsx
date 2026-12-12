import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  Gift,
  HelpCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { MISSIONS, ROAST_BADGES } from '../data/missions';
import {
  clearFattuTagsRemote,
  fetchStrangerMembersRemote,
  fetchStrangerPostVotesRemote,
  joinStrangerTripRemote,
  recordStrangerGuessRemote,
  recordStrangerPostVoteRemote,
} from '../lib/supabaseBackend';

const TIME_SLOTS = [
  'This Weekend · Morning Batch',
  'This Weekend · Sunset Batch',
  'Next Weekend · Sunrise Crew',
];

const SURPRISE_REWARDS = [
  'Free GoPro POV Jump Video',
  'VIP First-Jump Priority Slot',
  'Complimentary Riverside Bonfire & Chai Pass',
  'Free Polaroid Squad Souvenir Pack',
];

const INITIAL_STRANGERS = [
  { id: 's1', name: 'Aarav (Delhi)', vibe: 'Thrill Seeker', secretBadge: 'sher' },
  { id: 's2', name: 'Meera (Chandigarh)', vibe: 'First-Timer', secretBadge: 'fraidy-cat' },
  { id: 's3', name: 'Kabir (Jaipur)', vibe: 'Solo Backpacker', secretBadge: 'kanjoos' },
  { id: 's4', name: 'Riya (Pune)', vibe: 'Weekend Explorer', secretBadge: 'sher' },
  { id: 's5', name: 'Dev (Noida)', vibe: 'Adrenaline Junkie', secretBadge: 'fraidy-cat' },
  { id: 's6', name: 'Sana (Mumbai)', vibe: 'Reel Creator', secretBadge: 'drama' },
  { id: 's7', name: 'Vikram (Gurgaon)', vibe: 'Calm & Steady', secretBadge: 'sher' },
  { id: 's8', name: 'Ananya (Dehradun)', vibe: 'Mountain Kid', secretBadge: 'sher' },
  { id: 's9', name: 'Rohan (Lucknow)', vibe: 'Chill Explorer', secretBadge: 'sher' },
  { id: 's10', name: 'Tara (Bengaluru)', vibe: 'Solo Flyer', secretBadge: 'sher' },
  { id: 's11', name: 'Kunal (Indore)', vibe: 'Hype Starter', secretBadge: 'sher' },
  { id: 's12', name: 'Naina (Ahmedabad)', vibe: 'GoPro Ready', secretBadge: 'sher' },
];

export default function StrangersTripSection({ onIncrementMetric }) {
  const [selectedMissionId, setSelectedMissionId] = useState(MISSIONS[0].id);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [userName, setUserName] = useState('');
  const [joinedSlots, setJoinedSlots] = useState({});
  const [strangers, setStrangers] = useState(INITIAL_STRANGERS);

  const slotKey = `${selectedMissionId}::${timeSlot}`;
  const hasJoined = Boolean(joinedSlots[slotKey]);

  // Secret Fraidy-Cat Guess Game
  const [guessedId, setGuessedId] = useState(null);
  const [revealResult, setRevealResult] = useState(null); // 'won' | 'escaped' | null
  const [rewardWon, setRewardWon] = useState(SURPRISE_REWARDS[0]);
  const [maskRadar, setMaskRadar] = useState(false);

  // Post-Trip Strangers Vote
  const [postVotes, setPostVotes] = useState({});

  useEffect(() => {
    let mounted = true;
    setGuessedId(null);
    setRevealResult(null);
    Promise.all([
      fetchStrangerMembersRemote(selectedMissionId, timeSlot),
      fetchStrangerPostVotesRemote(selectedMissionId, timeSlot),
    ]).then(([remoteMembers, remoteVotes]) => {
      if (!mounted) return;
      if (remoteMembers && remoteMembers.length > 0) {
        const mergedIds = new Set(remoteMembers.map((m) => m.id));
        const remainingDefaults = INITIAL_STRANGERS.filter((s) => !mergedIds.has(s.id));
        setStrangers([...remoteMembers, ...remainingDefaults].slice(0, 20));
      } else {
        setStrangers(INITIAL_STRANGERS);
      }
      if (remoteVotes) {
        setPostVotes(remoteVotes);
      }
    });
    return () => {
      mounted = false;
    };
  }, [selectedMissionId, timeSlot]);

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
      const newMember = {
        id: `s-you-${Date.now().toString(36)}`,
        name: `${trimmed} (You)`,
        vibe: 'Matched Solo',
        secretBadge: 'sher',
      };
      setStrangers((prev) => [newMember, ...prev]);
      setJoinedSlots((prev) => ({ ...prev, [slotKey]: true }));
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      onIncrementMetric('squadsLocked');
      joinStrangerTripRemote(selectedMissionId, timeSlot, newMember);
    }
  };

  const handleUndoMatch = () => {
    setStrangers((prev) => prev.filter((s) => !s.id.startsWith('s-you')));
    setHasJoined(false);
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
        timeSlot,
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
      clearFattuTagsRemote(selectedMissionId, timeSlot);
      recordStrangerGuessRemote({
        missionId: selectedMissionId,
        timeSlot,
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
      timeSlot,
      targetMemberId: personId,
      badgeId,
    });
  };

  const handleBookSolo = () => {
    onIncrementMetric('bucketlisttClicks');
    window.open(mission.bucketlisttUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="strangers-trip-section"
      className="relative z-30 bg-[#0E0E14] text-white py-20 sm:py-28 px-5 sm:px-10 border-t border-white/10 overflow-hidden"
    >
      {/* Subtle Ambient Emerald/Coral Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 45% at 80% 10%, rgba(16, 185, 129, 0.12) 0%, rgba(234, 73, 58, 0.08) 45%, transparent 75%)',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Editorial Dark Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/10">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#10B981] block mb-3">
              SOLO EXPLORERS · MAX 20 STRANGERS PER TRIP
            </span>
            <h2 className="text-4xl sm:text-6xl font-normal tracking-[-0.035em] leading-[1.02]">
              Strangers <span className="text-white/45">Mystery Trip.</span>
            </h2>
            <p className="text-xs sm:text-sm text-white/65 mt-3 max-w-2xl leading-relaxed">
              Don&apos;t wait on your group. Match with solo explorers picking the same activity and
              time slot (max 20 people) — and{' '}
              <strong className="text-white">
                spot the hidden Fraidy-Cat during the trip to win a surprise reward!
              </strong>
            </p>
          </div>

          <div className="inline-flex items-center gap-3 bg-white/5 border border-white/15 backdrop-blur-md px-5 py-3 rounded-full self-start shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            <Users className="w-4 h-4 text-[#10B981]" />
            <span className="text-xs font-semibold tracking-wide text-white">
              {strangers.length} / 20 Explorers Matched
            </span>
          </div>
        </div>

        {/* Step 1 & 2 Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10">
          {/* Left Column: Match Preferences + Dark Radar */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#14141D] rounded-2xl p-6 sm:p-7 border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
              <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/45 block mb-4">
                01 · PICK YOUR SOLO VIBE
              </span>

              {/* Activity Pills */}
              <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60 block mb-2">
                Activity
              </label>
              <div className="flex flex-wrap gap-2 mb-5">
                {MISSIONS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMissionId(m.id)}
                    className={`px-3.5 py-2 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${
                      selectedMissionId === m.id
                        ? 'bg-[#EA493A] text-white border-[#EA493A] shadow-[0_0_20px_rgba(234,73,58,0.35)]'
                        : 'bg-white/5 text-white/75 border-white/10 hover:border-white/30'
                    }`}
                  >
                    {m.shortLabel}
                  </button>
                ))}
              </div>

              {/* Time Window Pills */}
              <label className="text-[11px] font-semibold uppercase tracking-wider text-white/60 block mb-2">
                Same-Time Batch
              </label>
              <div className="flex flex-col gap-2 mb-5">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setTimeSlot(slot)}
                    className={`px-4 py-2.5 rounded-xl text-left text-xs font-medium transition-all cursor-pointer border ${
                      timeSlot === slot
                        ? 'bg-white text-[#111111] border-white font-semibold'
                        : 'bg-white/5 text-white/75 border-white/10 hover:border-white/30'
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
                    className="w-full bg-white/5 border border-white/15 rounded-full px-5 py-3 text-xs sm:text-sm text-white placeholder:text-white/40 outline-none focus:border-white/40"
                  />
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#10B981] text-[#111111] text-[11px] font-bold tracking-[0.1em] uppercase hover:bg-white transition-colors cursor-pointer shadow-[0_8px_24px_rgba(16,185,129,0.28)]"
                  >
                    Match Me Into Strangers Group →
                  </button>
                </form>
              ) : (
                <div className="bg-[#10B981]/15 border border-[#10B981]/35 text-white rounded-2xl p-4 text-xs flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#34D399] mb-0.5">
                      MATCHED · LIVE ✓
                    </div>
                    <span>
                      <strong>{mission.shortLabel}</strong> ({timeSlot})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleUndoMatch}
                    className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-[#EA493A] text-white text-[10px] font-semibold uppercase tracking-wider px-3.5 py-2 rounded-full transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Undo
                  </button>
                </div>
              )}

              <button
                onClick={handleBookSolo}
                className="mt-3 w-full py-3.5 rounded-full bg-white/5 border border-white/15 text-white text-[11px] font-semibold tracking-[0.1em] uppercase flex items-center justify-center gap-1.5 hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
              >
                Book Solo Spot on Bucketlistt
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Dark Glass Secret Group Radar */}
            <div className="bg-gradient-to-b from-[#1A1A26] to-[#12121A] rounded-2xl p-6 sm:p-7 border border-white/12">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#FBBF24]">
                  SECRET GROUP RADAR
                </span>
                <button
                  type="button"
                  onClick={() => setMaskRadar((prev) => !prev)}
                  aria-label={maskRadar ? 'Show Radar Counts' : 'Hide Radar Counts'}
                  title={maskRadar ? 'Show Radar Counts' : 'Hide Radar Counts'}
                  className="w-8 h-8 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {maskRadar ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
              <h3 className="text-2xl font-normal tracking-[-0.02em] text-white">
                Hidden Tags Inside This Group
              </h3>
              <p className="text-xs text-white/65 mt-1.5 leading-relaxed">
                Everyone sees how many Fraidy-Cats or Cheapskates are in the group —{' '}
                <strong className="text-white">but nobody knows WHO they are!</strong>
              </p>

              <div className="grid grid-cols-3 gap-2.5 mt-5">
                <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
                  <div className="text-2xl font-semibold text-[#EA493A]">
                    {maskRadar ? '••' : hiddenCounts['fraidy-cat']}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider mt-0.5 text-white/80">
                    🐔 Fraidy-Cat
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
                  <div className="text-2xl font-semibold text-[#FBBF24]">
                    {maskRadar ? '••' : hiddenCounts.kanjoos}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider mt-0.5 text-white/80">
                    💸 Cheapskate
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
                  <div className="text-2xl font-semibold text-[#34D399]">
                    {maskRadar ? '••' : hiddenCounts.drama}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider mt-0.5 text-white/80">
                    🎭 Drama
                  </div>
                </div>
              </div>

              <div className="mt-4 bg-black/35 border border-white/10 rounded-xl p-3.5 text-[11px] text-white/75 leading-relaxed">
                <strong className="text-white">Rule:</strong> Spot the real Fraidy-Cat during the
                trip to win a <strong className="text-[#FBBF24]">Surprise Experience Reward</strong>{' '}
                (no discounts). If nobody catches them, their{' '}
                <strong className="text-[#10B981]">Fraidy-Cat tag is cleared forever!</strong>
              </div>
            </div>
          </div>

          {/* Right Column: Strangers Bento Cards + Spot Fraidy-Cat + Post-Trip Vote */}
          <div className="lg:col-span-7 bg-[#14141D] rounded-2xl p-6 sm:p-8 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/45">
                    02 · SPOT THE HIDDEN FRAIDY-CAT &amp; POST-TRIP VOTE
                  </span>
                  <h3 className="text-2xl font-normal tracking-[-0.02em] mt-1 text-white">
                    {mission.shortLabel} · {strangers.length}/20 Strangers
                  </h3>
                </div>

                {guessedId && !revealResult && (
                  <button
                    onClick={handleLockGuess}
                    className="inline-flex items-center gap-1.5 bg-[#EA493A] text-white text-[11px] font-semibold tracking-wider uppercase px-5 py-2.5 rounded-full hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Reveal My Guess
                  </button>
                )}
              </div>

              {/* Reveal Banner */}
              {revealResult === 'won' && (
                <div className="mt-5 bg-[#10B981]/15 border border-[#10B981]/40 text-white rounded-2xl p-5 flex items-start gap-3.5">
                  <Gift className="w-6 h-6 text-[#34D399] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#34D399]">
                      NAILED IT · YOU SPOTTED THE HIDDEN FRAIDY-CAT!
                    </div>
                    <p className="text-sm font-medium mt-1 text-white/90">
                      Surprise Reward Unlocked: <strong>{rewardWon}</strong> (Valid on this trip or
                      your next Bucketlistt mission!)
                    </p>
                  </div>
                </div>
              )}

              {revealResult === 'escaped' && (
                <div className="mt-5 bg-[#FBBF24]/15 border border-[#FBBF24]/40 text-white rounded-2xl p-5 flex items-start gap-3.5">
                  <Sparkles className="w-6 h-6 text-[#FBBF24] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#FBBF24]">
                      WRONG GUESS · THE FRAIDY-CAT ESCAPED UNDETECTED!
                    </div>
                    <p className="text-xs text-white/80 mt-1">
                      Nobody spotted them — so the hidden Fraidy-Cat’s tag has been{' '}
                      <strong className="text-white">successfully cleared!</strong>
                    </p>
                  </div>
                </div>
              )}

              {/* 2-Column Strangers Explorer Grid */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[560px] overflow-y-auto pr-1">
                {strangers.map((person) => {
                  const isSelectedGuess = guessedId === person.id;
                  const votedBadgeId = postVotes[person.id];
                  const votedBadge = ROAST_BADGES.find((b) => b.id === votedBadgeId);

                  return (
                    <div
                      key={person.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                        isSelectedGuess
                          ? 'bg-[#EA493A]/15 border-[#EA493A]'
                          : 'bg-white/[0.04] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                          {person.name.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-white flex flex-wrap items-center gap-1.5">
                            <span className="truncate">{person.name}</span>
                            {person.clearedTag && (
                              <span className="bg-[#10B981] text-[#111111] text-[8px] font-bold px-2 py-0.5 rounded-full uppercase">
                                TAG CLEARED ✓
                              </span>
                            )}
                            {revealResult &&
                              person.secretBadge === 'fraidy-cat' &&
                              !person.clearedTag && (
                                <span className="bg-[#EA493A] text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase">
                                  WAS HIDDEN FRAIDY-CAT 🐔
                                </span>
                              )}
                          </div>
                          <div className="text-[11px] text-white/50 flex items-center gap-1.5 mt-0.5">
                            <span>{person.vibe}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5">
                              <HelpCircle className="w-3 h-3" />
                              Secret Tag Hidden
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                        <button
                          onClick={() => {
                            setGuessedId(person.id);
                            setRevealResult(null);
                          }}
                          className={`px-3 py-1.5 rounded-full text-[9px] font-semibold tracking-wider uppercase transition-colors cursor-pointer border ${
                            isSelectedGuess
                              ? 'bg-[#EA493A] text-white border-[#EA493A]'
                              : 'bg-white/5 text-white/75 border-white/15 hover:border-white/40'
                          }`}
                        >
                          {isSelectedGuess ? 'Suspect Selected' : 'Spot as Fraidy-Cat?'}
                        </button>

                        {/* Post-trip quick roast vote with instant hover meaning tooltips */}
                        <div className="flex items-center gap-1 bg-black/35 p-1 rounded-full">
                          {ROAST_BADGES.map((b) => (
                            <div key={b.id} className="relative group/tip">
                              <button
                                type="button"
                                aria-label={b.label}
                                onClick={() => handlePostVote(person.id, b.id)}
                                className={`w-6 h-6 rounded-full text-[11px] flex items-center justify-center transition-transform cursor-pointer ${
                                  votedBadgeId === b.id
                                    ? 'bg-white scale-110'
                                    : 'opacity-65 hover:opacity-100 hover:scale-110'
                                }`}
                              >
                                {b.emoji}
                              </button>
                              <div className="pointer-events-none opacity-0 group-hover/tip:opacity-100 translate-y-1 group-hover/tip:translate-y-0 transition-all duration-150 absolute bottom-full right-0 mb-2 z-50 w-44 bg-[#0B0B10] border border-white/15 text-white text-[10px] rounded-xl px-3 py-2 shadow-xl">
                                <div className="font-bold uppercase tracking-wider text-[#EA493A]">
                                  {b.emoji} {b.label}
                                </div>
                                <div className="text-white/75 mt-0.5 leading-snug">{b.desc}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {votedBadge && (
                        <div className="text-[9px] font-bold uppercase tracking-wider text-[#FBBF24]">
                          Voted: {votedBadge.emoji} {votedBadge.label}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/55">
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#EA493A]" />
                Max group size: 20 strangers · Suggested tags only — members choose their own votes.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
