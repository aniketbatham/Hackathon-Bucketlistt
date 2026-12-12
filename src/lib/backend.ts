import {
  AdventureSquad,
  INITIAL_SQUADS,
  SquadMember,
  TravelerProfile,
  VibeTag,
} from "@/data/adventures";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  bumpMetric,
  CampaignMetrics,
  loadJoinedSquadIds,
  loadMetrics,
  loadSquads,
  saveJoinedSquadIds,
  saveSquads,
} from "@/lib/storage";

const PROFILE_KEY = "dropin_bucketlistt_profile_v1";
const CLIENT_TOKEN_KEY = "dropin_bucketlistt_client_token_v1";

export function getOrCreateClientToken(): string {
  if (typeof window === "undefined") return "server";
  let token = localStorage.getItem(CLIENT_TOKEN_KEY);
  if (!token) {
    token = `tok_${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)}`;
    localStorage.setItem(CLIENT_TOKEN_KEY, token);
  }
  return token;
}

export async function fetchMyProfile(): Promise<TravelerProfile | null> {
  if (typeof window === "undefined") return null;
  const supabase = getSupabaseClient();
  const token = getOrCreateClientToken();

  if (supabase) {
    try {
      const { data: profileRow } = await supabase
        .from("profiles")
        .select("*")
        .eq("client_token", token)
        .maybeSingle();

      if (profileRow) {
        const { data: badgeRows } = await supabase
          .from("profile_badges")
          .select("badge_slug")
          .eq("profile_id", profileRow.id);

        const profile: TravelerProfile = {
          id: profileRow.id,
          clientToken: profileRow.client_token,
          displayName: profileRow.display_name,
          age: profileRow.age,
          homeCity: profileRow.home_city,
          avatar: profileRow.avatar,
          bio: profileRow.bio,
          instagramHandle: profileRow.instagram_handle || undefined,
          vibes: (profileRow.vibes || ["Solo-Friendly"]) as VibeTag[],
          tripsCompleted: profileRow.trips_completed || 0,
          isVerified: Boolean(profileRow.is_verified),
          badges: (badgeRows || []).map((b: { badge_slug: string }) => b.badge_slug),
        };
        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        return profile;
      }
    } catch {
      // Fallback to localStorage
    }
  }

  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as TravelerProfile) : null;
  } catch {
    return null;
  }
}

export async function upsertMyProfile(
  input: Omit<TravelerProfile, "id" | "clientToken" | "tripsCompleted" | "isVerified" | "badges"> & {
    existingId?: string;
    badges?: string[];
  }
): Promise<TravelerProfile> {
  const token = getOrCreateClientToken();
  const existing = await fetchMyProfile();
  const initialBadges = Array.from(
    new Set([...(existing?.badges || []), ...(input.badges || []), "first-timer"])
  );

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const payload = {
        client_token: token,
        display_name: input.displayName,
        age: input.age,
        home_city: input.homeCity,
        avatar: input.avatar,
        bio: input.bio,
        instagram_handle: input.instagramHandle || null,
        vibes: input.vibes,
        is_verified: true,
        updated_at: new Date().toISOString(),
      };

      const { data: saved, error } = await supabase
        .from("profiles")
        .upsert(payload, { onConflict: "client_token" })
        .select("*")
        .single();

      if (!error && saved) {
        for (const slug of initialBadges) {
          await supabase
            .from("profile_badges")
            .upsert(
              { profile_id: saved.id, badge_slug: slug },
              { onConflict: "profile_id,badge_slug" }
            );
        }

        const profile: TravelerProfile = {
          id: saved.id,
          clientToken: saved.client_token,
          displayName: saved.display_name,
          age: saved.age,
          homeCity: saved.home_city,
          avatar: saved.avatar,
          bio: saved.bio,
          instagramHandle: saved.instagram_handle || undefined,
          vibes: (saved.vibes || ["Solo-Friendly"]) as VibeTag[],
          tripsCompleted: saved.trips_completed || 0,
          isVerified: true,
          badges: initialBadges,
        };
        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        return profile;
      }
    } catch {
      // Fallback to localStorage
    }
  }

  const localProfile: TravelerProfile = {
    id: existing?.id || `prof-${Date.now().toString(36)}`,
    clientToken: token,
    displayName: input.displayName,
    age: input.age,
    homeCity: input.homeCity,
    avatar: input.avatar,
    bio: input.bio,
    instagramHandle: input.instagramHandle,
    vibes: input.vibes,
    tripsCompleted: existing?.tripsCompleted || 0,
    isVerified: true,
    badges: initialBadges,
  };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(localProfile));
  return localProfile;
}

