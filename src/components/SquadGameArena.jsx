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
  Sparkles,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { MISSIONS, ROAST_BADGES } from '../data/missions';
import { downloadStoryPoster } from '../utils/posterGenerator';
import {
  fetchSquadChallengeRemote,
  saveSquadChallengeRemote,
} from '../lib/supabaseBackend';

const CUSTOM_EMOJIS = ['☕', '⏰', '📸', '🐢', '👑', '🔥'];

const QUICK_TAG_TEMPLATES = [
  { label: 'KANJOOS MAKKHICHOOS', emoji: '💸', colorId: 'amber' },
  { label: 'CERTIFIED DARPOK', emoji: '🐔', colorId: 'coral' },
  { label: 'PALTI MAMU', emoji: '🎭', colorId: 'violet' },
  { label: 'CHAI SPONSOR', emoji: '☕', colorId: 'emerald' },
  { label: 'LATE LATIF', emoji: '⏰', colorId: 'charcoal' },
];

const NERVE_FLASH_CARDS = [
  {
    tag: 'CARD 01 · THE REGRET CHECK',
    title: 'How many college weekends are left?',
    prompt:
      'After graduation everyone moves to different cities. Say yes now—or watch Sunday’s IG Stories from your hostel room.',
  },
  {
    tag: 'CARD 02 · THE 10% REALITY',
    title: 'It costs less than one pizza order today.',
    prompt:
      'You only pay 10% right now to lock your spot on Bucketlistt. Pay the rest when you actually reach the jump zone.',
  },
  {
    tag: 'CARD 03 · THE GROUP PACT',
    title: 'Scared to lock first? Play the Pact Card.',
    prompt:
      'Commit conditionally: your slot auto-locks the exact second 2+ friends in your squad lock in with you.',
  },
  {
    tag: 'CARD 04 · STRANGER TAKEOVER',
    title: 'If you bail, a stranger takes your seat.',
    prompt:
      'Solo explorers are waiting for this exact weekend batch. Don’t let a random stranger replace you in your own gang.',
  },
  {
    tag: 'CARD 05 · NO EXCUSES DARE',
    title: 'Last one to lock buys everyone’s Maggi.',
    prompt:
      'First friends to lock get full immunity. Whoever stalls at the edge sponsors post-adventure chai & Maggi for the crew!',
  },
];

const CUSTOM_COLORS = [
  { id: 'coral', label: 'Sunset Coral', hex: '#EA493A', bg: '#FFF1F0' },
  { id: 'charcoal', label: 'Deep Charcoal', hex: '#141416', bg: '#EAE7E1' },
  { id: 'amber', label: 'Amber Gold', hex: '#D97706', bg: '#FFFBEB' },
  { id: 'emerald', label: 'Emerald', hex: '#059669', bg: '#ECFDF5' },
  { id: 'violet', label: 'Royal Violet', hex: '#7C3AED', bg: '#F5F3FF' },
];

const CUSTOM_SIZES = [
  { id: 'sm', label: 'Compact', className: 'text-[10px] px-2.5 py-1' },
  { id: 'md', label: 'Standard', className: 'text-[11px] px-3 py-1.5' },
  { id: 'lg', label: 'Bold Stamp', className: 'text-[13px] px-4 py-1.5 tracking-wider' },
];

const DEFAULT_PLAYERS = [
  { id: 'p1', name: 'You (Captain)', status: 'locked', role: 'Mission Starter', redeemed: false },
  { id: 'p2', name: 'Aman', status: 'pending', role: 'At Risk of Fraidy-Cat', redeemed: false },
  { id: 'p3', name: 'Rohit', status: 'pending', role: 'At Risk of Fraidy-Cat', redeemed: false },
  { id: 'p4', name: 'Kabir', status: 'fraidy-cat', role: 'Sat This Out', redeemed: false },
];

const encodeChallengePayload = (obj) => {
  const json = JSON.stringify(obj);
  return btoa(unescape(encodeURIComponent(json)));
};

const decodeChallengePayload = (str) => {
  const json = decodeURIComponent(escape(atob(str)));
  return JSON.parse(json);
};

