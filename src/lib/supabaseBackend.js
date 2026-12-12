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
      challengesCreated: data.challenges_created,
      squadsLocked: data.squads_locked,
      bucketlisttClicks: data.bucketlistt_clicks,
      cardsShared: data.cards_shared,
    };
  } catch {
    return null;
  }
}

export async function syncCampaignMetric(key, updatedMetrics) {
  if (!supabase || !METRIC_COLUMN_MAP[key]) return;
  try {
    await supabase
      .from('campaign_metrics')
      .upsert(
        {
          id: 'global',
          challenges_created: updatedMetrics.challengesCreated,
          squads_locked: updatedMetrics.squadsLocked,
          bucketlistt_clicks: updatedMetrics.bucketlisttClicks,
          cards_shared: updatedMetrics.cardsShared,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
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