export async function awardBadge(badgeSlug: string): Promise<TravelerProfile | null> {
  const profile = await fetchMyProfile();
  if (!profile) return null;
  if (profile.badges.includes(badgeSlug)) return profile;

  const updatedBadges = [...profile.badges, badgeSlug];
  const updated = { ...profile, badges: updatedBadges };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase
        .from("profile_badges")
        .upsert(
          { profile_id: profile.id, badge_slug: badgeSlug },
          { onConflict: "profile_id,badge_slug" }
        );
    } catch {
      // ignore
    }
  }
  return updated;
}

export async function fetchAllSquads(): Promise<AdventureSquad[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data: squadRows, error } = await supabase
        .from("squads")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && squadRows && squadRows.length > 0) {
        const [{ data: memberRows }, { data: msgRows }] = await Promise.all([
          supabase.from("squad_members").select("*").order("joined_at", { ascending: true }),
          supabase.from("squad_messages").select("*").order("created_at", { ascending: true }),
        ]);

        const mapped: AdventureSquad[] = squadRows.map((row) => ({
          id: row.id,
          title: row.title,
          adventureType: row.adventure_type,
          city: row.city,
          spotName: row.spot_name,
          dateLabel: row.date_label,
          dateBucket: row.date_bucket,
          timeSlot: row.time_slot,
          totalPrice: row.total_price,
          depositPrice: row.deposit_price,
          maxMembers: row.max_members,
          vibes: (row.vibes || []) as VibeTag[],
          coldFeetReassurance: row.cold_feet_reassurance,
          bucketlisttPath: row.bucketlistt_path,
          accentColor: row.accent_color,
          members: (memberRows || [])
            .filter((m) => m.squad_id === row.id)
            .map((m) => ({
              id: m.id,
              name: m.display_name,
              age: m.age,
              fromCity: m.from_city,
              avatar: m.avatar,
              vibeNote: m.vibe_note,
              isHost: m.is_host,
              verified: m.is_verified,
            })),
          chat: (msgRows || [])
            .filter((c) => c.squad_id === row.id)
            .map((c) => ({
              id: c.id,
              sender: c.sender_name,
              avatar: c.sender_avatar,
              text: c.message,
              time: new Date(c.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            })),
        }));

        saveSquads(mapped);
        return mapped;
      }
    } catch {
      // fallback below
    }
  }

  return loadSquads().length > 0 ? loadSquads() : INITIAL_SQUADS;
}

export async function joinSquadBackend(
  squadId: string,
  member: SquadMember,
  adventureType: string,
  currentSquads: AdventureSquad[]
): Promise<AdventureSquad[]> {
  const updated = currentSquads.map((sq) =>
    sq.id === squadId ? { ...sq, members: [...sq.members, member] } : sq
  );
  saveSquads(updated);

  const joined = loadJoinedSquadIds();
  if (!joined.includes(squadId)) {
    saveJoinedSquadIds([...joined, squadId]);
  }

  // Ensure profile exists & award badges
  const profile = await upsertMyProfile({
    displayName: member.name,
    age: member.age,
    homeCity: member.fromCity,
    avatar: member.avatar,
    bio: member.vibeNote,
    vibes: ["Solo-Friendly"],
    badges: [
      "solo-pioneer",
      ...(adventureType === "Bungee" || adventureType === "Paragliding"
        ? ["adrenaline-junkie"]
        : []),
    ],
  });

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("squad_members").insert({
        squad_id: squadId,
        profile_id: profile.id,
        display_name: member.name,
        age: member.age,
        from_city: member.fromCity,
        avatar: member.avatar,
        vibe_note: member.vibeNote,
        is_host: false,
        is_verified: true,
      });
    } catch {
      // ignore
    }
  }

  await trackEvent("squad_joined", squadId, profile.id);
  return updated;
}

