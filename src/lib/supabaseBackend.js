import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  '';

export const isSupabaseReady = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseReady
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const METRIC_COLUMN_MAP = {
  siteVisits: 'site_visits',
  challengesCreated: 'challenges_created',
  squadsLocked: 'squads_locked',
  bucketlisttClicks: 'bucketlistt_clicks',
  cardsShared: 'cards_shared',
};

export async function fetchCampaignMetrics() {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('campaign_metrics')
      .select('*')
      .eq('id', 'global')
      .maybeSingle();

    if (error || !data) return null;
    return {
      siteVisits: data.site_visits ?? 0,
      challengesCreated: data.challenges_created ?? 0,
      squadsLocked: data.squads_locked ?? 0,
      bucketlisttClicks: data.bucketlistt_clicks ?? 0,
      cardsShared: data.cards_shared ?? 0,
    };
  } catch {
    return null;
  }
}

export async function syncCampaignMetric(key, updatedMetrics) {
  if (!supabase || !METRIC_COLUMN_MAP[key]) return;
  try {
    const basePayload = {
      id: 'global',
      challenges_created: updatedMetrics.challengesCreated,
      squads_locked: updatedMetrics.squadsLocked,
      bucketlistt_clicks: updatedMetrics.bucketlisttClicks,
      cards_shared: updatedMetrics.cardsShared,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase
      .from('campaign_metrics')
      .upsert(
        { ...basePayload, site_visits: updatedMetrics.siteVisits ?? 0 },
        { onConflict: 'id' }
      );
    // Fallback if site_visits column doesn't exist yet in Supabase schema
    if (error && key !== 'siteVisits') {
      await supabase.from('campaign_metrics').upsert(basePayload, { onConflict: 'id' });
    }
  } catch {
    // Fallback to localStorage already handled in App.jsx
  }
}

export async function saveSquadChallengeRemote(challenge) {
  if (!supabase || !challenge?.id) return;
  try {
    await supabase.from('squad_challenges').upsert(
      {
        id: challenge.id,
        squad_name: challenge.squadName,
        mission_id: challenge.missionId,
        players: challenge.players,
        scream_bet: challenge.screamBet || 'Aman',
        completed_dares: challenge.completedDares || [],
        roast_votes: challenge.roastVotes || {},
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  } catch {
    // Non-blocking fallback
  }
}

export async function fetchSquadChallengeRemote(challengeId) {
  if (!supabase || !challengeId) return null;
  try {
    const { data, error } = await supabase
      .from('squad_challenges')
      .select('*')
      .eq('id', challengeId)
      .maybeSingle();

    if (error || !data) return null;
    return {
      id: data.id,
      squadName: data.squad_name,
      missionId: data.mission_id,
      players: data.players,
      screamBet: data.scream_bet,
      completedDares: data.completed_dares || [],
      roastVotes: data.roast_votes || {},
    };
  } catch {
    return null;
  }
}

export async function fetchStrangerMembersRemote(missionId, timeSlot) {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('stranger_trip_members')
      .select('*')
      .eq('mission_id', missionId)
      .eq('time_slot', timeSlot)
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data.map((row) => ({
      id: row.id,
      name: row.name,
      vibe: row.vibe,
      secretBadge: row.secret_badge,
      clearedTag: row.cleared_tag,
    }));
  } catch {
    return [];
  }
}

export async function joinStrangerTripRemote(missionId, timeSlot, member) {
  if (!supabase) return;
  try {
    await supabase.from('stranger_trip_members').upsert(
      {
        id: member.id,
        mission_id: missionId,
        time_slot: timeSlot,
        name: member.name,
        vibe: member.vibe,
        secret_badge: member.secretBadge || 'sher',
        cleared_tag: false,
      },
      { onConflict: 'id' }
    );
  } catch {
    // Non-blocking
  }
}

export async function clearFattuTagsRemote(missionId, timeSlot) {
  if (!supabase) return;
  try {
    await supabase
      .from('stranger_trip_members')
      .update({ secret_badge: 'sher', cleared_tag: true })
      .eq('mission_id', missionId)
      .eq('time_slot', timeSlot)
      .in('secret_badge', ['fraidy-cat', 'fattu']);
  } catch {
    // Non-blocking
  }
}

export async function recordStrangerGuessRemote({
  missionId,
  timeSlot,
  guesserName,
  guessedMemberId,
  result,
  rewardWon,
}) {
  if (!supabase) return;
  try {
    await supabase.from('stranger_guesses').insert({
      mission_id: missionId,
      time_slot: timeSlot,
      guesser_name: guesserName || 'Solo Explorer',
      guessed_member_id: guessedMemberId,
      result,
      reward_won: rewardWon || null,
    });
  } catch {
    // Non-blocking
  }
}

export async function recordStrangerPostVoteRemote({
  missionId,
  timeSlot,
  targetMemberId,
  badgeId,
}) {
  if (!supabase) return;
  try {
    await supabase.from('stranger_post_votes').insert({
      mission_id: missionId,
      time_slot: timeSlot,
      target_member_id: targetMemberId,
      badge_id: badgeId,
    });
  } catch {
    // Non-blocking
  }
}

export async function fetchStrangerPostVotesRemote(missionId, timeSlot) {
  if (!supabase) return {};
  try {
    const { data, error } = await supabase
      .from('stranger_post_votes')
      .select('target_member_id, badge_id')
      .eq('mission_id', missionId)
      .eq('time_slot', timeSlot)
      .order('created_at', { ascending: true });

    if (error || !data) return {};
    const votes = {};
    for (const row of data) {
      votes[row.target_member_id] = row.badge_id;
    }
    return votes;
  } catch {
    return {};
  }
}

// ============================================================================
// ADVENTURE REWARDS SUBMISSIONS (Manual Verification + Future API-Ready)
// ============================================================================
const REWARDS_STORAGE_KEY = 'bucketlistt_reward_submissions_v1';

const SEED_REWARD_SUBMISSIONS = [
  {
    id: 'rew-demo-1',
    fullName: 'Aarav Sharma',
    email: 'aarav.travels@example.com',
    platform: 'Instagram',
    videoUrl: 'https://www.instagram.com/reel/example-rishikesh-bungee/',
    videoTitle: '83m Rishikesh Bungee Jump — First Time POV',
    viewsCount: 1420000,
    proofName: 'ig-insights-1.4m.png',
    proofDataUrl: '',
    status: 'Under Review',
    reviewerNote: 'Checking originality and public reel visibility.',
    createdAt: '2026-12-10T10:30:00.000Z',
  },
  {
    id: 'rew-demo-2',
    fullName: 'Meera Kapoor',
    email: 'meera.explores@example.com',
    platform: 'YouTube',
    videoUrl: 'https://www.youtube.com/shorts/example-bir-paragliding',
    videoTitle: 'Flying Above Clouds in Bir Billing',
    viewsCount: 2150000,
    proofName: 'yt-studio-2.1m.jpg',
    proofDataUrl: '',
    status: 'Approved',
    reviewerNote: 'Verified genuine views. Eligible for Himalayan Expedition Pass.',
    createdAt: '2026-12-08T15:15:00.000Z',
  },
];

function readLocalRewards() {
  try {
    const raw = localStorage.getItem(REWARDS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(REWARDS_STORAGE_KEY, JSON.stringify(SEED_REWARD_SUBMISSIONS));
    return SEED_REWARD_SUBMISSIONS;
  } catch {
    return SEED_REWARD_SUBMISSIONS;
  }
}

function writeLocalRewards(items) {
  try {
    localStorage.setItem(REWARDS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchRewardSubmissions() {
  if (!supabase) {
    return { items: readLocalRewards(), source: 'local' };
  }
  try {
    const { data, error } = await supabase
      .from('adventure_reward_submissions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    const mapped = (data || []).map((row) => ({
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      platform: row.platform,
      videoUrl: row.video_url,
      videoTitle: row.video_title,
      viewsCount: Number(row.views_count),
      proofName: row.proof_name || '',
      proofDataUrl: row.proof_data_url || '',
      status: row.status,
      reviewerNote: row.reviewer_note || '',
      createdAt: row.created_at,
    }));
    return { items: mapped, source: 'supabase' };
  } catch {
    return { items: readLocalRewards(), source: 'local' };
  }
}

export async function createRewardSubmission(payload) {
  const newRecord = {
    id: `rew-${Date.now().toString(36)}`,
    fullName: payload.fullName,
    email: payload.email,
    platform: payload.platform,
    videoUrl: payload.videoUrl,
    videoTitle: payload.videoTitle,
    viewsCount: Number(payload.viewsCount),
    proofName: payload.proofName || '',
    proofDataUrl: payload.proofDataUrl || '',
    status: 'Pending',
    reviewerNote: '',
    createdAt: new Date().toISOString(),
  };

  const currentLocal = readLocalRewards();
  writeLocalRewards([newRecord, ...currentLocal]);

  if (!supabase) {
    return { record: newRecord, source: 'local' };
  }

  try {
    const { error } = await supabase.from('adventure_reward_submissions').insert({
      id: newRecord.id,
      full_name: newRecord.fullName,
      email: newRecord.email,
      platform: newRecord.platform,
      video_url: newRecord.videoUrl,
      video_title: newRecord.videoTitle,
      views_count: newRecord.viewsCount,
      proof_name: newRecord.proofName,
      proof_data_url: newRecord.proofDataUrl,
      status: newRecord.status,
      reviewer_note: newRecord.reviewerNote,
      created_at: newRecord.createdAt,
      updated_at: newRecord.createdAt,
    });
    if (error) throw error;
    return { record: newRecord, source: 'supabase' };
  } catch {
    return { record: newRecord, source: 'local' };
  }
}

export async function updateRewardSubmissionStatus(id, status, reviewerNote = '') {
  const currentLocal = readLocalRewards();
  const updatedLocal = currentLocal.map((item) =>
    item.id === id ? { ...item, status, reviewerNote } : item
  );
  writeLocalRewards(updatedLocal);

  if (!supabase) {
    return { source: 'local' };
  }

  try {
    const { error } = await supabase
      .from('adventure_reward_submissions')
      .update({
        status,
        reviewer_note: reviewerNote,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);
    if (error) throw error;
    return { source: 'supabase' };
  } catch {
    return { source: 'local' };
  }
}
