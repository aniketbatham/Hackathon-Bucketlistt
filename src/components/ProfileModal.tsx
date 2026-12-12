"use client";

import React, { useState } from "react";
import { Award, CheckCircle2, Lock, UserCheck, X } from "lucide-react";
import {
  AVATAR_OPTIONS,
  BADGE_CATALOG,
  TravelerProfile,
  VIBE_TAGS,
  VibeTag,
} from "@/data/adventures";

interface ProfileModalProps {
  profile: TravelerProfile | null;
  onClose: () => void;
  onSave: (data: {
    displayName: string;
    age: number;
    homeCity: string;
    avatar: string;
    bio: string;
    instagramHandle?: string;
    vibes: VibeTag[];
  }) => Promise<void>;
}

export function ProfileModal({ profile, onClose, onSave }: ProfileModalProps) {
  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [age, setAge] = useState(String(profile?.age || 22));
  const [homeCity, setHomeCity] = useState(profile?.homeCity || "");
  const [avatar, setAvatar] = useState(profile?.avatar || AVATAR_OPTIONS[0]);
  const [bio, setBio] = useState(
    profile?.bio || "Always down for spontaneous weekend adventures!"
  );
  const [instagramHandle, setInstagramHandle] = useState(
    profile?.instagramHandle || ""
  );
  const [vibes, setVibes] = useState<VibeTag[]>(
    profile?.vibes || ["Solo-Friendly", "First-Timers"]
  );
  const [saving, setSaving] = useState(false);

  const unlockedSet = new Set(profile?.badges || []);

  const toggleVibe = (v: VibeTag) => {
    setVibes((prev) =>
      prev.includes(v)
        ? prev.length > 1
          ? prev.filter((item) => item !== v)
          : prev
        : [...prev, v]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await onSave({
        displayName: displayName.trim(),
        age: Number(age) || 22,
        homeCity: homeCity.trim() || "India",
        avatar,
        bio: bio.trim() || "Always down for spontaneous weekend adventures!",
        instagramHandle: instagramHandle.trim() || undefined,
        vibes,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-3xl border-2 border-[#141414] bg-[#FFF8EE] p-5 sm:p-6 shadow-[6px_6px_0px_#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#141414] px-2.5 py-0.5 text-[11px] font-bold text-white">
              <UserCheck className="h-3 w-3 text-[#FFD233]" />
              TRAVELER PROFILE &amp; BADGES
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#141414]">
              {profile ? `${profile.avatar} ${profile.displayName}` : "Create Your Traveler Card"}
            </h2>
            <p className="text-xs text-zinc-600">
              Show squads who you are &amp; unlock badges as you drop into adventures.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border-2 border-[#141414] bg-white p-1.5 text-[#141414]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Badges Section */}
        <div className="mt-4 rounded-2xl border-2 border-[#141414] bg-white p-4">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#141414]">
              <Award className="h-4 w-4 text-[#E63928]" />
              Your Adventure Badges ({unlockedSet.size}/{BADGE_CATALOG.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {BADGE_CATALOG.map((badge) => {
              const unlocked = unlockedSet.has(badge.slug);
              return (
                <div
                  key={badge.slug}
                  className={`flex items-start gap-2.5 rounded-xl border p-2.5 ${
                    unlocked
                      ? "border-[#141414] bg-[#FFF8EE]"
                      : "border-zinc-200 bg-zinc-50 opacity-65"
                  }`}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base border border-[#141414]/20"
                    style={{ backgroundColor: unlocked ? badge.color : "#e4e4e7" }}
                  >
                    {badge.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-xs font-extrabold text-[#141414]">
                      <span>{badge.name}</span>
                      {unlocked ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <Lock className="h-3 w-3 text-zinc-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-600 leading-tight mt-0.5">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-2xl border-2 border-[#141414] bg-white p-4">
          <label className="block text-xs font-extrabold uppercase text-zinc-500">
            Edit Traveler Details
          </label>

          <div className="flex flex-wrap gap-1.5">
            {AVATAR_OPTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setAvatar(emoji)}
                className={`cursor-pointer h-8 w-8 rounded-full text-base flex items-center justify-center border ${
                  avatar === emoji
                    ? "border-[#141414] bg-[#FFD233] scale-110"
                    : "border-zinc-200 bg-zinc-50"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required
              placeholder="First name*"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="col-span-2 rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
            />
            <input
              type="number"
              min={18}
              max={80}
              placeholder="Age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Home city (e.g. Delhi)"
              value={homeCity}
              onChange={(e) => setHomeCity(e.target.value)}
              className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
            />
            <input
              type="text"
              placeholder="Instagram @handle (optional)"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
            />
          </div>

          <input
            type="text"
            placeholder="Short bio / travel vibe..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
          />

          <div className="flex flex-wrap gap-1.5">
            {VIBE_TAGS.map((v) => {
              const active = vibes.includes(v);
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => toggleVibe(v)}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-bold ${
                    active
                      ? "border-[#141414] bg-[#FFD233] text-[#141414]"
                      : "border-zinc-300 bg-white text-zinc-600"
                  }`}
                >
                  {v}
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full cursor-pointer rounded-2xl border-2 border-[#141414] bg-[#E63928] py-2.5 text-sm font-extrabold text-white shadow-[3px_3px_0px_#141414] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Traveler Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