export async function createSquadBackend(
  newSquad: AdventureSquad,
  currentSquads: AdventureSquad[]
): Promise<AdventureSquad[]> {
  const updated = [newSquad, ...currentSquads];
  saveSquads(updated);

  const joined = loadJoinedSquadIds();
  saveJoinedSquadIds([...joined, newSquad.id]);

  const host = newSquad.members[0];
  const profile = await upsertMyProfile({
    displayName: host.name,
    age: host.age,
    homeCity: host.fromCity,
    avatar: host.avatar,
    bio: host.vibeNote,
    vibes: newSquad.vibes,
    badges: ["no-flake", "solo-pioneer"],
  });

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("squads").insert({
        id: newSquad.id,
        title: newSquad.title,
        adventure_type: newSquad.adventureType,
        city: newSquad.city,
        spot_name: newSquad.spotName,
        date_label: newSquad.dateLabel,
        date_bucket: newSquad.dateBucket,
        time_slot: newSquad.timeSlot,
        total_price: newSquad.totalPrice,
        deposit_price: newSquad.depositPrice,
        max_members: newSquad.maxMembers,
        vibes: newSquad.vibes,
        cold_feet_reassurance: newSquad.coldFeetReassurance,
        bucketlistt_path: newSquad.bucketlisttPath,
        accent_color: newSquad.accentColor,
        host_profile_id: profile.id,
      });

      await supabase.from("squad_members").insert({
        squad_id: newSquad.id,
        profile_id: profile.id,
        display_name: host.name,
        age: host.age,
        from_city: host.fromCity,
        avatar: host.avatar,
        vibe_note: host.vibeNote,
        is_host: true,
        is_verified: true,
      });

      if (newSquad.chat[0]) {
        await supabase.from("squad_messages").insert({
          squad_id: newSquad.id,
          profile_id: profile.id,
          sender_name: host.name,
          sender_avatar: host.avatar,
          message: newSquad.chat[0].text,
        });
      }
    } catch {
      // ignore
    }
  }

  await trackEvent("squad_created", newSquad.id, profile.id);
  return updated;
}

export async function sendSquadMessageBackend(
  squadId: string,
  sender: string,
  avatar: string,
  text: string,
  currentSquads: AdventureSquad[]
): Promise<AdventureSquad[]> {
  const updated = currentSquads.map((sq) =>
    sq.id === squadId
      ? {
          ...sq,
          chat: [
            ...sq.chat,
            {
              id: `msg-${Date.now()}`,
              sender,
              avatar,
              text,
              time: "Just now",
            },
          ],
        }
      : sq
  );
  saveSquads(updated);

  const profile = await awardBadge("icebreaker");
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("squad_messages").insert({
        squad_id: squadId,
        profile_id: profile?.id || null,
        sender_name: sender,
        sender_avatar: avatar,
        message: text,
      });
    } catch {
      // ignore
    }
  }

  return updated;
}

export async function trackEvent(
  eventType: "session" | "squad_joined" | "squad_created" | "share" | "bucketlistt_click",
  squadId?: string,
  profileId?: string
): Promise<CampaignMetrics> {
  const metricMap: Record<typeof eventType, keyof CampaignMetrics> = {
    session: "sessions",
    squad_joined: "squadsJoined",
    squad_created: "squadsCreated",
    share: "shares",
    bucketlistt_click: "bucketlisttClicks",
  };
  const updated = bumpMetric(metricMap[eventType]);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("campaign_events").insert({
        event_type: eventType,
        squad_id: squadId || null,
        profile_id: profileId || null,
      });
    } catch {
      // ignore
    }
  }

  return updated;
}

export async function fetchCampaignMetrics(): Promise<CampaignMetrics> {
  const local = loadMetrics();
  const supabase = getSupabaseClient();
  if (!supabase) return local;

  try {
    const { data, error } = await supabase
      .from("campaign_events")
      .select("event_type");

    if (!error && data && data.length > 0) {
      const counts: CampaignMetrics = {
        sessions: 0,
        squadsJoined: 0,
        squadsCreated: 0,
        shares: 0,
        bucketlisttClicks: 0,
      };
      for (const row of data) {
        if (row.event_type === "session") counts.sessions += 1;
        if (row.event_type === "squad_joined") counts.squadsJoined += 1;
        if (row.event_type === "squad_created") counts.squadsCreated += 1;
        if (row.event_type === "share") counts.shares += 1;
        if (row.event_type === "bucketlistt_click") counts.bucketlisttClicks += 1;
      }
      return counts;
    }
  } catch {
    // ignore
  }

  return local;
}

export { isSupabaseConfigured };