export default function SquadGameArena({
  selectedMissionId,
  onSelectMissionId,
  activeTab,
  onChangeTab,
  onIncrementMetric,
}) {
  const [challengeId, setChallengeId] = useState(() => {
    try {
      const urlGroup = new URLSearchParams(window.location.search).get('group');
      if (urlGroup) {
        localStorage.setItem('squadbet_challenge_id_v1', urlGroup);
        return urlGroup;
      }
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
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [invitedMode, setInvitedMode] = useState(false);
  const [joinName, setJoinName] = useState('');
  const [syncStatus, setSyncStatus] = useState('');
  const [showPovModal, setShowPovModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedLedgeId, setSelectedLedgeId] = useState('p2');
  const [dominoTriggered, setDominoTriggered] = useState(false);
  const [flashCardIdx, setFlashCardIdx] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  const [screamBet, setScreamBet] = useState('Aman');
  const [completedDares, setCompletedDares] = useState([]);
  const [roastVotes, setRoastVotes] = useState({
    p1: 'sher',
    p2: 'kanjoos',
    p3: 'drama',
    p4: 'fraidy-cat',
  });

  // User-Created Custom Tags (Suggested + Squad Custom Tags)
  const [squadBadges, setSquadBadges] = useState(ROAST_BADGES);
  const [customTagText, setCustomTagText] = useState('');
  const [customTagEmoji, setCustomTagEmoji] = useState('☕');
  const [customTagColorId, setCustomTagColorId] = useState('coral');
  const [customTagSizeId, setCustomTagSizeId] = useState('md');

  const [secondsLeft, setSecondsLeft] = useState(23 * 3600 + 54 * 60 + 18);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const groupParam = params.get('group');
      const hash = window.location.hash;
      let targetId = groupParam || challengeId;

      if (hash && hash.startsWith('#challenge=')) {
        const raw = decodeURIComponent(hash.replace('#challenge=', ''));
        const parsed = decodeChallengePayload(raw);
        if (parsed.id) {
          targetId = parsed.id;
          setChallengeId(parsed.id);
          try {
            localStorage.setItem('squadbet_challenge_id_v1', parsed.id);
          } catch {
            // ignore storage errors
          }
        }
        if (parsed.squadName) setSquadName(parsed.squadName);
        if (parsed.missionId) onSelectMissionId(parsed.missionId);
        if (Array.isArray(parsed.players) && parsed.players.length > 0) {
          setPlayers(parsed.players);
          setSelectedLedgeId(parsed.players[0].id);
        }
        setInvitedMode(true);
        requestAnimationFrame(() => {
          document.getElementById('game-arena-section')?.scrollIntoView({ behavior: 'smooth' });
        });
      } else if (groupParam) {
        setInvitedMode(true);
        requestAnimationFrame(() => {
          document.getElementById('game-arena-section')?.scrollIntoView({ behavior: 'smooth' });
        });
      }

      fetchSquadChallengeRemote(targetId).then((remote) => {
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
    } catch {
      // Ignore malformed hash or query params
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
  const dominoCount = players.filter((p) => p.status === 'domino').length;
  const fraidyCatCount = players.filter((p) => p.status === 'fraidy-cat').length;
  const pendingCount = players.filter((p) => p.status === 'pending' || p.status === 'domino').length;

  const selectedLedgePlayer =
    players.find((p) => p.id === selectedLedgeId) || players[0];

  const SOLO_RESCUE_NAMES = [
    'Aarav (Solo · Delhi)',
    'Meera (Solo · Chandigarh)',
    'Riya (Solo · Pune)',
    'Vikram (Solo · Gurgaon)',
  ];

  const formatTimer = (secs) => {
    const h = String(Math.floor(secs / 3600)).padStart(2, '0');
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const buildShareUrl = () => {
    const payload = { id: challengeId, squadName, missionId: mission.id, players };
    const encoded = encodeChallengePayload(payload);
    return `${window.location.origin}${window.location.pathname}?group=${encodeURIComponent(
      challengeId
    )}#challenge=${encodeURIComponent(encoded)}`;
  };

  const handleCreateNewGroup = (e) => {
    e.preventDefault();
    const grp = newGroupName.trim() || 'My Adventure Squad';
    const cap = captainName.trim() || 'You (Captain)';
    const nextId = `grp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const capId = `p-cap-${Date.now().toString(36)}`;
    const freshPlayers = [
      { id: capId, name: cap, status: 'locked', role: 'Group Captain', redeemed: false },
    ];
    try {
      localStorage.setItem('squadbet_challenge_id_v1', nextId);
      const encoded = encodeChallengePayload({
        id: nextId,
        squadName: grp,
        missionId: mission.id,
        players: freshPlayers,
      });
      window.history.replaceState(
        null,
        '',
        `?group=${encodeURIComponent(nextId)}#challenge=${encodeURIComponent(encoded)}`
      );
    } catch {
      // ignore history/storage errors
    }
    setChallengeId(nextId);
    setSquadName(grp);
    setPlayers(freshPlayers);
    setSelectedLedgeId(capId);
    setCompletedDares([]);
    setScreamBet(cap);
    setRoastVotes({ [capId]: 'sher' });
    setInvitedMode(false);
    setShowCreateGroup(false);
    setNewGroupName('');
    setCaptainName('');
    onIncrementMetric('challengesCreated');
    saveSquadChallengeRemote({
      id: nextId,
      squadName: grp,
      missionId: mission.id,
      players: freshPlayers,
      screamBet: cap,
      completedDares: [],
      roastVotes: { [capId]: 'sher' },
    });
  };

  const handleJoinInvitedGroup = (e) => {
    e.preventDefault();
    const trimmed = joinName.trim();
    if (!trimmed) return;
    const existing = players.find((p) => p.name.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      setSelectedLedgeId(existing.id);
      setJoinName('');
      setInvitedMode(false);
      return;
    }
    const newMember = {
      id: `p-${Date.now().toString(36)}`,
      name: trimmed,
      status: 'pending',
      role: 'Joined via Link · At Risk',
      redeemed: false,
    };
    setPlayers((prev) => [...prev, newMember]);
    setSelectedLedgeId(newMember.id);
    setJoinName('');
    setInvitedMode(false);
    onIncrementMetric('challengesCreated');
  };

  const handleSyncGroup = async () => {
    setSyncStatus('Syncing...');
    const remote = await fetchSquadChallengeRemote(challengeId);
    if (remote) {
      if (remote.squadName) setSquadName(remote.squadName);
      if (remote.missionId) onSelectMissionId(remote.missionId);
      if (Array.isArray(remote.players) && remote.players.length > 0) {
        setPlayers(remote.players);
      }
      if (remote.screamBet) setScreamBet(remote.screamBet);
      if (Array.isArray(remote.completedDares)) setCompletedDares(remote.completedDares);
      if (remote.roastVotes) setRoastVotes(remote.roastVotes);
      setSyncStatus('Synced!');
    } else {
      setSyncStatus('Saved locally');
    }
    setTimeout(() => setSyncStatus(''), 2000);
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
      .filter((p) => p.status === 'pending' || p.status === 'domino')
      .map((p) => p.name)
      .join(', ');
    const text = `🔥 ${squadName} pushed you onto the ${mission.title} Ledge!\nHold your nerve (Lock 10% = ₹${mission.lockPrice} or pick "If 2+ Go, I'm In") before you bail!\nStill on the edge: ${
      pendingNames || 'Everyone not locked yet!'
    }\n${url}`;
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
        role: 'At Risk of Fraidy-Cat',
        redeemed: false,
      },
    ]);
    setNewFriendName('');
    onIncrementMetric('challengesCreated');
  };

  const handlePlayerDecision = (id, decision) => {
    const next = players.map((p) => {
      if (p.id !== id) return p;
      if (decision === 'locked') {
        return { ...p, status: 'locked', role: 'Locked In' };
      }
      if (decision === 'domino') {
        return { ...p, status: 'domino', role: 'If 2+ Go, I’m In' };
      }
      return { ...p, status: 'fraidy-cat', role: 'Bailed Off Ledge' };
    });

    const nextLocked = next.filter((p) => p.status === 'locked').length;
    const nextDomino = next.filter((p) => p.status === 'domino').length;
    if (nextDomino > 0 && (nextLocked >= 2 || (nextLocked >= 1 && nextLocked + nextDomino >= 3))) {
      confetti({ particleCount: 95, spread: 85, origin: { y: 0.6 } });
      setDominoTriggered(true);
      setTimeout(() => setDominoTriggered(false), 4500);
      for (let i = 0; i < nextDomino; i++) {
        onIncrementMetric('squadsLocked');
      }
      setPlayers(
        next.map((p) =>
          p.status === 'domino'
            ? { ...p, status: 'locked', role: 'Domino Locked ⚡' }
            : p
        )
      );
      return;
    }

    if (decision === 'locked') {
      confetti({ particleCount: 55, spread: 65, origin: { y: 0.7 } });
      onIncrementMetric('squadsLocked');
    }
    setPlayers(next);
  };

  const handleSummonStranger = () => {
    const randomName =
      SOLO_RESCUE_NAMES[Math.floor(Math.random() * SOLO_RESCUE_NAMES.length)];
    confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
    onIncrementMetric('squadsLocked');
    setPlayers((prev) => {
      const bailedIdx = prev.findIndex((p) => p.status === 'fraidy-cat');
      const stranger = {
        id: `str-${Date.now().toString(36)}`,
        name: randomName,
        status: 'locked',
        role: 'Solo Rescue · Locked',
        redeemed: false,
      };
      if (bailedIdx !== -1) {
        const copy = [...prev];
        copy[bailedIdx] = stranger;
        return copy;
      }
      return [...prev, stranger];
    });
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
    downloadStoryPoster({ squadName, mission, players, votes: roastVotes, badges: squadBadges });
  };

  const handleAddCustomTag = (e) => {
    e.preventDefault();
    const label = customTagText.trim().toUpperCase();
    if (label.length < 2) return;
    const colorObj = CUSTOM_COLORS.find((c) => c.id === customTagColorId) || CUSTOM_COLORS[0];
    const sizeObj = CUSTOM_SIZES.find((s) => s.id === customTagSizeId) || CUSTOM_SIZES[1];
    const newBadge = {
      id: `custom-${Date.now().toString(36)}`,
      label,
      emoji: customTagEmoji,
      color: colorObj.hex,
      bg: colorObj.bg,
      sizeClass: sizeObj.className,
      desc: 'Custom squad-created tag.',
      redeemRule: 'Squad decides how to clear this tag on the next Bucketlistt trip.',
      isCustom: true,
    };
    setSquadBadges((prev) => [...prev, newBadge]);
    setCustomTagText('');
    confetti({ particleCount: 35, spread: 55, origin: { y: 0.72 } });
  };

  const hypePercent = Math.round((completedDares.length / mission.dares.length) * 100);

  return (
    <section
      id="game-arena-section"
      className="relative z-30 bg-[#0B0B10] text-white py-20 sm:py-28 px-5 sm:px-10 border-t border-white/10 overflow-hidden"
    >
      {/* Subtle Ambient Arena Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% 0%, rgba(234, 73, 58, 0.14) 0%, rgba(124, 58, 237, 0.08) 45%, transparent 75%)',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Studio Dark Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/10">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#EA493A] block mb-3">
              THE FRAIDY-CAT ARENA · ZERO SIGN-UP
            </span>
            <h2 className="text-4xl sm:text-6xl font-normal tracking-[-0.035em] leading-[1.02]">
              Play <span className="text-white/45">Fraidy-Cat.</span>
            </h2>
          </div>

          {/* Dark Glass Level Switcher */}
          <div className="inline-flex max-w-full overflow-x-auto no-scrollbar bg-white/5 border border-white/10 p-1 rounded-full self-start backdrop-blur-md">
            {[
              { id: 'level1', label: '01 · Fraidy-Cat Dare' },
              { id: 'level2', label: '02 · Live Dares' },
              { id: 'level3', label: '03 · Roast & Redeem' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`shrink-0 px-3.5 sm:px-5 py-2.5 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-[0.06em] uppercase transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-[#111111] shadow-sm'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Mission Selector Strip */}
        <div className="flex gap-3 overflow-x-auto py-6 border-b border-white/10 no-scrollbar">
          {MISSIONS.map((m, i) => {
            const active = m.id === mission.id;
            return (
              <button
                key={m.id}
                onClick={() => onSelectMissionId(m.id)}
                className={`shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-full border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#EA493A] text-white border-[#EA493A] shadow-[0_0_24px_rgba(234,73,58,0.35)]'
                    : 'bg-white/5 text-white/85 border-white/10 hover:border-white/35'
                }`}
              >
                <span className="text-[10px] font-mono opacity-60">0{i + 1}</span>
                <span className="text-[11px] font-semibold tracking-[0.06em] uppercase">
                  {m.shortLabel}
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    active ? 'text-white/90' : 'text-white/45'
                  }`}
                >
                  {m.city}
                </span>
              </button>
            );
          })}
        </div>

        {/* ===================================================== */}
        {/* LEVEL 1: THE 10% LEDGE — 3D TREK CARDS & FLASH CARDS  */}
        {/* ===================================================== */}
        {activeTab === 'level1' && (
          <div className="pt-8 space-y-8">
            {/* Visual Cliff / Jump Platform Ledge Stage */}
            <div className="rounded-3xl overflow-hidden border border-white/12 bg-[#12121A] text-white shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
              {/* Top Bar */}
              <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#EA493A] block">
                    THE 10% LEDGE · MULTIPLAYER NERVE GAME
                  </span>
                  <h3 className="text-lg sm:text-xl font-normal tracking-tight mt-0.5">
                    {squadName} on the{' '}
                    <span className="text-[#FBBF24]">{mission.shortLabel}</span> Edge
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-semibold">
                  <span className="px-3 py-1 rounded-full bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/30">
                    {lockedCount} Locked
                  </span>
                  {dominoCount > 0 && (
                    <span className="px-3 py-1 rounded-full bg-[#FBBF24]/20 text-[#FBBF24] border border-[#FBBF24]/30">
                      {dominoCount} Pact Card 🃏
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-[#EA493A]/20 text-[#FF7A6E] border border-[#EA493A]/30">
                    {fraidyCatCount} Bailed
                  </span>
                </div>
              </div>

              {/* Domino Cascade Celebration Banner */}
              {dominoTriggered && (
                <div className="bg-[#10B981] text-[#111111] px-5 py-2.5 text-xs font-bold tracking-wide flex items-center justify-center gap-2 animate-pulse">
                  <Zap className="w-4 h-4 fill-current" />
                  GROUP PACT TRIGGERED! Conditional friends just flipped to LOCKED IN together!
                </div>
              )}

              {/* Visual Gorge + Fanned 3D Cards + Bridge Platform */}
              <div className="relative px-4 sm:px-8 pt-7 pb-7 overflow-hidden">
                <img
                  src={mission.image}
                  alt={mission.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#12121A]/80 via-[#12121A]/60 to-[#12121A]" />

                {/* Height / Drop Callout */}
                <div className="relative z-10 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-white/55 mb-4">
                  <span>← SAFE GROUND</span>
                  <span className="text-[#FBBF24] font-bold">{mission.thrillStat}</span>
                  <span>THE EDGE →</span>
                </div>

                {/* 3D Fanned Trek-Cards Carousel */}
                <div className="relative z-10 flex flex-col items-center pt-1 pb-4">
                  <div className="w-full max-w-xl flex flex-wrap items-center justify-between gap-2 mb-3 px-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-semibold text-white/85">
                      Challenged in <strong className="text-[#FBBF24]">{squadName}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-semibold text-white/85">
                      {lockedCount} Streak <strong className="text-[#10B981]">+{lockedCount * 25} XP</strong>
                    </span>
                  </div>

                  {/* Fanned 3D Card Stage */}
                  <div className="relative w-full max-w-2xl h-[275px] sm:h-[310px] flex items-center justify-center overflow-hidden">
                    {players.map((p, idx) => {
                      const activeIdx = Math.max(
                        0,
                        players.findIndex((pl) => pl.id === selectedLedgePlayer?.id)
                      );
                      const total = players.length;
                      let offset = idx - activeIdx;
                      if (offset > total / 2) offset -= total;
                      if (offset < -total / 2) offset += total;

                      const isSelected = offset === 0;
                      const isLocked = p.status === 'locked';
                      const isDomino = p.status === 'domino';
                      const isBailed = p.status === 'fraidy-cat';

                      const seed = (idx + 1) * 7;
                      const nerve = isLocked ? 85 + (seed % 14) : isDomino ? 64 + (seed % 12) : isBailed ? 10 : 48 + (seed % 15);
                      const bravery = isLocked ? 88 + (seed % 11) : isDomino ? 68 + (seed % 10) : isBailed ? 8 : 42 + (seed % 18);
                      const hype = isLocked ? 90 + (seed % 9) : isDomino ? 72 + (seed % 11) : isBailed ? 14 : 55 + (seed % 14);
                      const honor = isLocked ? 95 : isDomino ? 70 : isBailed ? 5 : 50;

                      const cardTheme = isLocked
                        ? 'border-[#10B981] bg-gradient-to-b from-[#065F46] via-[#064E3B] to-[#022C22]'
                        : isDomino
                        ? 'border-[#FBBF24] bg-gradient-to-b from-[#92400E] via-[#78350F] to-[#451A03]'
                        : isBailed
                        ? 'border-[#EC4899] bg-gradient-to-b from-[#831843] via-[#701A75] to-[#3B0764]'
                        : 'border-[#3B82F6] bg-gradient-to-b from-[#1D4ED8] via-[#1E3A8A] to-[#0F172A]';

                      const badgeStyle = isLocked
                        ? 'bg-[#10B981] text-[#052E16]'
                        : isDomino
                        ? 'bg-[#FBBF24] text-[#451A03]'
                        : isBailed
                        ? 'bg-[#EC4899] text-white'
                        : 'bg-white/20 text-white';

                      const emblem = isLocked ? '🔥' : isDomino ? '🃏' : isBailed ? '🐔' : '⚡';

                      const translateX = offset * (isMobile ? 76 : 125);
                      const rotateDeg = offset * (isMobile ? 6 : 8);
                      const scale = isSelected ? (isMobile ? 1 : 1.04) : Math.max(0.76, 0.9 - Math.abs(offset) * 0.08);
                      const zIndex = 30 - Math.abs(offset) * 10;
                      const maxVisibleOffset = isMobile ? 1 : 2;
                      const opacity = Math.abs(offset) > maxVisibleOffset ? 0 : isSelected ? 1 : 0.88;

                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedLedgeId(p.id);
                            setIsCardFlipped(false);
                          }}
                          style={{
                            transform: `translate3d(${translateX}px, ${
                              isBailed && !isSelected ? 14 : Math.abs(offset) * 8
                            }px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                            zIndex,
                            opacity,
                          }}
                          className={`absolute w-[185px] sm:w-[205px] rounded-2xl border-[4px] p-3 text-left text-white shadow-[0_22px_50px_rgba(0,0,0,0.55)] cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${cardTheme} ${
                            isSelected ? 'ring-2 ring-white/80' : 'hover:brightness-110'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider truncate">
                              {p.name.split(' ')[0]}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase tracking-wider shrink-0 ${badgeStyle}`}
                            >
                              {isLocked
                                ? 'LOCKED'
                                : isDomino
                                ? 'PACT'
                                : isBailed
                                ? 'BAILED'
                                : 'EDGE'}
                            </span>
                          </div>

                          <div className="relative h-24 rounded-xl overflow-hidden bg-black/35 border border-white/15 flex items-center justify-center mb-2.5">
                            <img
                              src={mission.image}
                              alt={p.name}
                              className="absolute inset-0 w-full h-full object-cover opacity-45"
                            />
                            <span className="relative z-10 text-3xl drop-shadow-lg">
                              {emblem}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                            <div className="rounded-lg bg-black/30 px-2 py-1 flex items-center justify-between">
                              <span className="text-white/70">⚡ Nerve</span>
                              <span className="font-extrabold">{nerve}</span>
                            </div>
                            <div className="rounded-lg bg-black/30 px-2 py-1 flex items-center justify-between">
                              <span className="text-white/70">🛡️ Brave</span>
                              <span className="font-extrabold">{bravery}</span>
                            </div>
                            <div className="rounded-lg bg-black/30 px-2 py-1 flex items-center justify-between">
                              <span className="text-white/70">🔥 Hype</span>
                              <span className="font-extrabold">{hype}</span>
                            </div>
                            <div className="rounded-lg bg-black/30 px-2 py-1 flex items-center justify-between">
                              <span className="text-white/70">👑 Honor</span>
                              <span className="font-extrabold">{honor}</span>
                            </div>
                          </div>

                          <div className="mt-2 flex items-center justify-between text-[8px] font-mono uppercase tracking-widest text-white/55">
                            <span>SQUAD CARD</span>
                            <span>1/1</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick Carousel Step Controls */}
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const cur = Math.max(
                          0,
                          players.findIndex((pl) => pl.id === selectedLedgePlayer?.id)
                        );
                        const prevIdx = (cur - 1 + players.length) % players.length;
                        setSelectedLedgeId(players[prevIdx].id);
                        setIsCardFlipped(false);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-white/20 cursor-pointer"
                    >
                      ← Prev Card
                    </button>
                    <span className="text-[10px] font-mono text-white/55">
                      Click any card to bring forward
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const cur = Math.max(
                          0,
                          players.findIndex((pl) => pl.id === selectedLedgePlayer?.id)
                        );
                        const nextIdx = (cur + 1) % players.length;
                        setSelectedLedgeId(players[nextIdx].id);
                        setIsCardFlipped(false);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-white/20 cursor-pointer"
                    >
                      Next Card →
                    </button>
                  </div>
                </div>

                {/* Visual Bridge / Platform Bar */}
                <div className="relative z-10 h-3 w-full rounded-full bg-gradient-to-r from-white/25 via-white/60 to-[#EA493A] shadow-[0_6px_24px_rgba(234,73,58,0.4)]" />

                {/* Interactive Flippable Flash Card for Selected Character */}
                {selectedLedgePlayer && (
                  <div className="relative z-10 mt-6">
                    {!isCardFlipped ? (
                      <div
                        onClick={() => setIsCardFlipped(true)}
                        className="rounded-2xl bg-white/[0.06] backdrop-blur-md text-white border border-white/15 p-5 sm:p-6 shadow-[0_14px_40px_rgba(0,0,0,0.45)] cursor-pointer transition-all duration-200 hover:border-white/30"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span className="inline-flex items-center gap-1.5 bg-[#EA493A] text-white text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
                            🃏 {NERVE_FLASH_CARDS[flashCardIdx].tag}
                          </span>
                          <span className="text-[11px] font-semibold text-white/65">
                            For: <strong className="text-[#FBBF24]">{selectedLedgePlayer.name}</strong>
                          </span>
                        </div>

                        <h4 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                          {NERVE_FLASH_CARDS[flashCardIdx].title}
                        </h4>
                        <p className="text-xs sm:text-sm text-white/75 mt-1.5 leading-relaxed">
                          &ldquo;{NERVE_FLASH_CARDS[flashCardIdx].prompt}&rdquo;
                        </p>

                        <div
                          className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setIsCardFlipped(true)}
                            className="inline-flex items-center gap-1.5 bg-white text-[#111111] text-[11px] font-bold tracking-wider uppercase px-5 py-2.5 rounded-full hover:bg-[#EA493A] hover:text-white transition-colors cursor-pointer"
                          >
                            Flip Card &amp; Decide ↻
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFlashCardIdx((prev) => (prev + 1) % NERVE_FLASH_CARDS.length)
                            }
                            className="text-[11px] font-semibold tracking-wider uppercase text-white/60 hover:text-white cursor-pointer"
                          >
                            Next Flash Card →
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-black/55 backdrop-blur-md border border-[#FBBF24]/40 p-5 sm:p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-widest text-[#FBBF24]">
                              FLASH CARD FLIPPED · YOUR MOVE
                            </div>
                            <div className="text-base sm:text-lg font-semibold text-white">
                              {selectedLedgePlayer.name}{' '}
                              <span className="text-xs font-normal text-white/65">
                                — {selectedLedgePlayer.role}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsCardFlipped(false)}
                            className="text-[10px] font-semibold uppercase tracking-wider text-white/70 hover:text-white cursor-pointer"
                          >
                            ← Flip Back
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              handlePlayerDecision(selectedLedgePlayer.id, 'locked');
                              setIsCardFlipped(false);
                            }}
                            className="px-4 py-2.5 rounded-full bg-[#10B981] text-[#111111] text-[10px] font-bold tracking-wider uppercase hover:opacity-90 transition-opacity cursor-pointer"
                          >
                            🔥 Lock Now (10%)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handlePlayerDecision(selectedLedgePlayer.id, 'domino');
                              setIsCardFlipped(false);
                            }}
                            className="px-4 py-2.5 rounded-full bg-[#FBBF24] text-[#111111] text-[10px] font-bold tracking-wider uppercase hover:opacity-90 transition-opacity cursor-pointer"
                          >
                            🃏 Play Pact Card (If 2+ Go)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handlePlayerDecision(selectedLedgePlayer.id, 'fraidy-cat');
                              setIsCardFlipped(false);
                            }}
                            className="px-4 py-2.5 rounded-full bg-white/10 border border-white/20 text-white text-[10px] font-semibold tracking-wider uppercase hover:bg-[#EA493A] hover:border-[#EA493A] transition-colors cursor-pointer"
                          >
                            🐔 Bail Off Ledge
                          </button>

                          {fraidyCatCount > 0 && (
                            <button
                              type="button"
                              onClick={handleSummonStranger}
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-[#141416] text-[10px] font-bold tracking-wider uppercase hover:bg-[#FBBF24] transition-colors cursor-pointer"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              Summon Solo Stranger
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 2-Column Dark Glass Command Deck */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Dark Mission Briefing Card */}
              <div className="lg:col-span-5 flex flex-col justify-between bg-[#14141D] rounded-2xl overflow-hidden border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={mission.image}
                      alt={mission.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#14141D] via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 bg-black/75 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase border border-white/15">
                      {mission.city}
                    </div>
                    <div className="absolute top-4 right-4 bg-black/75 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-mono flex items-center gap-1.5 border border-white/15">
                      <Clock className="w-3 h-3 text-[#EA493A]" />
                      {formatTimer(secondsLeft)}
                    </div>
                  </div>

                  <div className="p-6 sm:p-7">
                    <h3 className="text-2xl font-normal tracking-[-0.02em] text-white">
                      {mission.title}
                    </h3>
                    <p className="text-xs text-white/55 mt-1">{mission.thrillStat}</p>

                    <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.16em] text-white/45 font-semibold">
                          THRILL LEVEL
                        </div>
                        <div className="text-2xl font-normal tracking-tight mt-0.5 text-white">
                          {mission.difficulty}
                        </div>
                      </div>
                      <button
                        onClick={() => setShowPovModal(true)}
                        className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white px-4 py-2 rounded-full text-[11px] font-semibold tracking-wider uppercase hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        POV &amp; Safety
                      </button>
                    </div>

                    <div className="mt-6 pt-5 border-t border-white/10">
                      <div className="text-[10px] uppercase tracking-[0.16em] text-white/45 font-semibold mb-2.5">
                        PRE-TRIP BET · WHO SCREAMS FIRST?
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {players.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => setScreamBet(p.name)}
                            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                              screamBet === p.name
                                ? 'bg-[#EA493A] text-white'
                                : 'bg-white/5 border border-white/10 text-white/75 hover:border-white/30'
                            }`}
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-7 pt-0">
                  <button
                    onClick={handleBookBucketlistt}
                    className="w-full py-4 rounded-full bg-[#EA493A] text-white font-semibold text-[11px] tracking-[0.12em] uppercase flex items-center justify-center gap-2 hover:bg-white hover:text-[#111111] transition-colors cursor-pointer shadow-[0_8px_28px_rgba(234,73,58,0.35)]"
                  >
                    Book {lockedCount} Squad Slots on Bucketlistt
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <p className="text-[10px] text-center text-white/45 mt-2.5 tracking-wide">
                    {lockedCount} locked · {pendingCount} pending · Opens bucketlistt.com
                  </p>
                </div>
              </div>

              {/* Right Column: Dark Glass Squad Roster */}
              <div className="lg:col-span-7 bg-[#14141D] rounded-2xl border border-white/10 p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-white/10">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/45 block">
                          SQUAD ROSTER
                        </span>
                        <span className="text-[10px] font-mono text-white/30">
                          #{challengeId.slice(0, 10)}
                        </span>
                      </div>
                      <input
                        value={squadName}
                        onChange={(e) => setSquadName(e.target.value)}
                        className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-white bg-transparent border-b border-transparent hover:border-white/25 focus:border-[#EA493A] outline-none mt-1 w-full sm:w-64"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleSyncGroup}
                        className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-white/75 hover:bg-white/10 transition-colors cursor-pointer"
                        title="Sync latest squad updates from cloud"
                      >
                        <RefreshCw className="w-3 h-3" />
                        {syncStatus || 'Sync'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCreateGroup((v) => !v)}
                        className={`inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase px-3.5 py-1.5 rounded-full border transition-colors cursor-pointer ${
                          showCreateGroup
                            ? 'bg-[#EA493A] border-[#EA493A] text-white'
                            : 'bg-white text-[#111111] border-white hover:bg-[#EA493A] hover:border-[#EA493A] hover:text-white'
                        }`}
                      >
                        <Plus className="w-3 h-3" />
                        {showCreateGroup ? 'Close' : 'New Group'}
                      </button>
                      <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider uppercase ml-1">
                        <span className="text-[#34D399]">{lockedCount} Locked</span>
                        <span className="text-white/20">/</span>
                        <span className="text-[#EA493A]">{fraidyCatCount} Fraidy-Cat</span>
                      </div>
                    </div>
                  </div>

                  {/* Create New Group Panel */}
                  {showCreateGroup && (
                    <form
                      onSubmit={handleCreateNewGroup}
                      className="mt-4 p-4 rounded-2xl bg-white/[0.04] border border-[#EA493A]/40 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#EA493A]">
                          Start a Fresh Trip Group
                        </span>
                        <span className="text-[10px] text-white/45">
                          Generates a live shareable group link
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          placeholder="Group name (e.g. Goa Chaos 2026)"
                          value={newGroupName}
                          onChange={(e) => setNewGroupName(e.target.value)}
                          className="bg-black/40 border border-white/15 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/40 outline-none focus:border-[#EA493A]"
                        />
                        <input
                          type="text"
                          placeholder="Your name (Captain)"
                          value={captainName}
                          onChange={(e) => setCaptainName(e.target.value)}
                          className="bg-black/40 border border-white/15 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/40 outline-none focus:border-[#EA493A]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#EA493A] text-white text-[11px] font-semibold tracking-wider uppercase px-5 py-2.5 rounded-full hover:bg-[#d83e30] transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Create Group &amp; Get Share Link
                      </button>
                    </form>
                  )}

                  {/* Join Invited Group Banner */}
                  {invitedMode && (
                    <form
                      onSubmit={handleJoinInvitedGroup}
                      className="mt-4 p-4 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/40 flex flex-col sm:flex-row sm:items-center gap-3"
                    >
                      <div className="flex-1">
                        <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#34D399] block">
                          You Were Invited to {squadName}
                        </span>
                        <p className="text-xs text-white/70 mt-0.5">
                          Enter your name to put yourself on the ledge or select your card below.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Your name..."
                          value={joinName}
                          onChange={(e) => setJoinName(e.target.value)}
                          className="w-36 sm:w-44 bg-black/40 border border-white/20 rounded-full px-4 py-2 text-xs text-white placeholder:text-white/40 outline-none focus:border-[#34D399]"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 bg-[#10B981] text-[#111111] text-[11px] font-semibold tracking-wider uppercase px-4 py-2 rounded-full hover:bg-[#34D399] transition-colors cursor-pointer shrink-0"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Join
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Add Friend Form */}
                  <form onSubmit={handleAddFriend} className="mt-5 flex gap-2">
                    <input
                      type="text"
                      placeholder="Tag a friend (e.g. Siddharth) — starts at Fraidy-Cat risk..."
                      value={newFriendName}
                      onChange={(e) => setNewFriendName(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/15 rounded-full px-5 py-3 text-xs sm:text-sm text-white placeholder:text-white/40 outline-none focus:border-white/40"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 bg-white text-[#111111] text-[11px] font-semibold tracking-wider uppercase px-5 py-3 rounded-full hover:bg-[#EA493A] hover:text-white transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Challenge
                    </button>
                  </form>

                  {/* Roster Rows */}
                  <div className="mt-6 divide-y divide-white/10 border-t border-b border-white/10">
                    {players.map((player) => (
                      <div
                        key={player.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-9 h-9 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${
                              player.status === 'fraidy-cat'
                                ? 'bg-[#EA493A] text-white'
                                : player.status === 'locked'
                                ? 'bg-[#10B981] text-[#111111]'
                                : player.status === 'domino'
                                ? 'bg-[#FBBF24] text-[#111111]'
                                : 'bg-white/10 text-white'
                            }`}
                          >
                            {player.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-sm sm:text-base text-white flex flex-wrap items-center gap-2">
                              {player.name}
                              {player.status === 'fraidy-cat' && (
                                <span className="animate-stamp inline-block bg-[#EA493A] text-white text-[9px] font-bold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                  CERTIFIED FRAIDY-CAT 🐔
                                </span>
                              )}
                              {player.status === 'locked' && (
                                <span className="inline-block bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/30 text-[9px] font-semibold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                  LOCKED IN ✓
                                </span>
                              )}
                              {player.status === 'domino' && (
                                <span className="inline-block bg-[#FBBF24] text-[#111111] text-[9px] font-bold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                  PACT CARD 🃏
                                </span>
                              )}
                              {player.status === 'pending' && (
                                <span className="inline-block bg-white/10 text-white/75 text-[9px] font-semibold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                  AT RISK OF FRAIDY-CAT
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-white/45 mt-0.5">
                              {player.status === 'pending'
                                ? 'Flip their Flash Card or accept before timer ends'
                                : player.role}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                          {player.status !== 'locked' && (
                            <button
                              onClick={() => handlePlayerDecision(player.id, 'locked')}
                              className="px-4 py-2 rounded-full bg-[#10B981] text-[#111111] text-[10px] font-bold tracking-wider uppercase hover:opacity-90 transition-opacity cursor-pointer"
                            >
                              Accept 🔥
                            </button>
                          )}
                          {player.status !== 'locked' && player.status !== 'domino' && (
                            <button
                              onClick={() => handlePlayerDecision(player.id, 'domino')}
                              className="px-3.5 py-2 rounded-full bg-[#FBBF24]/20 border border-[#FBBF24]/50 text-[#FBBF24] text-[10px] font-bold tracking-wider uppercase hover:bg-[#FBBF24] hover:text-[#111111] transition-colors cursor-pointer"
                            >
                              Play Pact 🃏
                            </button>
                          )}
                          {player.status !== 'fraidy-cat' && (
                            <button
                              onClick={() => handlePlayerDecision(player.id, 'fraidy-cat')}
                              className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-[10px] font-semibold tracking-wider uppercase text-white/70 hover:border-[#EA493A] hover:text-[#EA493A] transition-colors cursor-pointer"
                            >
                              Sit This Out
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Studio Share Actions */}
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleWhatsAppChallenge}
                    className="flex-1 py-3.5 px-6 rounded-full bg-[#EA493A] text-white font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Send Fraidy-Cat Dare on WhatsApp
                  </button>
                  <button
                    onClick={handleCopyShareLink}
                    className="py-3.5 px-6 rounded-full bg-white/10 border border-white/15 text-white font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedLink ? 'Link Copied' : 'Copy Squad Link'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* LEVEL 2: DURING TRIP — LIVE MISSION DARES             */}
        {/* ===================================================== */}
        {activeTab === 'level2' && (
          <div className="pt-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#EA493A]">
                  LEVEL 02 · DURING TRIP
                </span>
                <h3 className="text-3xl font-normal tracking-[-0.02em] mt-1 text-white">
                  {mission.title} — Live Dares
                </h3>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                  SQUAD HYPE XP
                </div>
                <div className="text-3xl font-normal tracking-tight text-[#10B981]">
                  {hypePercent}%
                </div>
              </div>
            </div>

            <div className="w-full h-[3px] bg-white/10 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-gradient-to-r from-[#EA493A] to-[#10B981] transition-all duration-500"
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
                        ? 'bg-[#10B981]/15 text-white border-[#10B981]/50 shadow-[0_0_24px_rgba(16,185,129,0.15)]'
                        : 'bg-[#14141D] text-white border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div>
                      <span
                        className={`text-[10px] font-mono tracking-widest uppercase ${
                          done ? 'text-[#34D399]' : 'text-white/45'
                        }`}
                      >
                        DARE 0{idx + 1} · +25% HYPE
                      </span>
                      <p className={`text-sm font-medium mt-1.5 ${done ? 'line-through opacity-80' : ''}`}>
                        {dare}
                      </p>
                    </div>
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        done ? 'bg-[#10B981] text-[#111111]' : 'border border-white/25'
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
                className="inline-flex items-center gap-2 bg-white text-[#111111] text-[11px] font-semibold tracking-[0.1em] uppercase px-6 py-3.5 rounded-full hover:bg-[#EA493A] hover:text-white transition-colors cursor-pointer"
              >
                Open Roast Tribunal →
              </button>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* LEVEL 3: AFTER TRIP — DARK ROAST TRIBUNAL & REDEEM    */}
        {/* ===================================================== */}
        {activeTab === 'level3' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10">
            <div className="lg:col-span-7">
              <div className="pb-6 border-b border-white/10">
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#EA493A]">
                  LEVEL 03 · SQUAD-CREATED TAGS &amp; VOTING
                </span>
                <h3 className="text-3xl font-normal tracking-[-0.02em] mt-1 text-white">
                  Create &amp; Vote Your Squad Tags
                </h3>
                <p className="text-xs text-white/60 mt-1.5">
                  Pick from our <strong className="text-white">suggested tags</strong> below or{' '}
                  <strong className="text-white">create your own custom tag</strong> in any language,
                  color &amp; font size. Tags are 100% user-chosen by your squad.
                </p>
              </div>

              {/* Custom Squad Tag Builder (Dark Glass) */}
              <form
                onSubmit={handleAddCustomTag}
                className="my-5 bg-[#14141D] border border-white/10 rounded-2xl p-5 space-y-4 transition-all"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#FBBF24]">
                    STEP 1 · TYPE OR TAP A FUN TAG
                  </span>
                  {customTagText.trim() && (
                    <span
                      key={`${customTagText}-${customTagEmoji}-${customTagColorId}-${customTagSizeId}`}
                      className={`animate-stamp font-bold rounded-full uppercase inline-flex items-center gap-1 shadow-sm ${
                        (CUSTOM_SIZES.find((s) => s.id === customTagSizeId) || CUSTOM_SIZES[1])
                          .className
                      }`}
                      style={{
                        backgroundColor: (
                          CUSTOM_COLORS.find((c) => c.id === customTagColorId) || CUSTOM_COLORS[0]
                        ).bg,
                        color: (
                          CUSTOM_COLORS.find((c) => c.id === customTagColorId) || CUSTOM_COLORS[0]
                        ).hex,
                      }}
                    >
                      {customTagEmoji} {customTagText.trim().toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TAG_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => {
                        setCustomTagText(tpl.label);
                        setCustomTagEmoji(tpl.emoji);
                        setCustomTagColorId(tpl.colorId);
                      }}
                      className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-semibold text-white hover:border-[#EA493A] hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
                    >
                      {tpl.emoji} {tpl.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    maxLength={24}
                    value={customTagText}
                    onChange={(e) => setCustomTagText(e.target.value)}
                    placeholder="Or type in your own language (e.g. CHAI SPONSOR)..."
                    className="flex-1 bg-white/5 border border-white/15 rounded-full px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/40 outline-none focus:border-white/40 transition-colors"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#EA493A] text-white text-[11px] font-semibold tracking-wider uppercase hover:bg-white hover:text-[#111111] hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0 shadow-sm"
                  >
                    + Add Tag
                  </button>
                </div>

                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-white/45 mr-1">
                      Step 2:
                    </span>
                    {CUSTOM_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setCustomTagEmoji(em)}
                        className={`w-7 h-7 rounded-full text-xs flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-125 active:scale-90 ${
                          customTagEmoji === em
                            ? 'bg-white text-[#111111] scale-110 shadow-sm'
                            : 'bg-white/10 border border-white/10'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      {CUSTOM_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={c.label}
                          onClick={() => setCustomTagColorId(c.id)}
                          className={`w-5 h-5 rounded-full cursor-pointer transition-all duration-200 hover:scale-125 active:scale-90 ${
                            customTagColorId === c.id ? 'ring-2 ring-offset-2 ring-offset-[#14141D] ring-white scale-110' : ''
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>

                    <div className="inline-flex bg-white/5 border border-white/10 rounded-full p-0.5">
                      {CUSTOM_SIZES.map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => setCustomTagSizeId(sz.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer transition-all ${
                            customTagSizeId === sz.id
                              ? 'bg-white text-[#111111]'
                              : 'text-white/60 hover:text-white'
                          }`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </form>

              <div className="divide-y divide-white/10 border-t border-b border-white/10">
                {players.map((player) => {
                  const currentBadgeId = roastVotes[player.id] || 'fraidy-cat';
                  const currentBadge =
                    squadBadges.find((b) => b.id === currentBadgeId) || squadBadges[0];
                  const isRoast = currentBadgeId !== 'sher';

                  return (
                    <div key={player.id} className="py-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                        <div className="text-base font-medium text-white flex items-center gap-2.5">
                          {player.name}
                          {player.redeemed && (
                            <span className="bg-[#10B981] text-[#111111] text-[9px] font-bold tracking-wider px-2.5 py-0.5 rounded-full uppercase">
                              REDEEMED ✓
                            </span>
                          )}
                        </div>
                        <span
                          className={`font-bold tracking-[0.1em] rounded-full uppercase ${
                            currentBadge.sizeClass || 'text-[10px] px-3 py-1'
                          }`}
                          style={{
                            backgroundColor: currentBadge.bg || '#EAE7E1',
                            color: currentBadge.color || '#141416',
                          }}
                        >
                          {currentBadge.emoji} {currentBadge.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {squadBadges.map((b) => (
                          <button
                            key={b.id}
                            onClick={() => handleVoteBadge(player.id, b.id)}
                            className={`px-3 py-2 rounded-full text-[11px] font-semibold tracking-wide transition-all cursor-pointer border ${
                              currentBadgeId === b.id
                                ? 'bg-white text-[#111111] border-white'
                                : 'bg-white/5 text-white/70 border-white/15 hover:border-white/40'
                            }`}
                          >
                            {b.emoji} {b.label}
                          </button>
                        ))}
                      </div>

                      {isRoast && (
                        <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-white/45">{currentBadge.redeemRule}</span>
                          <button
                            onClick={() => handleSimulateRedeem(player.id)}
                            className="inline-flex items-center gap-1 font-semibold text-[#FBBF24] hover:text-white transition-colors cursor-pointer shrink-0"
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

            {/* Right Column: Glowing IG Story Card Studio */}
            <div className="lg:col-span-5 bg-gradient-to-b from-[#1A1A26] to-[#12121A] rounded-2xl p-6 sm:p-8 flex flex-col justify-between border border-white/12 shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#FBBF24]">
                  9:16 INSTAGRAM STORY CARD
                </span>
                <h3 className="text-3xl font-normal tracking-[-0.02em] mt-2 text-white">
                  Expose Your Squad on IG Stories.
                </h3>
                <p className="text-xs text-white/65 mt-2 leading-relaxed">
                  Download a 9:16 Story Poster in 1 click. Whoever gets{' '}
                  <strong className="text-[#EA493A]">FRAIDY-CAT</strong> will book the next trip
                  just to clear their name.
                </p>

                {/* Crisp White Studio Preview Card */}
                <div className="mt-6 bg-white rounded-xl p-5 shadow-[0_14px_40px_rgba(0,0,0,0.45)] space-y-3">
                  <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-black/45 border-b border-black/10 pb-2.5">
                    <span>{mission.shortLabel}</span>
                    <span>{squadName}</span>
                  </div>
                  {players.slice(0, 4).map((p) => {
                    const bId = roastVotes[p.id] || 'fraidy-cat';
                    const b = squadBadges.find((x) => x.id === bId) || squadBadges[0];
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between text-xs py-1"
                      >
                        <span className="font-medium text-[#141416]">{p.name}</span>
                        <span
                          className="font-semibold text-[10px] tracking-wider uppercase"
                          style={{ color: b.color || '#141416' }}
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
                  className="w-full py-3.5 rounded-full bg-white text-[#111111] font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-[#FBBF24] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download 9:16 IG Story Card
                </button>

                <button
                  onClick={handleBookBucketlistt}
                  className="w-full py-3.5 rounded-full bg-[#EA493A] text-white font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-white hover:text-[#111111] transition-colors cursor-pointer shadow-sm"
                >
                  Book Next Trip to Remove Badge
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cold Feet Buster: POV & Safety Modal (Dark Obsidian) */}
      {showPovModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#14141D] text-white border border-white/15 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="relative aspect-video">
              <img src={mission.image} alt={mission.title} className="w-full h-full object-cover" />
              <button
                onClick={() => setShowPovModal(false)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/75 text-white border border-white/20 flex items-center justify-center shadow-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-3 bg-[#EA493A] text-white text-[10px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full">
                POV PREVIEW
              </div>
            </div>
            <div className="p-6">
              <h4 className="text-xl font-normal tracking-tight text-white">{mission.title}</h4>
              <p className="text-sm text-white/75 mt-2">{mission.povHook}</p>
              <div className="mt-4 bg-white/5 border border-white/10 rounded-xl p-3.5 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
                <div className="text-xs text-white/80">
                  <strong className="text-white">100% Certified Safety:</strong> {mission.safetyNote}
                </div>
              </div>
              <button
                onClick={() => setShowPovModal(false)}
                className="mt-5 w-full py-3 rounded-full bg-white text-[#111111] hover:bg-[#EA493A] hover:text-white transition-colors text-[11px] font-semibold uppercase tracking-widest cursor-pointer"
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
