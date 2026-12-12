"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";
import {
  ADVENTURE_TEMPLATES,
  AdventureSquad,
  AVATAR_OPTIONS,
  VIBE_TAGS,
  VibeTag,
} from "@/data/adventures";

interface CreateSquadModalProps {
  onClose: () => void;
  onCreate: (squad: AdventureSquad) => void;
}

const DATE_PRESETS = [
  { label: "Sat, Dec 19", bucket: "This Weekend" as const },
  { label: "Sun, Dec 20", bucket: "This Weekend" as const },
  { label: "Sat, Dec 26", bucket: "Next Weekend" as const },
  { label: "Sun, Dec 27", bucket: "Next Weekend" as const },
];

const TIME_SLOTS = [
  "06:30 AM Slot",
  "09:00 AM Slot",
  "10:30 AM Slot",
  "01:00 PM Slot",
  "03:30 PM Slot",
];

export function CreateSquadModal({ onClose, onCreate }: CreateSquadModalProps) {
  const [templateId, setTemplateId] = useState(ADVENTURE_TEMPLATES[0].id);
  const [dateIndex, setDateIndex] = useState(0);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2]);
  const [maxMembers, setMaxMembers] = useState(5);
  const [selectedVibes, setSelectedVibes] = useState<VibeTag[]>([
    "Solo-Friendly",
    "First-Timers",
  ]);
  const [hostName, setHostName] = useState("");
  const [hostAge, setHostAge] = useState("22");
  const [hostCity, setHostCity] = useState("");
  const [vibeNote, setVibeNote] = useState("");
  const [avatar, setAvatar] = useState(AVATAR_OPTIONS[0]);

  const selectedTemplate =
    ADVENTURE_TEMPLATES.find((t) => t.id === templateId) || ADVENTURE_TEMPLATES[0];

  const toggleVibe = (vibe: VibeTag) => {
    setSelectedVibes((prev) =>
      prev.includes(vibe)
        ? prev.length > 1
          ? prev.filter((v) => v !== vibe)
          : prev
        : [...prev, vibe]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostName.trim()) return;

    const chosenDate = DATE_PRESETS[dateIndex];
    const newSquad: AdventureSquad = {
      id: `sq-${Date.now().toString(36)}`,
      title: selectedTemplate.title,
      adventureType: selectedTemplate.adventureType,
      city: selectedTemplate.city,
      spotName: selectedTemplate.spotName,
      dateLabel: chosenDate.label,
      dateBucket: chosenDate.bucket,
      timeSlot,
      totalPrice: selectedTemplate.totalPrice,
      depositPrice: selectedTemplate.depositPrice,
      maxMembers,
      vibes: selectedVibes,
      coldFeetReassurance: selectedTemplate.coldFeetReassurance,
      bucketlisttPath: selectedTemplate.bucketlisttPath,
      accentColor: selectedTemplate.accentColor,
      members: [
        {
          id: `host-${Date.now()}`,
          name: hostName.trim(),
          age: Number(hostAge) || 22,
          fromCity: hostCity.trim() || "India",
          avatar,
          vibeNote:
            vibeNote.trim() || "Going solo—looking for a fun crew for this slot!",
          verified: true,
          isHost: true,
        },
      ],
      chat: [
        {
          id: `c-${Date.now()}`,
          sender: hostName.trim(),
          avatar,
          text: `Hey! I'm locking the ${timeSlot} on ${chosenDate.label}. Drop in if you're heading to ${selectedTemplate.city}!`,
          time: "Just now",
        },
      ],
    };

    onCreate(newSquad);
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
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD233] px-2.5 py-0.5 text-[11px] font-extrabold text-[#141414] border border-[#141414]">
              <Sparkles className="h-3 w-3" />
              30-SECOND SQUAD
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#141414]">
              Start a Live Squad
            </h2>
            <p className="text-xs text-zinc-600">
              Pick your Bucketlistt adventure & slot. Strangers going at the same time will drop in!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border-2 border-[#141414] bg-white p-1.5 text-[#141414] hover:bg-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Adventure Picker */}
          <div>
            <label className="block text-xs font-extrabold uppercase text-zinc-600 mb-1.5">
              1. Pick Adventure & City
            </label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="w-full rounded-2xl border-2 border-[#141414] bg-white px-3.5 py-2.5 text-sm font-bold text-[#141414] focus:outline-none"
            >
              {ADVENTURE_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.city} — {tpl.title} (₹{tpl.depositPrice} to book)
                </option>
              ))}
            </select>
          </div>

          {/* Date & Time Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold uppercase text-zinc-600 mb-1.5">
                2. Date
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {DATE_PRESETS.map((d, idx) => (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => setDateIndex(idx)}
                    className={`cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-bold transition-all ${
                      dateIndex === idx
                        ? "border-[#141414] bg-[#141414] text-white"
                        : "border-zinc-300 bg-white text-[#141414] hover:bg-zinc-50"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-zinc-600 mb-1.5">
                3. Time Slot
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border-2 border-[#141414] bg-white px-3 py-2 text-xs font-bold text-[#141414] focus:outline-none"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>

              <div className="mt-2 flex items-center justify-between rounded-xl bg-white px-3 py-1.5 border border-zinc-300">
                <span className="text-xs font-bold text-zinc-600">Squad Size</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMaxMembers((m) => Math.max(3, m - 1))}
                    className="h-6 w-6 rounded-full bg-zinc-100 font-bold text-[#141414]"
                  >
                    -
                  </button>
                  <span className="text-sm font-extrabold">{maxMembers}</span>
                  <button
                    type="button"
                    onClick={() => setMaxMembers((m) => Math.min(8, m + 1))}
                    className="h-6 w-6 rounded-full bg-zinc-100 font-bold text-[#141414]"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Vibes */}
          <div>
            <label className="block text-xs font-extrabold uppercase text-zinc-600 mb-1.5">
              4. Squad Vibe
            </label>
            <div className="flex flex-wrap gap-1.5">
              {VIBE_TAGS.map((vibe) => {
                const active = selectedVibes.includes(vibe);
                return (
                  <button
                    key={vibe}
                    type="button"
                    onClick={() => toggleVibe(vibe)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold transition-all ${
                      active
                        ? "border-[#141414] bg-[#FFD233] text-[#141414]"
                        : "border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-50"
                    }`}
                  >
                    {vibe}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Host Details */}
          <div className="rounded-2xl border-2 border-[#141414] bg-white p-3.5 space-y-2.5">
            <label className="block text-xs font-extrabold uppercase text-zinc-600">
              5. Your Intro (No login needed)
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
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                className="col-span-2 rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
              />
              <input
                type="number"
                min={18}
                max={65}
                placeholder="Age"
                value={hostAge}
                onChange={(e) => setHostAge(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="From city (e.g. Delhi)"
                value={hostCity}
                onChange={(e) => setHostCity(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Icebreaker note..."
                value={vibeNote}
                onChange={(e) => setVibeNote(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer rounded-2xl border-2 border-[#141414] bg-[#E63928] py-3 text-sm font-extrabold text-white shadow-[3px_3px_0px_#141414] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
          >
            Publish Live Squad →
          </button>
        </form>
      </div>
    </div>
  );
}
