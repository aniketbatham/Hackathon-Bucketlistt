"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  BarChart3,
  Flame,
  Plus,
  Search,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import {
  AdventureSquad,
  CITIES,
  City,
  INITIAL_SQUADS,
  SquadMember,
  TravelerProfile,
  VIBE_TAGS,
  VibeTag,
} from "@/data/adventures";
import { CampaignMetrics, loadJoinedSquadIds } from "@/lib/storage";
import {
  createSquadBackend,
  fetchAllSquads,
  fetchCampaignMetrics,
  fetchMyProfile,
  joinSquadBackend,
  sendSquadMessageBackend,
  trackEvent,
  upsertMyProfile,
} from "@/lib/backend";
import { SquadCard } from "@/components/SquadCard";
import { SquadDetailModal } from "@/components/SquadDetailModal";
import { CreateSquadModal } from "@/components/CreateSquadModal";
import { StatsModal } from "@/components/StatsModal";
import { ProfileModal } from "@/components/ProfileModal";

export default function HomePage() {
  const [squads, setSquads] = useState<AdventureSquad[]>(INITIAL_SQUADS);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [metrics, setMetrics] = useState<CampaignMetrics>({
    sessions: 0,
    squadsJoined: 0,
    squadsCreated: 0,
    shares: 0,
    bucketlisttClicks: 0,
  });

  const [selectedCity, setSelectedCity] = useState<City | "All">("All");
  const [selectedDate, setSelectedDate] = useState<
    "All" | "This Weekend" | "Next Weekend"
  >("All");
  const [selectedVibe, setSelectedVibe] = useState<VibeTag | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [activeSquadId, setActiveSquadId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profile, setProfile] = useState<TravelerProfile | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [loadedSquads, loadedProfile, updatedMetrics] = await Promise.all([
        fetchAllSquads(),
        fetchMyProfile(),
        trackEvent("session"),
      ]);
      if (!mounted) return;
      setSquads(loadedSquads);
      setProfile(loadedProfile);
      setJoinedIds(loadJoinedSquadIds());
      setMetrics(updatedMetrics);

      const params = new URLSearchParams(window.location.search);
      const sqParam = params.get("squad");
      if (sqParam && loadedSquads.some((s) => s.id === sqParam)) {
        setActiveSquadId(sqParam);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const activeSquad = useMemo(
    () => squads.find((s) => s.id === activeSquadId) || null,
    [squads, activeSquadId]
  );

  const filteredSquads = useMemo(() => {
    return squads.filter((sq) => {
      if (selectedCity !== "All" && sq.city !== selectedCity) return false;
      if (selectedDate !== "All" && sq.dateBucket !== selectedDate) return false;
      if (selectedVibe !== "All" && !sq.vibes.includes(selectedVibe))
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          sq.title.toLowerCase().includes(q) ||
          sq.city.toLowerCase().includes(q) ||
          sq.adventureType.toLowerCase().includes(q) ||
          sq.spotName.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [squads, selectedCity, selectedDate, selectedVibe, searchQuery]);

  const handleJoinSquad = async (squadId: string, member: SquadMember) => {
    const target = squads.find((s) => s.id === squadId);
    const updated = await joinSquadBackend(
      squadId,
      member,
      target?.adventureType || "Adventure",
      squads
    );
    setSquads(updated);
    setJoinedIds(loadJoinedSquadIds());
    const [nextProfile, nextMetrics] = await Promise.all([
      fetchMyProfile(),
      fetchCampaignMetrics(),
    ]);
    setProfile(nextProfile);
    setMetrics(nextMetrics);
    showToast("Dropped in! Badge unlocked + squad chat ready.");
  };

  const handleCreateSquad = async (newSquad: AdventureSquad) => {
    const updated = await createSquadBackend(newSquad, squads);
    setSquads(updated);
    setJoinedIds(loadJoinedSquadIds());
    const [nextProfile, nextMetrics] = await Promise.all([
      fetchMyProfile(),
      fetchCampaignMetrics(),
    ]);
    setProfile(nextProfile);
    setMetrics(nextMetrics);
    setShowCreateModal(false);
    setActiveSquadId(newSquad.id);
    showToast("Live squad published! Unlocked No-Flake Host badge.");
  };

  const handleSendMessage = async (
    squadId: string,
    sender: string,
    avatar: string,
    text: string
  ) => {
    const updated = await sendSquadMessageBackend(
      squadId,
      sender,
      avatar,
      text,
      squads
    );
    setSquads(updated);
    const nextProfile = await fetchMyProfile();
    if (nextProfile) setProfile(nextProfile);
  };

  const handleShare = async (squad: AdventureSquad) => {
    setMetrics(await trackEvent("share", squad.id, profile?.id));
    const shareUrl = `${window.location.origin}/?squad=${encodeURIComponent(
      squad.id
    )}`;
    const shareText = `My friends flaked so I'm dropping into a ${squad.title} squad in ${squad.city} (${squad.dateLabel} · ${squad.timeSlot}). ${
      squad.maxMembers - squad.members.length
    } spots left—join me!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `DropIn: ${squad.title} in ${squad.city}`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled or unsupported -> fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      showToast("Invite link copied! Paste in WhatsApp or IG.");
    } catch {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
        "_blank"
      );
    }
  };

  const handleBookClick = async (squad?: AdventureSquad) => {
    setMetrics(await trackEvent("bucketlistt_click", squad?.id, profile?.id));
  };

  const handleSaveProfile = async (data: {
    displayName: string;
    age: number;
    homeCity: string;
    avatar: string;
    bio: string;
    instagramHandle?: string;
    vibes: VibeTag[];
  }) => {
    const saved = await upsertMyProfile(data);
    setProfile(saved);
    showToast("Traveler profile & badges saved!");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#141414] bg-[#FFF8EE]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#141414] bg-[#E63928] text-white shadow-[2px_2px_0px_#141414]">
              <Zap className="h-5 w-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-extrabold tracking-tight text-[#141414]">
                  DropIn
                </span>
                <span className="rounded-md bg-[#141414] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  × bucketlistt
                </span>
              </div>
              <p className="hidden sm:block text-[11px] font-medium text-zinc-500">
                Same place. Same slot. Never jump alone.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border-2 border-[#141414] bg-white px-3 py-2 text-xs font-bold text-[#141414] hover:bg-zinc-100"
            >
              {profile ? (
                <>
                  <span>{profile.avatar}</span>
                  <span className="hidden sm:inline">{profile.displayName}</span>
                  <span className="rounded-full bg-[#FFD233] px-1.5 py-0.5 text-[10px] font-extrabold border border-[#141414]">
                    {profile.badges.length} 🏅
                  </span>
                </>
              ) : (
                <>
                  <Award className="h-3.5 w-3.5 text-[#E63928]" />
                  <span className="hidden sm:inline">Profile &amp; Badges</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={async () => {
                setMetrics(await fetchCampaignMetrics());
                setShowStatsModal(true);
              }}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border-2 border-[#141414] bg-white px-3 py-2 text-xs font-bold text-[#141414] hover:bg-zinc-100"
            >
              <BarChart3 className="h-3.5 w-3.5 text-[#E63928]" />
              <span className="hidden sm:inline">Stats</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border-2 border-[#141414] bg-[#FFD233] px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#141414] shadow-[2px_2px_0px_#141414] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
            >
              <Plus className="h-4 w-4" />
              Start a Squad
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        {/* Hero Banner */}
        <section className="rounded-3xl border-2 border-[#141414] bg-[#141414] p-6 sm:p-8 text-white shadow-[6px_6px_0px_#E63928]">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E63928] px-3 py-1 text-xs font-extrabold text-white">
                <Flame className="h-3.5 w-3.5" />
                THE TRIP THAT ALMOST DIDN&apos;T HAPPEN
              </div>
              <h1 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-extrabold leading-[1.1] tracking-tight">
                Friends flaked?{" "}
                <span className="text-[#FFD233]">Don&apos;t go alone.</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed">
                Drop into a live mini-squad of solo travelers heading to the{" "}
                <strong className="text-white">same Bucketlistt adventure</strong> at
                the <strong className="text-white">exact same time slot</strong>.
                Break the ice in 30 seconds, then pay just{" "}
                <strong className="text-[#FFD233]">10% to lock your slot</strong>.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 shrink-0">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#FFD233]">
                  <Users className="h-4 w-4" />
                  <span>{squads.length} Live Squads This Month</span>
                </div>
                <p className="text-zinc-300">
                  No sign-up wall. Pick a slot, drop in, and book together.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="cursor-pointer rounded-2xl border-2 border-[#FFD233] bg-[#FFD233] px-5 py-3 text-sm font-extrabold text-[#141414] hover:bg-[#f5c71a]"
              >
                Going Solo? Open a Squad →
              </button>
            </div>
          </div>
        </section>

        {/* Filters & Search */}
        <section className="mt-6 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search bungee, rafting, Rishikesh, safari..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border-2 border-[#141414] bg-white pl-10 pr-4 py-2.5 text-sm font-medium text-[#141414] placeholder:text-zinc-400 focus:outline-none"
              />
            </div>

            {/* Date Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(["All", "This Weekend", "Next Weekend"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDate(d)}
                  className={`cursor-pointer whitespace-nowrap rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold transition-all ${
                    selectedDate === d
                      ? "border-[#141414] bg-[#141414] text-white"
                      : "border-[#141414]/20 bg-white text-[#141414] hover:border-[#141414]"
                  }`}
                >
                  {d === "All" ? "Any Date" : d}
                </button>
              ))}
            </div>
          </div>

          {/* City Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setSelectedCity("All")}
              className={`cursor-pointer whitespace-nowrap rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-all ${
                selectedCity === "All"
                  ? "border-[#141414] bg-[#E63928] text-white"
                  : "border-[#141414]/20 bg-white text-[#141414] hover:border-[#141414]"
              }`}
            >
              All Cities
            </button>
            {CITIES.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`cursor-pointer whitespace-nowrap rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-all ${
                  selectedCity === city
                    ? "border-[#141414] bg-[#E63928] text-white"
                    : "border-[#141414]/20 bg-white text-[#141414] hover:border-[#141414]"
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          {/* Vibe Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase text-zinc-500 mr-1">
              <Sparkles className="h-3 w-3 text-[#E63928]" />
              Vibe:
            </span>
            <button
              type="button"
              onClick={() => setSelectedVibe("All")}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-bold ${
                selectedVibe === "All"
                  ? "bg-[#FFD233] text-[#141414] border border-[#141414]"
                  : "bg-white/70 text-zinc-600 border border-zinc-200 hover:bg-white"
              }`}
            >
              All
            </button>
            {VIBE_TAGS.map((vibe) => (
              <button
                key={vibe}
                type="button"
                onClick={() => setSelectedVibe(vibe)}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-bold ${
                  selectedVibe === vibe
                    ? "bg-[#FFD233] text-[#141414] border border-[#141414]"
                    : "bg-white/70 text-zinc-600 border border-zinc-200 hover:bg-white"
                }`}
              >
                {vibe}
              </button>
            ))}
          </div>
        </section>

        {/* Squads Grid */}
        <section className="mt-6">
          {filteredSquads.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-[#141414]/30 bg-white p-10 text-center">
              <p className="font-display text-xl font-bold text-[#141414]">
                No squads match those filters yet!
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Be the first one to open a squad for this slot—others going solo will join you.
              </p>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="mt-4 cursor-pointer rounded-2xl border-2 border-[#141414] bg-[#E63928] px-5 py-2.5 text-sm font-extrabold text-white shadow-[3px_3px_0px_#141414]"
              >
                + Start a Squad for This Slot
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredSquads.map((squad) => (
                <SquadCard
                  key={squad.id}
                  squad={squad}
                  isJoined={joinedIds.includes(squad.id)}
                  onOpenDetail={(sq) => setActiveSquadId(sq.id)}
                  onShare={handleShare}
                  onBookClick={handleBookClick}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-10 border-t-2 border-[#141414]/15 bg-white/60 py-5 text-center text-xs text-zinc-500">
        <p>
          Built for <strong className="text-[#141414]">The Next Bet × Bucketlistt</strong>{" "}
          · Pay 10% to book, pay the rest when you get there.
        </p>
      </footer>

      {/* Modals */}
      {activeSquad && (
        <SquadDetailModal
          squad={activeSquad}
          isJoined={joinedIds.includes(activeSquad.id)}
          onClose={() => setActiveSquadId(null)}
          onJoinSquad={handleJoinSquad}
          onSendMessage={handleSendMessage}
          onShare={handleShare}
          onBookClick={handleBookClick}
        />
      )}

      {showCreateModal && (
        <CreateSquadModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateSquad}
        />
      )}

      {showStatsModal && (
        <StatsModal
          metrics={metrics}
          onClose={() => setShowStatsModal(false)}
        />
      )}

      {showProfileModal && (
        <ProfileModal
          profile={profile}
          onClose={() => setShowProfileModal(false)}
          onSave={handleSaveProfile}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-2xl border-2 border-[#141414] bg-[#141414] px-4 py-2.5 text-xs font-bold text-white shadow-[3px_3px_0px_#FFD233]">
          {toast}
        </div>
      )}
    </div>
  );
}
