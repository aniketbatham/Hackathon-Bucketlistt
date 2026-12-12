import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Download,
  Eye,
  Plus,
  RefreshCw,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { MISSIONS, ROAST_BADGES } from '../data/missions';
import { downloadStoryPoster } from '../utils/posterGenerator';
import {
  fetchSquadChallengeRemote,
  saveSquadChallengeRemote,
} from '../lib/supabaseBackend';

const DEFAULT_PLAYERS = [
  { id: 'p1', name: 'You (Captain)', status: 'locked', role: 'Mission Starter', redeemed: false },
  { id: 'p2', name: 'Aman', status: 'pending', role: 'At Risk of Fattu', redeemed: false },
  { id: 'p3', name: 'Rohit', status: 'pending', role: 'At Risk of Fattu', redeemed: false },
  { id: 'p4', name: 'Kabir', status: 'fattu', role: 'Chickened Out', redeemed: false },
];

export default function SquadGameArena({
  selectedMissionId,
  onSelectMissionId,
  activeTab,
  onChangeTab,
  onIncrementMetric,
}) {
  const [challengeId, setChallengeId] = useState(() => {
    try {
      const existing = localStorage.getItem('squadbet_challenge_id_v1');
      if (existing) return existing;
      const created = `sq_${Date.now().toString(36)}`;
      localStorage.setItem('squadbet_challenge_id_v1', created);
      return created;
    } catch {
      return `sq_${Date.now().toString(36)}`;
    }
  });
  const [squadName, setSquadName] = useState('Hostel 4 Gang');
  const [players, setPlayers] = useState(DEFAULT_PLAYERS);
  const [newFriendName, setNewFriendName] = useState('');
  const [showPovModal, setShowPovModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [screamBet, setScreamBet] = useState('Aman');
  const [completedDares, setCompletedDares] = useState([]);
  const [roastVotes, setRoastVotes] = useState({
    p1: 'sher',
    p2: 'kanjoos',
    p3: 'drama',
    p4: 'fattu',
  });

  const [secondsLeft, setSecondsLeft] = useState(23 * 3600 + 54 * 60 + 18);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      const hash = window.location.hash;
      if (hash && hash.startsWith('#challenge=')) {
        const raw = decodeURIComponent(hash.replace('#challenge=', ''));
        const parsed = JSON.parse(atob(raw));
        if (parsed.id) setChallengeId(parsed.id);
        if (parsed.squadName) setSquadName(parsed.squadName);
        if (parsed.missionId) onSelectMissionId(parsed.missionId);
        if (Array.isArray(parsed.players) && parsed.players.length > 0) {
          setPlayers(parsed.players);
        }
        requestAnimationFrame(() => {
          document.getElementById('game-arena-section')?.scrollIntoView({ behavior: 'smooth' });
        });
      } else {
        fetchSquadChallengeRemote(challengeId).then((remote) => {
          if (!remote) return;
          if (remote.squadName) setSquadName(remote.squadName);
          if (remote.missionId) onSelectMissionId(remote.missionId);
          if (Array.isArray(remote.players) && remote.players.length > 0) {
            setPlayers(remote.players);
          }
          if (remote.screamBet) setScreamBet(remote.screamBet);
          if (Array.isArray(remote.completedDares)) setCompletedDares(remote.completedDares);
          if (remote.roastVotes) setRoastVotes(remote.roastVotes);
        });
      }
    } catch {
      // Ignore malformed hash
    }
  }, [onSelectMissionId, challengeId]);

  useEffect(() => {
    saveSquadChallengeRemote({
      id: challengeId,
      squadName,
      missionId: selectedMissionId,
      players,
      screamBet,
      completedDares,
      roastVotes,
    });
  }, [challengeId, squadName, selectedMissionId, players, screamBet, completedDares, roastVotes]);

  const mission = useMemo(
    () => MISSIONS.find((m) => m.id === selectedMissionId) || MISSIONS[0],
    [selectedMissionId]
  );

  const lockedCount = players.filter((p) => p.status === 'locked').length;
  const fattuCount = players.filter((p) => p.status === 'fattu').length;
  const pendingCount = players.filter((p) => p.status === 'pending').length;

  const formatTimer = (secs) => {
    const h = String(Math.floor(secs / 3600)).padStart(2, '0');
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const buildShareUrl = () => {
    const payload = { squadName, missionId: mission.id, players };
    const encoded = btoa(JSON.stringify(payload));
    return `${window.location.origin}${window.location.pathname}#challenge=${encodeURIComponent(
      encoded
    )}`;
  };

  const handleCopyShareLink = () => {
    const url = buildShareUrl();
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    onIncrementMetric('cardsShared');
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleWhatsAppChallenge = () => {
    const url = buildShareUrl();
    const pendingNames = players
      .filter((p) => p.status === 'pending')
      .map((p) => p.name)
      .join(', ');
    const text = `FATTU CHALLENGE — ${mission.title}\nSquad: ${squadName}\nSirf ₹${mission.lockPrice} (10%) deke slot lock karna hai.\nAt Risk of FATTU: ${
      pendingNames || 'Everyone not locked yet!'
    }\n24h mein ACCEPT CHALLENGE dabao warna CERTIFIED FATTU stamp lag jayega:\n${url}`;
    onIncrementMetric('cardsShared');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleAddFriend = (e) => {
    e.preventDefault();
    const trimmed = newFriendName.trim();
    if (!trimmed) return;
    setPlayers((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: trimmed,
        status: 'pending',
        role: 'At Risk of Fattu',
        redeemed: false,
      },
    ]);
    setNewFriendName('');
    onIncrementMetric('challengesCreated');
  };

  const handlePlayerDecision = (id, decision) => {
    if (decision === 'locked') {
      confetti({ particleCount: 55, spread: 65, origin: { y: 0.7 } });
      onIncrementMetric('squadsLocked');
    }
    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (decision === 'locked') {
          return { ...p, status: 'locked', role: 'Locked In' };
        }
        return { ...p, status: 'fattu', role: 'Chickened Out' };
      })
    );
  };

  const handleToggleDare = (idx) => {
    setCompletedDares((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.75 } });
      return [...prev, idx];
    });
  };

  const handleVoteBadge = (playerId, badgeId) => {
    setRoastVotes((prev) => ({ ...prev, [playerId]: badgeId }));
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, redeemed: false } : p))
    );
  };

  const handleSimulateRedeem = (playerId) => {
    confetti({ particleCount: 70, spread: 80, origin: { y: 0.65 } });
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === playerId ? { ...p, status: 'locked', redeemed: true, role: 'Badge Shattered' } : p
      )
    );
    setRoastVotes((prev) => ({ ...prev, [playerId]: 'sher' }));
  };

  const handleBookBucketlistt = () => {
    onIncrementMetric('bucketlisttClicks');
    window.open(mission.bucketlisttUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadPoster = () => {
    onIncrementMetric('cardsShared');
    downloadStoryPoster({ squadName, mission, players, votes: roastVotes });
  };

  const hypePercent = Math.round((completedDares.length / mission.dares.length) * 100);

  return (
    <section
      id="game-arena-section"
      className="relative z-30 bg-white text-[#111111] py-20 sm:py-28 px-5 sm:px-10 border-t border-black/10"
    >
      <div className="max-w-6xl mx-auto">
        {/* KILN Studio Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-black/10">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-black/45 block mb-3">
              INTERACTIVE SQUAD ARENA · ZERO SIGN-UP
            </span>
            <h2 className="text-4xl sm:text-6xl font-normal tracking-[-0.035em] leading-[1.02]">
              Play the <span className="text-black/40">Trip Game.</span>
            </h2>
          </div>

          {/* Minimal Studio Pill Switcher */}
          <div className="inline-flex bg-[#F3F4F6] p-1 rounded-full self-start">
            {[
              { id: 'level1', label: '01 · Fattu Dare' },
              { id: 'level2', label: '02 · Live Dares' },
              { id: 'level3', label: '03 · Roast & Redeem' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`px-4 sm:px-5 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.06em] uppercase transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#111111] text-white shadow-sm'
                    : 'text-black/55 hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Minimal Horizontal Mission Selector Strip */}
        <div className="flex gap-3 overflow-x-auto py-6 border-b border-black/10 no-scrollbar">
          {MISSIONS.map((m, i) => {
            const active = m.id === mission.id;
            return (
              <button
                key={m.id}
                onClick={() => onSelectMissionId(m.id)}
                className={`shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-full border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#111111] border-black/15 hover:border-black/40'
                }`}
              >
                <span className="text-[10px] font-mono opacity-50">0{i + 1}</span>
                <span className="text-[11px] font-semibold tracking-[0.06em] uppercase">
                  {m.shortLabel}
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    active ? 'text-[#FF3B30]' : 'text-black/45'
                  }`}
                >
                  ₹{m.lockPrice}
                </span>
              </button>
            );
          })}
        </div>

        {/* ===================================================== */}
        {/* LEVEL 1: FATTU CHALLENGE & SQUAD LOBBY                */}
        {/* ===================================================== */}
        {activeTab === 'level1' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10">
            {/* Left Column: Editorial Mission Card */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-[#F7F8F9] rounded-2xl overflow-hidden border border-black/8">
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={mission.image}
                    alt={mission.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase">
                    {mission.city}
                  </div>
                  <div className="absolute top-4 right-4 bg-[#111111]/85 text-white px-3 py-1 rounded-full text-[10px] font-mono flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-[#FF3B30]" />
                    {formatTimer(secondsLeft)}
                  </div>
                </div>

                <div className="p-6 sm:p-7">
                  <h3 className="text-2xl font-normal tracking-[-0.02em]">{mission.title}</h3>
                  <p className="text-xs text-black/55 mt-1">{mission.thrillStat}</p>

                  {/* 10% Split & POV */}
                  <div className="mt-6 pt-5 border-t border-black/10 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.16em] text-black/45 font-semibold">
                        10% SLOT LOCK
                      </div>
                      <div className="text-3xl font-normal tracking-tight mt-0.5">
                        ₹{mission.lockPrice}
                        <span className="text-xs text-black/40 ml-2 line-through">
                          ₹{mission.totalPrice}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowPovModal(true)}
                      className="inline-flex items-center gap-1.5 bg-white border border-black/15 px-4 py-2 rounded-full text-[11px] font-semibold tracking-wider uppercase hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      POV & Safety
                    </button>
                  </div>

                  {/* Pre-Trip Bet */}
                  <div className="mt-6 pt-5 border-t border-black/10">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-black/45 font-semibold mb-2.5">
                      PRE-TRIP BET · WHO SCREAMS FIRST?
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {players.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => setScreamBet(p.name)}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                            screamBet === p.name
                              ? 'bg-[#111111] text-white'
                              : 'bg-white border border-black/10 text-black/70 hover:border-black/30'
                          }`}
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Direct Bucketlistt CTA */}
              <div className="p-6 sm:p-7 pt-0">
                <button
                  onClick={handleBookBucketlistt}
                  className="w-full py-4 rounded-full bg-[#111111] text-white font-semibold text-[11px] tracking-[0.12em] uppercase flex items-center justify-center gap-2 hover:bg-[#FF3B30] transition-colors cursor-pointer"
                >
                  Book {lockedCount} Slots (10%) on Bucketlistt
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <p className="text-[10px] text-center text-black/45 mt-2.5 tracking-wide">
                  {lockedCount} locked · {pendingCount} pending · Opens bucketlistt.com
                </p>
              </div>
            </div>

            {/* Right Column: Editorial Squad Roster */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-black/10">
                  <div>
                    <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-black/45 block">
                      SQUAD ROSTER
                    </span>
                    <input
                      value={squadName}
                      onChange={(e) => setSquadName(e.target.value)}
                      className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] bg-transparent border-b border-transparent hover:border-black/20 focus:border-[#111111] outline-none mt-1 w-64"
                    />
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-semibold tracking-wider uppercase">
                    <span className="text-black/70">{lockedCount} Locked</span>
                    <span className="text-black/20">/</span>
                    <span className="text-[#FF3B30]">{fattuCount} Fattu</span>
                  </div>
                </div>

                {/* Add Friend Form */}
                <form onSubmit={handleAddFriend} className="mt-5 flex gap-2">
                  <input
                    type="text"
                    placeholder="Tag friend (e.g. Siddharth) — starts at Fattu risk..."
                    value={newFriendName}
                    onChange={(e) => setNewFriendName(e.target.value)}
                    className="flex-1 bg-[#F3F4F6] rounded-full px-5 py-3 text-xs sm:text-sm outline-none focus:ring-1 focus:ring-[#111111]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 bg-[#111111] text-white text-[11px] font-semibold tracking-wider uppercase px-5 py-3 rounded-full hover:bg-[#FF3B30] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Challenge
                  </button>
                </form>

                {/* Clean Hairline List of Squad Players */}
                <div className="mt-6 divide-y divide-black/10 border-t border-b border-black/10">
                  {players.map((player) => (
                    <div
                      key={player.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-9 h-9 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${
                            player.status === 'fattu'
                              ? 'bg-[#FF3B30] text-white'
                              : player.status === 'locked'
                              ? 'bg-[#111111] text-white'
                              : 'bg-[#F3F4F6] text-[#111111]'
                          }`}
                        >
                          {player.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-sm sm:text-base flex items-center gap-2.5">
                            {player.name}
                            {player.status === 'fattu' && (
                              <span className="animate-stamp inline-block bg-[#FF3B30] text-white text-[9px] font-bold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                CERTIFIED FATTU 🐔
                              </span>
                            )}
                            {player.status === 'locked' && (
                              <span className="inline-block bg-[#111111] text-white text-[9px] font-semibold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                LOCKED IN ✓
                              </span>
                            )}
                            {player.status === 'pending' && (
                              <span className="inline-block bg-[#F3F4F6] text-black/60 text-[9px] font-semibold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                AT RISK OF FATTU
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-black/45 mt-0.5">
                            {player.status === 'pending'
                              ? 'Accept before timer ends or get stamped Fattu'
                              : player.role}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {player.status !== 'locked' && (
                          <button
                            onClick={() => handlePlayerDecision(player.id, 'locked')}
                            className="px-4 py-2 rounded-full bg-[#111111] text-white text-[10px] font-semibold tracking-wider uppercase hover:bg-black/80 transition-colors cursor-pointer"
                          >
                            Accept 🔥
                          </button>
                        )}
                        {player.status !== 'fattu' && (
                          <button
                            onClick={() => handlePlayerDecision(player.id, 'fattu')}
                            className="px-4 py-2 rounded-full bg-white border border-black/15 text-[10px] font-semibold tracking-wider uppercase text-black/70 hover:border-[#FF3B30] hover:text-[#FF3B30] transition-colors cursor-pointer"
                          >
                            Chicken Out
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clean Studio Share Actions */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleWhatsAppChallenge}
                  className="flex-1 py-3.5 px-6 rounded-full bg-[#111111] text-white font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-[#FF3B30] transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Send Fattu Dare on WhatsApp
                </button>
                <button
                  onClick={handleCopyShareLink}
                  className="py-3.5 px-6 rounded-full bg-[#F3F4F6] text-[#111111] font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-black/10 transition-colors cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedLink ? 'Link Copied' : 'Copy Squad Link'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* LEVEL 2: DURING TRIP — LIVE MISSION DARES             */}
        {/* ===================================================== */}
        {activeTab === 'level2' && (
          <div className="pt-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/10">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-black/45">
                  LEVEL 02 · DURING TRIP
                </span>
                <h3 className="text-3xl font-normal tracking-[-0.02em] mt-1">
                  {mission.title} — Live Dares
                </h3>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-[0.18em] text-black/45">
                  SQUAD HYPE XP
                </div>
                <div className="text-3xl font-normal tracking-tight">{hypePercent}%</div>
              </div>
            </div>

            <div className="w-full h-[2px] bg-black/10 mt-1">
              <div
                className="h-full bg-[#111111] transition-all duration-500"
                style={{ width: `${hypePercent}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              {mission.dares.map((dare, idx) => {
                const done = completedDares.includes(idx);
                return (
                  <button
                    key={idx}
                    onClick={() => handleToggleDare(idx)}
                    className={`p-6 rounded-2xl border text-left transition-all cursor-pointer flex items-start justify-between gap-4 ${
                      done
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-[#F7F8F9] text-[#111111] border-black/8 hover:border-black/30'
                    }`}
                  >
                    <div>
                      <span
                        className={`text-[10px] font-mono tracking-widest uppercase ${
                          done ? 'text-white/50' : 'text-black/40'
                        }`}
                      >
                        DARE 0{idx + 1} · +25% HYPE
                      </span>
                      <p className={`text-sm font-medium mt-1.5 ${done ? 'line-through opacity-75' : ''}`}>
                        {dare}
                      </p>
                    </div>
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        done ? 'bg-white text-[#111111]' : 'border border-black/20'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={() => onChangeTab('level3')}
                className="inline-flex items-center gap-2 bg-[#111111] text-white text-[11px] font-semibold tracking-[0.1em] uppercase px-6 py-3.5 rounded-full hover:bg-[#FF3B30] transition-colors cursor-pointer"
              >
                Open Roast Tribunal →
              </button>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* LEVEL 3: AFTER TRIP — KILN EDITORIAL ROAST & REDEEM   */}
        {/* ===================================================== */}
        {activeTab === 'level3' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10">
            {/* Left Column: Clean KILN Editorial Tribunal List */}
            <div className="lg:col-span-7">
              <div className="pb-6 border-b border-black/10">
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-black/45">
                  LEVEL 03 · POST-TRIP ROAST TRIBUNAL
                </span>
                <h3 className="text-3xl font-normal tracking-[-0.02em] mt-1">
                  Vote Your Squad’s Verdict
                </h3>
                <p className="text-xs text-black/55 mt-1.5">
                  Jisko <strong>Fattu</strong> ya <strong>Kanjoos</strong> mila, woh iss badge ko sirf
                  agle Bucketlistt trip pe hi hata sakta hai.
                </p>
              </div>

              <div className="divide-y divide-black/10 border-b border-black/10">
                {players.map((player) => {
                  const currentBadgeId = roastVotes[player.id] || 'fattu';
                  const currentBadge =
                    ROAST_BADGES.find((b) => b.id === currentBadgeId) || ROAST_BADGES[0];
                  const isFattuOrRoast = currentBadgeId !== 'sher';

                  return (
                    <div key={player.id} className="py-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                        <div className="text-base font-medium flex items-center gap-2.5">
                          {player.name}
                          {player.redeemed && (
                            <span className="bg-[#111111] text-white text-[9px] font-semibold tracking-wider px-2.5 py-0.5 rounded-full uppercase">
                              REDEEMED ✓
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[10px] font-bold tracking-[0.1em] px-3 py-1 rounded-full uppercase ${
                            currentBadgeId === 'fattu'
                              ? 'bg-[#FF3B30] text-white'
                              : currentBadgeId === 'sher'
                              ? 'bg-[#111111] text-white'
                              : 'bg-[#F3F4F6] text-[#111111]'
                          }`}
                        >
                          {currentBadge.emoji} {currentBadge.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {ROAST_BADGES.map((b) => (
                          <button
                            key={b.id}
                            onClick={() => handleVoteBadge(player.id, b.id)}
                            className={`px-3 py-2 rounded-full text-[11px] font-semibold tracking-wide transition-all cursor-pointer border ${
                              currentBadgeId === b.id
                                ? 'bg-[#111111] text-white border-[#111111]'
                                : 'bg-white text-black/65 border-black/12 hover:border-black/40'
                            }`}
                          >
                            {b.emoji} {b.label.split(' ')[1] || b.label}
                          </button>
                        ))}
                      </div>

                      {isFattuOrRoast && (
                        <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-black/45">{currentBadge.redeemRule}</span>
                          <button
                            onClick={() => handleSimulateRedeem(player.id)}
                            className="inline-flex items-center gap-1 font-semibold text-[#111111] hover:text-[#FF3B30] transition-colors cursor-pointer shrink-0"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Simulate Next Trip Redeem
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Studio Grey KILN Card for IG Story Debrief */}
            <div className="lg:col-span-5 bg-[#D0D3D6] rounded-2xl p-6 sm:p-8 flex flex-col justify-between border border-black/8">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-black/55">
                  9:16 INSTAGRAM STORY CARD
                </span>
                <h3 className="text-3xl font-normal tracking-[-0.02em] mt-2 text-[#111111]">
                  Expose Your Squad on IG Stories.
                </h3>
                <p className="text-xs text-black/65 mt-2 leading-relaxed">
                  1 click mein 9:16 Story Poster download karo. Jisko{' '}
                  <strong className="text-[#FF3B30]">FATTU</strong> mila woh khud agla trip book
                  karega badge hatane ke liye.
                </p>

                {/* Crisp White Studio Preview Card */}
                <div className="mt-6 bg-white rounded-xl p-5 shadow-[0_12px_32px_rgba(0,0,0,0.08)] space-y-3">
                  <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-black/45 border-b border-black/10 pb-2.5">
                    <span>{mission.shortLabel}</span>
                    <span>{squadName}</span>
                  </div>
                  {players.slice(0, 4).map((p) => {
                    const bId = roastVotes[p.id] || 'fattu';
                    const b = ROAST_BADGES.find((x) => x.id === bId) || ROAST_BADGES[0];
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between text-xs py-1"
                      >
                        <span className="font-medium text-[#111111]">{p.name}</span>
                        <span
                          className={`font-semibold text-[10px] tracking-wider uppercase ${
                            b.id === 'fattu' ? 'text-[#FF3B30]' : 'text-black/70'
                          }`}
                        >
                          {b.emoji} {b.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  onClick={handleDownloadPoster}
                  className="w-full py-3.5 rounded-full bg-[#111111] text-white font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-black/85 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download 9:16 IG Story Card
                </button>

                <button
                  onClick={handleBookBucketlistt}
                  className="w-full py-3.5 rounded-full bg-white text-[#111111] font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-[#FF3B30] hover:text-white transition-colors cursor-pointer shadow-sm"
                >
                  Book Next Trip to Remove Badge
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cold Feet Buster: POV & Safety Modal */}
      {showPovModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="relative aspect-video">
              <img src={mission.image} alt={mission.title} className="w-full h-full object-cover" />
              <button
                onClick={() => setShowPovModal(false)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white text-[#111111] flex items-center justify-center shadow-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-3 bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full">
                POV PREVIEW
              </div>
            </div>
            <div className="p-6">
              <h4 className="text-xl font-normal tracking-tight">{mission.title}</h4>
              <p className="text-sm text-black/70 mt-2">{mission.povHook}</p>
              <div className="mt-4 bg-[#F3F4F6] rounded-xl p-3.5 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
                <div className="text-xs text-black/80">
                  <strong>100% Certified Safety:</strong> {mission.safetyNote}
                </div>
              </div>
              <button
                onClick={() => setShowPovModal(false)}
                className="mt-5 w-full py-3 rounded-full bg-[#111111] text-white text-[11px] font-semibold uppercase tracking-widest cursor-pointer"
              >
                Back to Squad
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
