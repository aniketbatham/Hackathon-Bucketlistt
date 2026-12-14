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
import { WHATSAPP_EMOJI_CATEGORIES } from '../data/whatsappEmojis';
import { downloadStoryPoster, generateStoryPosterBlob } from '../utils/posterGenerator';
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
  { label: 'FULL SEND LEGEND', emoji: '🔥', colorId: 'emerald' },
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

const UPCOMING_HOLIDAYS = [
  {
    id: 'xmas',
    label: 'Christmas Long Weekend',
    dates: 'Dec 25–27 (Fri–Sun)',
    leaves: '0 Leaves Needed',
  },
  {
    id: 'newyear',
    label: 'New Year Weekend',
    dates: 'Jan 1–3 (Fri–Sun)',
    leaves: '0 Leaves Needed',
  },
  {
    id: 'sankranti',
    label: 'Sankranti / Pongal',
    dates: 'Jan 14–17 (Thu–Sun)',
    leaves: '1 Leave → 4 Days',
  },
  {
    id: 'republic',
    label: 'Republic Day Weekend',
    dates: 'Jan 23–26 (Sat–Tue)',
    leaves: '1 Leave → 4 Days',
  },
];

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const generateGroupCode = () => {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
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
      const urlCode = new URLSearchParams(window.location.search).get('code');
      if (urlCode) {
        const clean = urlCode.trim().toUpperCase();
        localStorage.setItem('squadbet_challenge_id_v1', clean);
        return clean;
      }
      const existing = localStorage.getItem('squadbet_challenge_id_v1');
      if (existing) return existing;
      const created = generateGroupCode();
      localStorage.setItem('squadbet_challenge_id_v1', created);
      return created;
    } catch {
      return generateGroupCode();
    }
  });
  const [squadName, setSquadName] = useState('Hostel 4 Gang');
  const [players, setPlayers] = useState(DEFAULT_PLAYERS);
  const [newFriendName, setNewFriendName] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [showJoinCode, setShowJoinCode] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joinSuccess, setJoinSuccess] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const [showPovModal, setShowPovModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [selectedLedgeId, setSelectedLedgeId] = useState('p2');
  const [dominoTriggered, setDominoTriggered] = useState(false);
  const [screamBet, setScreamBet] = useState('Aman');
  const [completedDares, setCompletedDares] = useState([]);
  const [selectedHolidayId, setSelectedHolidayId] = useState('xmas');
  const [holidayVoterName, setHolidayVoterName] = useState('');
  const [holidayVotes, setHolidayVotes] = useState(() => {
    try {
      const saved = localStorage.getItem(`squadbet_holiday_votes_${challengeId}`);
      return saved ? JSON.parse(saved) : { xmas: ['You (Captain)'] };
    } catch {
      return { xmas: ['You (Captain)'] };
    }
  });
  // Per-tag ballots: { [badgeId]: { [voterId]: targetPlayerId } }
  // Starts empty (neutral) — 1 person can cast at most 1 vote per tag across the squad.
  const [tagBallots, setTagBallots] = useState(() => {
    try {
      const saved = localStorage.getItem(`squadbet_ballots_${challengeId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  // Locked individual voter profile for this device/tab (cannot vote on behalf of others)
  const [myVoterId, setMyVoterId] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const queryVoter = params.get('voter');
      if (queryVoter) return queryVoter;
      const codeParam = params.get('code');
      const targetId = codeParam ? codeParam.trim().toUpperCase() : challengeId;
      const savedVoter = localStorage.getItem(`squadbet_voter_${targetId}`);
      if (savedVoter) return savedVoter;
      return codeParam ? null : 'p1';
    } catch {
      return 'p1';
    }
  });
  const [copiedInviteId, setCopiedInviteId] = useState(null);
  const [igShareStatus, setIgShareStatus] = useState('');

  // User-Created Custom Tags (Suggested + Squad Custom Tags)
  const [squadBadges, setSquadBadges] = useState(() => {
    try {
      const saved = localStorage.getItem(`squadbet_badges_${challengeId}`);
      if (saved) {
        const customOnly = JSON.parse(saved);
        if (Array.isArray(customOnly)) return [...ROAST_BADGES, ...customOnly];
      }
    } catch {
      // Ignore storage errors
    }
    return ROAST_BADGES;
  });
  const [customTagText, setCustomTagText] = useState('');
  const [customTagEmoji, setCustomTagEmoji] = useState('☕');
  const [customTagColorId, setCustomTagColorId] = useState('coral');
  const [customTagSizeId, setCustomTagSizeId] = useState('md');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiSearch, setEmojiSearch] = useState('');
  const [activeEmojiCatId, setActiveEmojiCatId] = useState('smileys');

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
      const codeParam = params.get('code');
      const voterParam = params.get('voter');
      const targetId = codeParam ? codeParam.trim().toUpperCase() : challengeId;

      if (voterParam) {
        setMyVoterId(voterParam);
        try {
          localStorage.setItem(`squadbet_voter_${targetId}`, voterParam);
        } catch {
          // ignore
        }
      }

      if (codeParam && !voterParam) {
        setJoinCodeInput(targetId);
        setShowJoinCode(true);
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
        if (remote.roastVotes?.__ballots) {
          setTagBallots(remote.roastVotes.__ballots);
        }
        if (Array.isArray(remote.roastVotes?.__customBadges)) {
          setSquadBadges([...ROAST_BADGES, ...remote.roastVotes.__customBadges]);
        }
        if (remote.roastVotes?.__holidayVotes) {
          setHolidayVotes(remote.roastVotes.__holidayVotes);
        }
      });
    } catch {
      // Ignore malformed query params
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist & sync ballots + custom tags live across tabs for the same Group Code
  useEffect(() => {
    const ballotKey = `squadbet_ballots_${challengeId}`;
    const badgeKey = `squadbet_badges_${challengeId}`;
    const handleStorage = (e) => {
      if (e.key === ballotKey && e.newValue) {
        try {
          setTagBallots(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
      if (e.key === badgeKey && e.newValue) {
        try {
          const customOnly = JSON.parse(e.newValue);
          if (Array.isArray(customOnly)) setSquadBadges([...ROAST_BADGES, ...customOnly]);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    let channel;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(ballotKey);
      channel.onmessage = (msg) => {
        if (msg?.data?.ballots) setTagBallots(msg.data.ballots);
        if (Array.isArray(msg?.data?.customBadges)) {
          setSquadBadges([...ROAST_BADGES, ...msg.data.customBadges]);
        }
      };
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, [challengeId]);

  const effectiveVoterId = useMemo(
    () => (myVoterId && players.some((p) => p.id === myVoterId) ? myVoterId : null),
    [players, myVoterId]
  );

  const handleClaimProfile = (voterId) => {
    setMyVoterId(voterId);
    try {
      localStorage.setItem(`squadbet_voter_${challengeId}`, voterId);
    } catch {
      // ignore
    }
  };

  const tagResults = useMemo(() => {
    const validIds = new Set(players.map((p) => p.id));
    const results = {};

    squadBadges.forEach((badge) => {
      const ballotsForTag = tagBallots[badge.id] || {};
      const countsByPlayer = {};
      players.forEach((p) => {
        countsByPlayer[p.id] = 0;
      });

      Object.entries(ballotsForTag).forEach(([voterId, targetId]) => {
        if (validIds.has(voterId) && validIds.has(targetId)) {
          countsByPlayer[targetId] = (countsByPlayer[targetId] || 0) + 1;
        }
      });

      let maxVotes = 0;
      players.forEach((p) => {
        if (countsByPlayer[p.id] > maxVotes) maxVotes = countsByPlayer[p.id];
      });

      const leaders =
        maxVotes > 0 ? players.filter((p) => countsByPlayer[p.id] === maxVotes) : [];

      results[badge.id] = {
        countsByPlayer,
        maxVotes,
        winnerId: leaders.length === 1 ? leaders[0].id : null,
        isTie: leaders.length > 1,
      };
    });

    return results;
  }, [players, squadBadges, tagBallots]);

  const wonBadgesByPlayer = useMemo(() => {
    const map = {};
    players.forEach((p) => {
      const won = squadBadges
        .filter((b) => tagResults[b.id]?.winnerId === p.id)
        .sort(
          (a, b) =>
            (tagResults[b.id]?.countsByPlayer[p.id] || 0) -
            (tagResults[a.id]?.countsByPlayer[p.id] || 0)
        );
      map[p.id] = won;
    });
    return map;
  }, [players, squadBadges, tagResults]);

  const roastVotes = useMemo(() => {
    const votes = {};
    players.forEach((p) => {
      if (p.redeemed) {
        votes[p.id] = 'sher';
      } else if (wonBadgesByPlayer[p.id]?.length > 0) {
        votes[p.id] = wonBadgesByPlayer[p.id][0].id;
      }
    });
    return votes;
  }, [players, wonBadgesByPlayer]);

  useEffect(() => {
    const customBadges = squadBadges.filter((b) => b.isCustom);
    saveSquadChallengeRemote({
      id: challengeId,
      squadName,
      missionId: selectedMissionId,
      players,
      screamBet,
      completedDares,
      roastVotes: {
        ...roastVotes,
        __ballots: tagBallots,
        __customBadges: customBadges,
        __holidayVotes: holidayVotes,
      },
    });
  }, [
    challengeId,
    squadName,
    selectedMissionId,
    players,
    screamBet,
    completedDares,
    roastVotes,
    tagBallots,
    squadBadges,
    holidayVotes,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(
        `squadbet_holiday_votes_${challengeId}`,
        JSON.stringify(holidayVotes)
      );
    } catch {
      // ignore storage errors
    }
  }, [challengeId, holidayVotes]);

  const leadingHoliday = useMemo(() => {
    let best = UPCOMING_HOLIDAYS[0];
    let maxCount = -1;
    UPCOMING_HOLIDAYS.forEach((h) => {
      const count = (holidayVotes[h.id] || []).length;
      if (count > maxCount) {
        maxCount = count;
        best = h;
      }
    });
    return { ...best, count: Math.max(maxCount, 0) };
  }, [holidayVotes]);

  const handleVoteHoliday = (e) => {
    e.preventDefault();
    const activePlayer = players.find((p) => p.id === myVoterId);
    const voter = (holidayVoterName.trim() || activePlayer?.name || 'You').slice(0, 32);
    setHolidayVotes((prev) => {
      const current = prev[selectedHolidayId] || [];
      const exists = current.some((n) => n.toLowerCase() === voter.toLowerCase());
      if (exists) return prev;
      return {
        ...prev,
        [selectedHolidayId]: [...current, voter],
      };
    });
    setHolidayVoterName('');
    confetti({ particleCount: 28, spread: 55, origin: { y: 0.72 } });
  };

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

  const handleCreateNewGroup = async (e) => {
    e.preventDefault();
    const grp = newGroupName.trim() || 'My Adventure Squad';
    const cap = captainName.trim() || 'You (Captain)';
    const nextCode = generateGroupCode();
    const capId = `p-cap-${Date.now().toString(36)}`;
    const freshPlayers = [
      { id: capId, name: cap, status: 'locked', role: 'Group Captain', redeemed: false },
    ];
    try {
      localStorage.setItem('squadbet_challenge_id_v1', nextCode);
      localStorage.setItem(`squadbet_voter_${nextCode}`, capId);
      window.history.replaceState(null, '', `?code=${encodeURIComponent(nextCode)}`);
    } catch {
      // ignore history/storage errors
    }
    setChallengeId(nextCode);
    setMyVoterId(capId);
    setSquadName(grp);
    setPlayers(freshPlayers);
    setSelectedLedgeId(capId);
    setCompletedDares([]);
    setScreamBet(cap);
    setTagBallots({});
    setSquadBadges(ROAST_BADGES);
    setShowJoinCode(false);
    setShowCreateGroup(false);
    setNewGroupName('');
    setCaptainName('');
    setJoinError('');
    setJoinSuccess(`Group created! Share code: ${nextCode}`);
    setTimeout(() => setJoinSuccess(''), 4000);
    onIncrementMetric('challengesCreated');
    await saveSquadChallengeRemote({
      id: nextCode,
      squadName: grp,
      missionId: mission.id,
      players: freshPlayers,
      screamBet: cap,
      completedDares: [],
      roastVotes: { [capId]: 'sher' },
    });
  };

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    const code = joinCodeInput.trim().toUpperCase();
    const memberName = joinName.trim();
    setJoinError('');

    if (code.length < 4) {
      setJoinError('Enter a valid group code (e.g. K9M4X2).');
      return;
    }
    if (!memberName) {
      setJoinError('Enter your name to join the group.');
      return;
    }

    setJoinLoading(true);
    const remote = await fetchSquadChallengeRemote(code);
    setJoinLoading(false);

    if (!remote) {
      setJoinError(`No group found for code "${code}". Check the code and try again.`);
      return;
    }

    const remotePlayers = Array.isArray(remote.players) ? remote.players : [];
    const existing = remotePlayers.find(
      (p) => p.name.toLowerCase() === memberName.toLowerCase()
    );
    const newMember =
      existing || {
        id: `p-${Date.now().toString(36)}`,
        name: memberName,
        status: 'pending',
        role: 'Joined with Code · At Risk',
        redeemed: false,
      };
    const updatedPlayers = existing ? remotePlayers : [...remotePlayers, newMember];

    try {
      localStorage.setItem('squadbet_challenge_id_v1', code);
      localStorage.setItem(`squadbet_voter_${code}`, newMember.id);
      window.history.replaceState(null, '', `?code=${encodeURIComponent(code)}`);
    } catch {
      // ignore
    }

    setChallengeId(code);
    setMyVoterId(newMember.id);
    if (remote.squadName) setSquadName(remote.squadName);
    if (remote.missionId) onSelectMissionId(remote.missionId);
    setPlayers(updatedPlayers);
    setSelectedLedgeId(newMember.id);
    if (remote.screamBet) setScreamBet(remote.screamBet);
    if (Array.isArray(remote.completedDares)) setCompletedDares(remote.completedDares);
    if (remote.roastVotes?.__ballots) setTagBallots(remote.roastVotes.__ballots);
    if (Array.isArray(remote.roastVotes?.__customBadges)) {
      setSquadBadges([...ROAST_BADGES, ...remote.roastVotes.__customBadges]);
    }

    setJoinCodeInput('');
    setJoinName('');
    setShowJoinCode(false);
    setJoinSuccess(`Joined ${remote.squadName || 'Group'} (${code})!`);
    setTimeout(() => setJoinSuccess(''), 3500);
    onIncrementMetric('challengesCreated');

    await saveSquadChallengeRemote({
      id: code,
      squadName: remote.squadName || squadName,
      missionId: remote.missionId || mission.id,
      players: updatedPlayers,
      screamBet: remote.screamBet || screamBet,
      completedDares: remote.completedDares || completedDares,
      roastVotes: remote.roastVotes || roastVotes,
    });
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
      if (remote.roastVotes?.__ballots) setTagBallots(remote.roastVotes.__ballots);
      if (Array.isArray(remote.roastVotes?.__customBadges)) {
        setSquadBadges([...ROAST_BADGES, ...remote.roastVotes.__customBadges]);
      }
      if (remote.roastVotes?.__holidayVotes) {
        setHolidayVotes(remote.roastVotes.__holidayVotes);
      }
      setSyncStatus('Synced!');
    } else {
      setSyncStatus('Saved locally');
    }
    setTimeout(() => setSyncStatus(''), 2000);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(challengeId);
    setCopiedCode(true);
    onIncrementMetric('cardsShared');
    setTimeout(() => setCopiedCode(false), 2200);
  };

  const handleWhatsAppChallenge = () => {
    const pendingNames = players
      .filter((p) => p.status === 'pending' || p.status === 'domino')
      .map((p) => p.name)
      .join(', ');
    const text = `Bro we've been saying "next month pakka" since 2023 😅\n\n🔥 *${squadName}* checked *${mission.title}* (₹${mission.totalPrice}/head · 10% Lock = ₹${mission.lockPrice}) & pulled the Next 4 Holidays Poll!\n📅 Leading Window: *${leadingHoliday.label}* (${leadingHoliday.dates} · ${leadingHoliday.leaves})\n🔑 Join on Bucketlistt using Group Code: *${challengeId}*\n⏳ Still on the edge: ${
      pendingNames || 'Everyone locked in!'
    }\n👉 ${window.location.origin}/?code=${challengeId}`;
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

  const persistAndBroadcast = (nextBallots, nextBadges) => {
    const ballotKey = `squadbet_ballots_${challengeId}`;
    const badgeKey = `squadbet_badges_${challengeId}`;
    try {
      if (nextBallots) localStorage.setItem(ballotKey, JSON.stringify(nextBallots));
      if (nextBadges) {
        localStorage.setItem(badgeKey, JSON.stringify(nextBadges.filter((b) => b.isCustom)));
      }
    } catch {
      // Ignore storage errors
    }
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(ballotKey);
      ch.postMessage({
        ballots: nextBallots || undefined,
        customBadges: nextBadges ? nextBadges.filter((b) => b.isCustom) : undefined,
      });
      ch.close();
    }
  };

  const handleVoteBadge = (targetPlayerId, badgeId) => {
    if (!effectiveVoterId || targetPlayerId === effectiveVoterId) return;
    setTagBallots((prev) => {
      const currentForTag = { ...(prev[badgeId] || {}) };
      if (currentForTag[effectiveVoterId] === targetPlayerId) {
        delete currentForTag[effectiveVoterId];
      } else {
        // 1 voter can cast at most 1 vote per tag across the entire squad
        currentForTag[effectiveVoterId] = targetPlayerId;
      }
      const next = { ...prev, [badgeId]: currentForTag };
      persistAndBroadcast(next, null);
      return next;
    });
    setPlayers((prev) =>
      prev.map((p) => (p.id === targetPlayerId ? { ...p, redeemed: false } : p))
    );
  };

  const handleCopyFriendVoteLink = (player) => {
    const url = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(
      challengeId
    )}&voter=${encodeURIComponent(player.id)}`;
    navigator.clipboard?.writeText(url);
    setCopiedInviteId(player.id);
    setTimeout(() => setCopiedInviteId((prev) => (prev === player.id ? null : prev)), 2200);
  };

  const handleSimulateRedeem = (playerId) => {
    confetti({ particleCount: 70, spread: 80, origin: { y: 0.65 } });
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === playerId ? { ...p, status: 'locked', redeemed: true, role: 'Badge Shattered' } : p
      )
    );
    setTagBallots((prev) => {
      const next = {};
      Object.entries(prev).forEach(([bId, ballots]) => {
        const filtered = {};
        Object.entries(ballots).forEach(([voterId, targetId]) => {
          if (targetId !== playerId) filtered[voterId] = targetId;
        });
        next[bId] = filtered;
      });
      persistAndBroadcast(next, null);
      return next;
    });
  };

  const handleBookBucketlistt = () => {
    onIncrementMetric('bucketlisttClicks');
    window.location.assign(mission.bucketlisttUrl);
  };

  const handleShareChallengeSocial = async (platform) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(
      challengeId
    )}`;
    const pendingNames = players
      .filter((p) => p.status === 'pending' || p.status === 'domino')
      .map((p) => p.name)
      .join(', ');
    const text = `🔥 ${squadName} challenged you to ${mission.title}!\nJoin on Bucketlistt with Group Code: ${challengeId}\nStill on the edge: ${
      pendingNames || 'Everyone not locked yet!'
    }\nTag @bucketlistt · ${shareUrl}`;
    onIncrementMetric('cardsShared');

    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
      return;
    }
    if (platform === 'telegram') {
      window.open(
        `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    if (platform === 'x') {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    if (platform === 'facebook') {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          shareUrl
        )}&quote=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    if (platform === 'instagram' || platform === 'youtube' || platform === 'snapchat') {
      try {
        await navigator.clipboard?.writeText(text);
      } catch {
        // Ignore clipboard errors
      }
      if (navigator.share) {
        try {
          await navigator.share({
            title: `${squadName} — ${mission.shortLabel}`,
            text,
            url: shareUrl,
          });
          return;
        } catch {
          // Fall back to opening platform
        }
      }
      const targetUrls = {
        instagram: 'https://www.instagram.com/',
        youtube: 'https://www.youtube.com/shorts',
        snapchat: 'https://www.snapchat.com/',
      };
      setIgShareStatus(`Caption & link copied for ${platform.toUpperCase()}!`);
      setTimeout(() => setIgShareStatus(''), 3000);
      window.open(targetUrls[platform], '_blank', 'noopener,noreferrer');
      return;
    }
    if (platform === 'copy') {
      try {
        await navigator.clipboard?.writeText(text);
        setIgShareStatus('Challenge link & caption copied!');
        setTimeout(() => setIgShareStatus(''), 2500);
      } catch {
        // Ignore
      }
    }
  };

  const handleDownloadPoster = () => {
    onIncrementMetric('cardsShared');
    downloadStoryPoster({ squadName, mission, players, votes: roastVotes, badges: squadBadges });
  };

  const buildRoastShareText = () => {
    const lines = players.slice(0, 6).map((p) => {
      const bId = roastVotes[p.id];
      const b = squadBadges.find((x) => x.id === bId);
      return `• ${p.name}: ${b ? `${b.emoji} ${b.label}` : 'Awaiting Squad Vote'}`;
    });
    const shareUrl = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(
      challengeId
    )}`;
    return `🔥 ${squadName} — ${mission.shortLabel} Post-Trip Verdict!\n${lines.join(
      '\n'
    )}\n\nTag @bucketlistt · Group Code: ${challengeId}\nJoin or challenge your squad: ${shareUrl}`;
  };

  const handleShareRoastSocial = async (platform) => {
    const text = buildRoastShareText();
    const shareUrl = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(
      challengeId
    )}`;
    onIncrementMetric('cardsShared');

    // Generate the actual 9:16 Team Badge Card PNG File so it can be attached directly
    const blob = await generateStoryPosterBlob({
      squadName,
      mission,
      players,
      votes: roastVotes,
      badges: squadBadges,
    });
    const fileName = `Bucketlistt-${mission.shortLabel.replace(/\s+/g, '-')}-Badges.png`;
    const posterFile = blob ? new File([blob], fileName, { type: 'image/png' }) : null;

    // 1. Native File Share (Mobile / Supported Desktops): attaches the Badge Card PNG directly!
    if (
      posterFile &&
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [posterFile] })
    ) {
      try {
        await navigator.share({
          title: `${squadName} — @bucketlistt Squad Verdict`,
          text,
          files: [posterFile],
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
        // Fall through to browser share + image clipboard fallback
      }
    }

    // 2. Desktop Fallback: Copy actual Badge Card PNG image + caption to clipboard & download PNG
    let copiedImage = false;
    if (blob && navigator.clipboard && typeof ClipboardItem !== 'undefined') {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        copiedImage = true;
      } catch {
        // Fallback to text copy below
      }
    }
    if (!copiedImage) {
      try {
        await navigator.clipboard?.writeText(text);
      } catch {
        // Ignore clipboard errors
      }
    }

    downloadStoryPoster({ squadName, mission, players, votes: roastVotes, badges: squadBadges });
    setIgShareStatus(
      copiedImage
        ? 'Team Badge Card image copied (Ctrl+V / Cmd+V to paste) & PNG downloaded!'
        : 'Team Badge Card PNG downloaded & caption copied — attach it in your post!'
    );
    setTimeout(() => setIgShareStatus(''), 4000);

    if (platform === 'native') return;
    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
      return;
    }
    if (platform === 'x') {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    if (platform === 'telegram') {
      window.open(
        `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    if (platform === 'facebook') {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          shareUrl
        )}&quote=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    if (platform === 'youtube') {
      window.open('https://www.youtube.com/shorts', '_blank', 'noopener,noreferrer');
      return;
    }
    if (platform === 'snapchat') {
      window.open('https://www.snapchat.com/', '_blank', 'noopener,noreferrer');
      return;
    }
    if (platform === 'instagram') {
      window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    }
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
    setSquadBadges((prev) => {
      const next = [...prev, newBadge];
      persistAndBroadcast(null, next);
      return next;
    });
    setCustomTagText('');
    confetti({ particleCount: 35, spread: 55, origin: { y: 0.72 } });
  };

  const hypePercent = Math.round((completedDares.length / mission.dares.length) * 100);

  return (
    <section
      id="game-arena-section"
      className="relative z-30 bg-[#FAF9F6] text-[#141416] py-20 sm:py-28 px-5 sm:px-10 border-t border-black/10"
    >
      <div className="max-w-6xl mx-auto">
        {/* KILN Studio Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-black/10">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C93325] block mb-3">
              THE FRAIDY-CAT GAME · ZERO SIGN-UP
            </span>
            <h2 className="text-4xl sm:text-6xl font-normal tracking-[-0.035em] leading-[1.02]">
              Play <span className="text-black/65">Fraidy-Cat.</span>
            </h2>
          </div>

          {/* Minimal Studio Pill Switcher */}
          <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto bg-[#EAE7E1] p-1 rounded-2xl sm:rounded-full self-start gap-1">
            {[
              { id: 'level1', label: '01 · Fraidy-Cat Dare' },
              { id: 'level2', label: '02 · Live Dares' },
              { id: 'level3', label: '03 · Roast & Redeem' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`px-2 sm:px-5 py-2.5 rounded-xl sm:rounded-full text-[10px] sm:text-[11px] font-semibold tracking-[0.04em] sm:tracking-[0.06em] uppercase transition-all cursor-pointer text-center leading-tight ${
                  activeTab === tab.id
                    ? 'bg-[#141416] text-white shadow-sm'
                    : 'text-black/60 hover:text-[#141416]'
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
                    ? 'bg-[#141416] text-white border-[#141416]'
                    : 'bg-white text-[#141416] border-black/12 hover:border-black/40'
                }`}
              >
                <span className="text-[10px] font-mono opacity-50">0{i + 1}</span>
                <span className="text-[11px] font-semibold tracking-[0.06em] uppercase">
                  {m.shortLabel}
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    active ? 'text-[#EA493A]' : 'text-black/45'
                  }`}
                >
                  {m.city}
                </span>
              </button>
            );
          })}
        </div>

        {/* ===================================================== */}
        {/* LEVEL 1: MISSION CARD & SQUAD DARE BOARD              */}
        {/* ===================================================== */}
        {activeTab === 'level1' && (
          <div className="pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Column: Editorial Mission Card */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-white rounded-2xl overflow-hidden border border-black/8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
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
                  <div className="absolute top-4 right-4 bg-[#141416]/85 text-white px-3 py-1 rounded-full text-[10px] font-mono flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-[#EA493A]" />
                    {formatTimer(secondsLeft)}
                  </div>
                </div>

                <div className="p-6 sm:p-7">
                  <h3 className="text-2xl font-normal tracking-[-0.02em]">{mission.title}</h3>
                  <p className="text-xs text-black/55 mt-1">{mission.thrillStat}</p>

                  {/* Mission Level & POV */}
                  <div className="mt-6 pt-5 border-t border-black/10 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.16em] text-black/45 font-semibold">
                        THRILL LEVEL
                      </div>
                      <div className="text-2xl font-normal tracking-tight mt-0.5">
                        {mission.difficulty}
                      </div>
                    </div>
                    <button
                      onClick={() => setShowPovModal(true)}
                      className="inline-flex items-center gap-1.5 bg-[#FAF9F6] border border-black/15 px-4 py-2 rounded-full text-[11px] font-semibold tracking-wider uppercase hover:bg-[#141416] hover:text-white transition-colors cursor-pointer"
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
                              ? 'bg-[#141416] text-white'
                              : 'bg-[#FAF9F6] border border-black/10 text-black/70 hover:border-black/30'
                          }`}
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Direct Bucketlistt CTA + 8-Week Emergency Flexi-Pass */}
              <div className="p-6 sm:p-7 pt-0 space-y-4">
                <div className="rounded-xl bg-[#ECFDF5] border border-emerald-200 p-3.5 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-[11px] leading-relaxed text-emerald-950">
                    <div className="font-bold uppercase tracking-wider text-[10px] text-emerald-800">
                      8-Week Emergency Flexi-Pass · Zero Deduction
                    </div>
                    <span className="text-emerald-900/85">
                      Sudden emergency? Your pre-booked Bucketlistt amount stays <strong>100% safe</strong> — reschedule anytime within <strong>8 weeks</strong> at zero cancellation loss.
                    </span>
                  </div>
                </div>

                <div>
                  <button
                    onClick={handleBookBucketlistt}
                    className="w-full py-4 rounded-full bg-[#EA493A] text-white font-semibold text-[11px] tracking-[0.12em] uppercase flex items-center justify-center gap-2 hover:bg-[#141416] transition-colors cursor-pointer"
                  >
                    Book {lockedCount} Squad Slots on Bucketlistt
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <p className="text-[10px] text-center text-black/45 mt-2.5 tracking-wide">
                    {lockedCount} locked · {pendingCount} pending · 8-week free reschedule included
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Editorial Squad Roster */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-black/10">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-black/45 block">
                        SQUAD ROSTER
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#141416] text-white text-[10px] font-mono tracking-widest hover:bg-[#EA493A] transition-colors cursor-pointer"
                        title="Click to copy Group Code"
                      >
                        CODE: {challengeId}
                        {copiedCode ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                      </button>
                    </div>
                    <input
                      value={squadName}
                      onChange={(e) => setSquadName(e.target.value)}
                      className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] bg-transparent border-b border-transparent hover:border-black/20 focus:border-[#141416] outline-none mt-1 w-full sm:w-64"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSyncGroup}
                      className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase px-3 py-1.5 rounded-full bg-black/5 border border-black/10 text-black/75 hover:bg-black/10 transition-colors cursor-pointer"
                      title="Sync latest squad updates from cloud"
                    >
                      <RefreshCw className="w-3 h-3" />
                      {syncStatus || 'Sync'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowJoinCode((v) => !v);
                        setShowCreateGroup(false);
                        setJoinError('');
                      }}
                      className={`inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase px-3.5 py-1.5 rounded-full border transition-colors cursor-pointer ${
                        showJoinCode
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white text-[#141416] border-black/20 hover:border-emerald-600 hover:text-emerald-700'
                      }`}
                    >
                      <UserPlus className="w-3 h-3" />
                      {showJoinCode ? 'Close' : 'Join Code'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateGroup((v) => !v);
                        setShowJoinCode(false);
                      }}
                      className={`inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase px-3.5 py-1.5 rounded-full border transition-colors cursor-pointer ${
                        showCreateGroup
                          ? 'bg-[#EA493A] border-[#EA493A] text-white'
                          : 'bg-[#141416] text-white border-[#141416] hover:bg-[#EA493A] hover:border-[#EA493A]'
                      }`}
                    >
                      <Plus className="w-3 h-3" />
                      {showCreateGroup ? 'Close' : 'New Group'}
                    </button>
                    <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider uppercase ml-1">
                      <span className="text-black/70">{lockedCount} Locked</span>
                      <span className="text-black/20">/</span>
                      <span className="text-[#EA493A]">{fraidyCatCount} Fraidy-Cat</span>
                    </div>
                  </div>
                </div>

                {joinSuccess && (
                  <div className="mt-4 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-medium flex items-center justify-between">
                    <span>{joinSuccess}</span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="text-[10px] font-semibold uppercase tracking-wider underline cursor-pointer"
                    >
                      {copiedCode ? 'Copied!' : 'Copy Code'}
                    </button>
                  </div>
                )}

                {/* Create New Group Panel */}
                {showCreateGroup && (
                  <form
                    onSubmit={handleCreateNewGroup}
                    className="mt-4 p-4 rounded-2xl bg-black/[0.03] border border-[#EA493A]/35 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#EA493A]">
                        Start a Fresh Trip Group
                      </span>
                      <span className="text-[10px] text-black/50">
                        Generates a 6-character Group Code
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Group name (e.g. Goa Chaos 2026)"
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                        className="bg-white border border-black/15 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#141416] placeholder:text-black/40 outline-none focus:border-[#EA493A]"
                      />
                      <input
                        type="text"
                        placeholder="Your name (Captain)"
                        value={captainName}
                        onChange={(e) => setCaptainName(e.target.value)}
                        className="bg-white border border-black/15 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#141416] placeholder:text-black/40 outline-none focus:border-[#EA493A]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#EA493A] text-white text-[11px] font-semibold tracking-wider uppercase px-5 py-2.5 rounded-full hover:bg-[#141416] transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Create Group &amp; Get Code
                    </button>
                  </form>
                )}

                {/* Join Group by Code Panel */}
                {showJoinCode && (
                  <form
                    onSubmit={handleJoinByCode}
                    className="mt-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-emerald-700">
                        Join a Group with Code
                      </span>
                      <span className="text-[10px] text-emerald-800/70">
                        Ask your group captain for the 6-character code
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Group Code (e.g. K9M4X2)"
                        value={joinCodeInput}
                        onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                        maxLength={16}
                        className="bg-white border border-black/15 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#141416] placeholder:text-black/40 placeholder:font-sans placeholder:tracking-normal outline-none focus:border-emerald-600"
                      />
                      <input
                        type="text"
                        placeholder="Your name..."
                        value={joinName}
                        onChange={(e) => setJoinName(e.target.value)}
                        className="bg-white border border-black/15 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#141416] placeholder:text-black/40 outline-none focus:border-emerald-600"
                      />
                    </div>
                    {joinError && (
                      <p className="text-xs text-[#C93325] font-medium">{joinError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={joinLoading}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 text-white text-[11px] font-semibold tracking-wider uppercase px-5 py-2.5 rounded-full hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {joinLoading ? 'Joining...' : 'Join Group'}
                    </button>
                  </form>
                )}

                {/* Add Friend Form */}
                <form onSubmit={handleAddFriend} className="mt-5 flex gap-2">
                  <input
                    type="text"
                    placeholder="Tag a friend (e.g. Siddharth) — starts at Fraidy-Cat risk..."
                    value={newFriendName}
                    onChange={(e) => setNewFriendName(e.target.value)}
                    className="flex-1 bg-white border border-black/10 rounded-full px-5 py-3 text-xs sm:text-sm outline-none focus:ring-1 focus:ring-[#141416]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 bg-[#141416] text-white text-[11px] font-semibold tracking-wider uppercase px-5 py-3 rounded-full hover:bg-[#EA493A] transition-colors cursor-pointer"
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
                            player.status === 'fraidy-cat'
                              ? 'bg-[#EA493A] text-white'
                              : player.status === 'locked'
                              ? 'bg-[#141416] text-white'
                              : 'bg-[#EAE7E1] text-[#141416]'
                          }`}
                        >
                          {player.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-sm sm:text-base flex items-center gap-2.5">
                            {player.name}
                            {player.status === 'fraidy-cat' && (
                              <span className="animate-stamp inline-block bg-[#EA493A] text-white text-[9px] font-bold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                CERTIFIED FRAIDY-CAT 🐔
                              </span>
                            )}
                            {player.status === 'locked' && (
                              <span className="inline-block bg-[#141416] text-white text-[9px] font-semibold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                LOCKED IN ✓
                              </span>
                            )}
                            {player.status === 'domino' && (
                              <span className="inline-block bg-[#FBBF24] text-[#111111] text-[9px] font-bold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                IF 2+ GO ⚡
                              </span>
                            )}
                            {player.status === 'pending' && (
                              <span className="inline-block bg-[#EAE7E1] text-black/65 text-[9px] font-semibold tracking-[0.12em] px-2.5 py-0.5 rounded-full uppercase">
                                AT RISK OF FRAIDY-CAT
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-black/45 mt-0.5">
                            {player.status === 'pending'
                              ? 'Accept before timer ends or get stamped Fraidy-Cat'
                              : player.role}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                        {player.status !== 'locked' && (
                          <button
                            onClick={() => handlePlayerDecision(player.id, 'locked')}
                            className="px-4 py-2 rounded-full bg-[#141416] text-white text-[10px] font-semibold tracking-wider uppercase hover:bg-black/80 transition-colors cursor-pointer"
                          >
                            Accept 🔥
                          </button>
                        )}
                        {player.status !== 'locked' && player.status !== 'domino' && (
                          <button
                            onClick={() => handlePlayerDecision(player.id, 'domino')}
                            className="px-3.5 py-2 rounded-full bg-[#FBBF24]/25 border border-[#FBBF24] text-[#111111] text-[10px] font-bold tracking-wider uppercase hover:bg-[#FBBF24] transition-colors cursor-pointer"
                          >
                            If 2+ Go ⚡
                          </button>
                        )}
                        {player.status !== 'fraidy-cat' && (
                          <button
                            onClick={() => handlePlayerDecision(player.id, 'fraidy-cat')}
                            className="px-4 py-2 rounded-full bg-white border border-black/15 text-[10px] font-semibold tracking-wider uppercase text-black/70 hover:border-[#EA493A] hover:text-[#EA493A] transition-colors cursor-pointer"
                          >
                            Sit This Out
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

                {/* Next 4 Holidays Poll (No more "Kab chalein?") */}
                <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-white border border-black/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#EA493A] block">
                        NEXT 4 HOLIDAYS POLL · PICK A LONG WEEKEND
                      </span>
                      <div className="text-xs font-medium text-[#141416] mt-0.5">
                        🔥 Leading Window:{' '}
                        <span className="font-semibold">{leadingHoliday.label}</span>{' '}
                        <span className="text-black/50">
                          ({leadingHoliday.count} {leadingHoliday.count === 1 ? 'vote' : 'votes'})
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-black/10 text-black/60">
                      ₹{mission.totalPrice}/head
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {UPCOMING_HOLIDAYS.map((h) => {
                      const voters = holidayVotes[h.id] || [];
                      const isSelected = selectedHolidayId === h.id;
                      return (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => setSelectedHolidayId(h.id)}
                          className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#141416] text-white border-[#141416]'
                              : 'bg-[#FAF9F6] text-[#141416] border-black/10 hover:border-black/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold">{h.label}</span>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                isSelected
                                  ? 'bg-[#EA493A] text-white'
                                  : 'bg-black/5 text-black/70'
                              }`}
                            >
                              {voters.length} In
                            </span>
                          </div>
                          <div
                            className={`text-[10px] mt-1 ${
                              isSelected ? 'text-white/75' : 'text-black/55'
                            }`}
                          >
                            {h.dates} · <span className="font-semibold">{h.leaves}</span>
                          </div>
                          {voters.length > 0 && (
                            <div
                              className={`text-[10px] mt-1.5 truncate ${
                                isSelected ? 'text-emerald-300' : 'text-emerald-700'
                              }`}
                            >
                              ✓ {voters.join(', ')}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <form onSubmit={handleVoteHoliday} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Your name to vote on selected weekend..."
                      value={holidayVoterName}
                      onChange={(e) => setHolidayVoterName(e.target.value)}
                      className="flex-1 bg-[#FAF9F6] border border-black/10 rounded-full px-4 py-2 text-xs text-[#141416] placeholder:text-black/40 outline-none focus:border-[#141416]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full bg-[#EA493A] text-white text-[10px] font-semibold tracking-wider uppercase hover:bg-[#141416] transition-colors cursor-pointer shrink-0"
                    >
                      Vote In ✓
                    </button>
                  </form>
                </div>

                {/* Clean Studio Share Actions */}
                <div className="mt-5 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleWhatsAppChallenge}
                      className="flex-1 py-3.5 px-6 rounded-full bg-[#141416] text-white font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-[#EA493A] transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Send Fraidy-Cat Dare on WhatsApp
                    </button>
                    <button
                      onClick={handleCopyCode}
                      className="py-3.5 px-6 rounded-full bg-[#EAE7E1] text-[#141416] font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-black/10 transition-colors cursor-pointer"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedCode ? `Copied ${challengeId}` : `Copy Code (${challengeId})`}
                    </button>
                  </div>

                  {/* 1-Tap Popular Social & Reel Share Strip */}
                  <div className="bg-white border border-black/10 rounded-2xl p-3 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/55 text-center">
                      1-Tap Share &amp; Make Reels Across Apps
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleShareChallengeSocial('instagram')}
                        className="py-2 px-2 rounded-xl bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        Instagram Reels
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShareChallengeSocial('youtube')}
                        className="py-2 px-2 rounded-xl bg-[#FF0000] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        YT Shorts
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShareChallengeSocial('snapchat')}
                        className="py-2 px-2 rounded-xl bg-[#FFFC00] text-[#111111] text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        Snapchat
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShareChallengeSocial('telegram')}
                        className="py-2 px-2 rounded-xl bg-[#229ED9] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        Telegram
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShareChallengeSocial('facebook')}
                        className="py-2 px-2 rounded-xl bg-[#1877F2] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        Facebook
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShareChallengeSocial('x')}
                        className="py-2 px-2 rounded-xl bg-[#141416] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-85 transition-opacity cursor-pointer"
                      >
                        X / Twitter
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShareChallengeSocial('whatsapp')}
                        className="py-2 px-2 rounded-xl bg-[#25D366] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShareChallengeSocial('copy')}
                        className="py-2 px-2 rounded-xl bg-[#EAE7E1] text-[#141416] text-[10px] font-bold uppercase tracking-wider hover:bg-black/15 transition-colors cursor-pointer"
                      >
                        Copy Link
                      </button>
                    </div>
                    {igShareStatus && (
                      <div className="text-[10px] font-semibold text-emerald-700 text-center">
                        {igShareStatus}
                      </div>
                    )}
                  </div>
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
                className="h-full bg-[#EA493A] transition-all duration-500"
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
                        ? 'bg-[#141416] text-white border-[#141416]'
                        : 'bg-white text-[#141416] border-black/8 hover:border-black/30'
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
                        done ? 'bg-white text-[#141416]' : 'border border-black/20'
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
                className="inline-flex items-center gap-2 bg-[#141416] text-white text-[11px] font-semibold tracking-[0.1em] uppercase px-6 py-3.5 rounded-full hover:bg-[#EA493A] transition-colors cursor-pointer"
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
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C93325]">
                  LEVEL 03 · 100% USER-CHOSEN SQUAD TAGS
                </span>
                <h3 className="text-3xl font-normal tracking-[-0.02em] mt-1">
                  Create &amp; Vote Your Squad Tags
                </h3>
                <p className="text-xs text-black/65 mt-1.5 leading-relaxed">
                  <strong>Bucketlistt only suggests ideas</strong> — your squad writes, styles, and
                  votes on every tag in your own language. Nothing is pre-assigned.
                </p>
              </div>

              {/* Ultra-Easy 3-Step Custom Tag Builder */}
              <form
                onSubmit={handleAddCustomTag}
                className="my-5 bg-[#F7F6F2] border border-black/10 rounded-2xl p-5 space-y-4 transition-all"
              >
                {/* Step 1: Pick a Suggested Idea or Write Your Own */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-bold tracking-wider uppercase text-[#141416]">
                      1. Pick a Suggested Idea or Write Your Own
                    </span>
                    <span className="text-[10px] text-black/50">Any language welcome</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {QUICK_TAG_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => {
                          setCustomTagText(tpl.label);
                          setCustomTagEmoji(tpl.emoji);
                          setCustomTagColorId(tpl.colorId);
                        }}
                        className="px-3 py-1.5 rounded-full bg-white border border-black/10 text-[10px] font-semibold text-[#141416] hover:border-[#EA493A] hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
                      >
                        {tpl.emoji} {tpl.label}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    maxLength={24}
                    value={customTagText}
                    onChange={(e) => setCustomTagText(e.target.value)}
                    placeholder="Type your tag here (e.g. CHAI SPONSOR, PALTI MAMU...)"
                    className="w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-xs sm:text-sm outline-none focus:border-[#141416] transition-colors"
                  />
                </div>

                {/* Step 2: Choose Emoji, Color & Font Size */}
                <div className="pt-3 border-t border-black/8 space-y-3">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-[#141416]">
                    2. Choose Emoji, Color &amp; Font Size
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1 flex-wrap">
                      {CUSTOM_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setCustomTagEmoji(em)}
                          className={`w-8 h-8 rounded-full text-sm flex items-center justify-center cursor-pointer transition-all hover:scale-110 active:scale-95 ${
                            customTagEmoji === em
                              ? 'bg-[#141416] scale-110 shadow-sm'
                              : 'bg-white border border-black/10'
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker((v) => !v)}
                        className={`px-3 h-8 rounded-full text-[10px] font-semibold uppercase tracking-wider cursor-pointer transition-all border ${
                          showEmojiPicker
                            ? 'bg-[#141416] text-white border-[#141416]'
                            : 'bg-white text-[#141416] border-black/15 hover:border-[#EA493A]'
                        }`}
                      >
                        {showEmojiPicker ? 'Hide Emojis' : 'All Emojis 😀'}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 bg-white border border-black/10 rounded-full px-2.5 py-1">
                      {CUSTOM_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={c.label}
                          onClick={() => setCustomTagColorId(c.id)}
                          className={`w-5 h-5 rounded-full cursor-pointer transition-transform hover:scale-125 ${
                            customTagColorId === c.id
                              ? 'ring-2 ring-offset-2 ring-[#141416] scale-110'
                              : ''
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>

                    <div className="inline-flex bg-white border border-black/10 rounded-full p-0.5">
                      {CUSTOM_SIZES.map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => setCustomTagSizeId(sz.id)}
                          className={`px-3 py-1 rounded-full text-[10px] font-semibold cursor-pointer transition-all ${
                            customTagSizeId === sz.id
                              ? 'bg-[#141416] text-white'
                              : 'text-black/60 hover:text-[#141416]'
                          }`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {showEmojiPicker && (
                    <div className="bg-white border border-black/12 rounded-2xl p-3 space-y-2.5 shadow-sm">
                      {/* WhatsApp-style Search Bar */}
                      <input
                        type="text"
                        value={emojiSearch}
                        onChange={(e) => setEmojiSearch(e.target.value)}
                        placeholder="Search emoji (e.g. fire, money, chai, lol, chicken)..."
                        className="w-full bg-[#F7F6F2] border border-black/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#141416]"
                      />

                      {/* WhatsApp-style Category Tabs (hidden while searching) */}
                      {!emojiSearch.trim() && (
                        <div className="flex items-center justify-between gap-1 border-b border-black/8 pb-2 overflow-x-auto no-scrollbar">
                          {WHATSAPP_EMOJI_CATEGORIES.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              title={cat.label}
                              onClick={() => setActiveEmojiCatId(cat.id)}
                              className={`px-2.5 py-1.5 rounded-lg text-base cursor-pointer transition-all shrink-0 ${
                                activeEmojiCatId === cat.id
                                  ? 'bg-[#141416] scale-105'
                                  : 'hover:bg-[#F7F6F2]'
                              }`}
                            >
                              {cat.icon}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Emoji Grid */}
                      <div className="max-h-52 overflow-y-auto pr-1">
                        {(() => {
                          const q = emojiSearch.trim().toLowerCase();
                          const list = q
                            ? WHATSAPP_EMOJI_CATEGORIES.flatMap((c) => c.emojis).filter((item) =>
                                item.k.toLowerCase().includes(q)
                              )
                            : (
                                WHATSAPP_EMOJI_CATEGORIES.find((c) => c.id === activeEmojiCatId) ||
                                WHATSAPP_EMOJI_CATEGORIES[0]
                              ).emojis;

                          if (list.length === 0) {
                            return (
                              <div className="text-center text-xs text-black/45 py-6">
                                No emoji found for &ldquo;{emojiSearch}&rdquo;
                              </div>
                            );
                          }

                          return (
                            <>
                              {!q && (
                                <div className="text-[10px] font-bold uppercase tracking-wider text-black/45 mb-2">
                                  {(
                                    WHATSAPP_EMOJI_CATEGORIES.find((c) => c.id === activeEmojiCatId) ||
                                    WHATSAPP_EMOJI_CATEGORIES[0]
                                  ).label}
                                </div>
                              )}
                              <div className="grid grid-cols-8 sm:grid-cols-10 gap-1">
                                {list.map((item) => (
                                  <button
                                    key={`${item.e}-${item.k}`}
                                    type="button"
                                    onClick={() => {
                                      setCustomTagEmoji(item.e);
                                      setShowEmojiPicker(false);
                                      setEmojiSearch('');
                                    }}
                                    className={`h-9 sm:h-8 rounded-lg text-lg flex items-center justify-center cursor-pointer transition-all hover:scale-115 hover:bg-[#F7F6F2] ${
                                      customTagEmoji === item.e
                                        ? 'bg-[#141416] ring-2 ring-[#EA493A]'
                                        : ''
                                    }`}
                                  >
                                    {item.e}
                                  </button>
                                ))}
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Preview + Add to Vote List */}
                <div className="pt-3 border-t border-black/8 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-black/50">
                      Preview:
                    </span>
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
                      {customTagEmoji} {customTagText.trim().toUpperCase() || 'YOUR TAG'}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#141416] text-white text-[11px] font-semibold tracking-wider uppercase hover:bg-[#EA493A] hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-sm"
                  >
                    + Add to Vote List
                  </button>
                </div>
              </form>

              <div className="mb-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-[#141416]">
                    3. Tap a Tag Below to Vote for Each Friend
                  </div>
                  <span className="text-[10px] text-black/55">
                    1 vote per person per tag · Highest-voted player gets it on their profile
                  </span>
                </div>

                {/* Locked Individual Voter Identity (No impersonating teammates) */}
                {effectiveVoterId ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F7F6F2] border border-black/10 rounded-xl px-3.5 py-2.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-black/60 font-medium">Voting from your profile:</span>
                      <span className="font-bold text-[#141416]">
                        {players.find((p) => p.id === effectiveVoterId)?.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-medium text-black/50">
                      Locked to this device · Teammates vote via Group Code or Vote Link
                    </span>
                  </div>
                ) : (
                  <div className="bg-[#FFFBEB] border border-amber-200 rounded-xl p-3.5 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                      Claim your profile once to vote (locks to this device)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {players.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleClaimProfile(p.id)}
                          className="px-3 py-1.5 rounded-full bg-white border border-amber-300 text-[11px] font-semibold text-[#141416] hover:bg-[#141416] hover:text-white transition-all cursor-pointer"
                        >
                          I am {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="divide-y divide-black/10 border-t border-b border-black/10">
                {players.map((player) => {
                  const isSelf = player.id === effectiveVoterId;
                  const wonList = player.redeemed
                    ? [squadBadges.find((b) => b.id === 'sher')].filter(Boolean)
                    : wonBadgesByPlayer[player.id] || [];
                  const primaryBadge = wonList[0] || null;
                  const isRoast = Boolean(primaryBadge && primaryBadge.id !== 'sher');
                  const hasTiedTag =
                    !player.redeemed &&
                    squadBadges.some(
                      (b) =>
                        tagResults[b.id]?.isTie &&
                        (tagResults[b.id]?.countsByPlayer[player.id] || 0) ===
                          tagResults[b.id]?.maxVotes
                    );

                  return (
                    <div key={player.id} className="py-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                        <div className="text-base font-medium flex flex-wrap items-center gap-2">
                          <span>{player.name}</span>
                          {isSelf && (
                            <span className="bg-black/8 text-black/65 text-[9px] font-semibold tracking-wider px-2.5 py-0.5 rounded-full uppercase">
                              You · Can&apos;t Vote Self
                            </span>
                          )}
                          {player.redeemed && (
                            <span className="bg-[#141416] text-white text-[9px] font-semibold tracking-wider px-2.5 py-0.5 rounded-full uppercase">
                              REDEEMED ✓
                            </span>
                          )}
                          {player.id !== effectiveVoterId && (
                            <button
                              type="button"
                              onClick={() => handleCopyFriendVoteLink(player)}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-black/12 bg-[#F7F6F2] text-[10px] font-semibold text-black/65 hover:border-[#EA493A] hover:text-[#EA493A] transition-colors cursor-pointer"
                              title={`Copy personal vote link for ${player.name}`}
                            >
                              {copiedInviteId === player.id ? (
                                <>
                                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                                  Link Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="w-2.5 h-2.5" />
                                  Vote Link
                                </>
                              )}
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {wonList.length > 0 ? (
                            wonList.map((badgeItem) => (
                              <span
                                key={badgeItem.id}
                                className={`font-bold tracking-[0.1em] rounded-full uppercase ${
                                  badgeItem.sizeClass || 'text-[10px] px-3 py-1'
                                }`}
                                style={{
                                  backgroundColor: badgeItem.bg || '#EAE7E1',
                                  color: badgeItem.color || '#141416',
                                }}
                              >
                                {badgeItem.emoji} {badgeItem.label} (
                                {tagResults[badgeItem.id]?.countsByPlayer[player.id] || 0})
                              </span>
                            ))
                          ) : hasTiedTag ? (
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              Tied — needs 1 more vote
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#F7F6F2] text-black/45">
                              No tag won yet
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {squadBadges.map((b) => {
                          const voteCount = tagResults[b.id]?.countsByPlayer[player.id] || 0;
                          const voterPickedThis =
                            tagBallots[b.id]?.[effectiveVoterId] === player.id;
                          const isTopWinner = tagResults[b.id]?.winnerId === player.id;

                          return (
                            <button
                              key={b.id}
                              type="button"
                              disabled={isSelf}
                              onClick={() => handleVoteBadge(player.id, b.id)}
                              title={isSelf ? "You can't vote for yourself" : undefined}
                              className={`px-3 py-2 rounded-full text-[11px] font-semibold tracking-wide transition-all border inline-flex items-center gap-1.5 ${
                                isSelf
                                  ? 'bg-[#F7F6F2] text-black/35 border-black/8 cursor-not-allowed'
                                  : voterPickedThis
                                    ? 'bg-[#141416] text-white border-[#141416] cursor-pointer'
                                    : isTopWinner
                                      ? 'bg-[#FFF5F4] text-[#C93325] border-[#EA493A]/40 hover:border-[#EA493A] cursor-pointer'
                                      : 'bg-white text-black/65 border-black/12 hover:border-black/40 cursor-pointer'
                              }`}
                            >
                              <span>
                                {b.emoji} {b.label}
                              </span>
                              {voteCount > 0 && (
                                <span
                                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                                    voterPickedThis
                                      ? 'bg-white/20 text-white'
                                      : 'bg-black/8 text-[#141416]'
                                  }`}
                                >
                                  {voteCount}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {isRoast && (
                        <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-black/45">{primaryBadge.redeemRule}</span>
                          <button
                            onClick={() => handleSimulateRedeem(player.id)}
                            className="inline-flex items-center gap-1 font-semibold text-[#141416] hover:text-[#EA493A] transition-colors cursor-pointer shrink-0"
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

            {/* Right Column: Studio Stone Card for IG Story Debrief */}
            <div className="lg:col-span-5 bg-[#EAE7E1] rounded-2xl p-6 sm:p-8 flex flex-col justify-between border border-black/8">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-black/55">
                  9:16 INSTAGRAM STORY CARD
                </span>
                <h3 className="text-3xl font-normal tracking-[-0.02em] mt-2 text-[#141416]">
                  Expose Your Squad on IG Stories.
                </h3>
                <p className="text-xs text-black/65 mt-2 leading-relaxed">
                  Download a 9:16 Story Poster in 1 click. Whoever gets{' '}
                  <strong className="text-[#EA493A]">FRAIDY-CAT</strong> will book the next trip
                  just to clear their name.
                </p>

                {/* Crisp White Studio Preview Card */}
                <div className="mt-6 bg-white rounded-xl p-5 shadow-[0_12px_32px_rgba(0,0,0,0.06)] space-y-3">
                  <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-black/45 border-b border-black/10 pb-2.5">
                    <span>{mission.shortLabel}</span>
                    <span>{squadName}</span>
                  </div>
                  {players.slice(0, 4).map((p) => {
                    const bId = roastVotes[p.id];
                    const b = squadBadges.find((x) => x.id === bId) || null;
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between text-xs py-1"
                      >
                        <span className="font-medium text-[#141416]">{p.name}</span>
                        <span
                          className="font-semibold text-[10px] tracking-wider uppercase"
                          style={{ color: b ? b.color || '#141416' : '#8E8E93' }}
                        >
                          {b ? `${b.emoji} ${b.label}` : 'Awaiting Squad Vote'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleShareRoastSocial('native')}
                  className="w-full py-3.5 rounded-full bg-[#141416] text-white font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-black/85 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Post Team Badge Card (Image + Caption)
                </button>

                {/* 1-Click Direct Social & Group Advertising Share */}
                <div className="bg-white/80 border border-black/10 rounded-2xl p-3 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/55 text-center">
                    1-Click Share to Groups &amp; Socials
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleShareRoastSocial('whatsapp')}
                      className="py-2 px-2 rounded-xl bg-[#25D366] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer text-center"
                    >
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareRoastSocial('instagram')}
                      className="py-2 px-2 rounded-xl bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer text-center"
                    >
                      Instagram
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareRoastSocial('youtube')}
                      className="py-2 px-2 rounded-xl bg-[#FF0000] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer text-center"
                    >
                      YT Shorts
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareRoastSocial('snapchat')}
                      className="py-2 px-2 rounded-xl bg-[#FFFC00] text-[#111111] text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer text-center"
                    >
                      Snapchat
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareRoastSocial('facebook')}
                      className="py-2 px-2 rounded-xl bg-[#1877F2] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer text-center"
                    >
                      Facebook
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareRoastSocial('x')}
                      className="py-2 px-2 rounded-xl bg-[#141416] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-85 transition-opacity cursor-pointer text-center"
                    >
                      X / Twitter
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareRoastSocial('telegram')}
                      className="py-2 px-2 rounded-xl bg-[#229ED9] text-white text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer text-center"
                    >
                      Telegram
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadPoster}
                      className="py-2 px-2 rounded-xl bg-[#EAE7E1] text-[#141416] text-[10px] font-bold uppercase tracking-wider hover:bg-black/15 transition-colors cursor-pointer text-center"
                    >
                      Save PNG
                    </button>
                  </div>
                  {igShareStatus && (
                    <div className="text-[10px] font-semibold text-emerald-700 text-center">
                      {igShareStatus}
                    </div>
                  )}
                </div>

                <button
                  onClick={handleBookBucketlistt}
                  className="w-full py-3.5 rounded-full bg-[#EA493A] text-white font-semibold text-[11px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 hover:bg-[#141416] transition-colors cursor-pointer shadow-sm"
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
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white text-[#141416] flex items-center justify-center shadow-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-3 bg-[#141416] text-white text-[10px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full">
                POV PREVIEW
              </div>
            </div>
            <div className="p-6">
              <h4 className="text-xl font-normal tracking-tight">{mission.title}</h4>
              <p className="text-sm text-black/70 mt-2">{mission.povHook}</p>
              <div className="mt-4 bg-[#FAF9F6] rounded-xl p-3.5 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#141416] shrink-0 mt-0.5" />
                <div className="text-xs text-black/80">
                  <strong>100% Certified Safety:</strong> {mission.safetyNote}
                </div>
              </div>
              <div className="mt-2.5 bg-[#ECFDF5] border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-950">
                  <strong>8-Week Emergency Flexi-Pass:</strong> Can&apos;t make it due to an emergency? Your pre-booking never gets deducted — go anytime within 8 weeks.
                </div>
              </div>
              <button
                onClick={() => setShowPovModal(false)}
                className="mt-5 w-full py-3 rounded-full bg-[#141416] text-white text-[11px] font-semibold uppercase tracking-widest cursor-pointer"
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
