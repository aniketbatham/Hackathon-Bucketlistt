"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Send,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  AdventureSquad,
  AVATAR_OPTIONS,
  SquadMember,
  buildBucketlisttUrl,
} from "@/data/adventures";

interface SquadDetailModalProps {
  squad: AdventureSquad;
  isJoined: boolean;
  onClose: () => void;
  onJoinSquad: (squadId: string, member: SquadMember) => void;
  onSendMessage: (squadId: string, sender: string, avatar: string, text: string) => void;
  onShare: (squad: AdventureSquad) => void;
  onBookClick: (squad: AdventureSquad) => void;
}

export function SquadDetailModal({
  squad,
  isJoined,
  onClose,
  onJoinSquad,
  onSendMessage,
  onShare,
  onBookClick,
}: SquadDetailModalProps) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("22");
  const [fromCity, setFromCity] = useState("");
  const [vibeNote, setVibeNote] = useState("");
  const [avatar, setAvatar] = useState(AVATAR_OPTIONS[0]);
  const [chatText, setChatText] = useState("");
  const [justJoined, setJustJoined] = useState(false);

  const spotsLeft = Math.max(0, squad.maxMembers - squad.members.length);
  const bucketlisttUrl = buildBucketlisttUrl(squad.bucketlisttPath, squad.id);
  const latestMember = squad.members[squad.members.length - 1];

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const newMember: SquadMember = {
      id: `m-${Date.now()}`,
      name: name.trim(),
      age: Number(age) || 22,
      fromCity: fromCity.trim() || "India",
      avatar,
      vibeNote: vibeNote.trim() || "Down for the adventure!",
      verified: true,
    };
    onJoinSquad(squad.id, newMember);
    setJustJoined(true);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    const senderName = isJoined && latestMember ? latestMember.name : "You";
    const senderAvatar = isJoined && latestMember ? latestMember.avatar : avatar;
    onSendMessage(squad.id, senderName, senderAvatar, chatText.trim());
    setChatText("");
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
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                style={{ backgroundColor: squad.accentColor }}
              >
                <MapPin className="h-3 w-3" />
                {squad.city}
              </span>
              <span className="text-xs font-bold text-zinc-500">
                {squad.members.length}/{squad.maxMembers} going
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#141414]">
              {squad.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-600">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#E63928]" />
                {squad.dateLabel}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#E63928]" />
                {squad.timeSlot}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border-2 border-[#141414] bg-white p-1.5 text-[#141414] hover:bg-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Just Joined Celebration */}
        {justJoined && (
          <div className="mt-4 rounded-2xl border-2 border-[#141414] bg-[#FFD233] p-3.5 text-sm font-bold text-[#141414]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              <span>You&apos;re in the squad!</span>
            </div>
            <p className="mt-1 text-xs font-medium">
              Say hi below, or lock your 10% slot (₹{squad.depositPrice}) on Bucketlistt so your spot doesn&apos;t sell out.
            </p>
          </div>
        )}

        {/* Squad Roster */}
        <div className="mt-5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 mb-2">
            Who&apos;s Going ({squad.members.length}/{squad.maxMembers})
          </h3>
          <div className="space-y-2">
            {squad.members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 rounded-2xl border border-[#141414]/15 bg-white p-2.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF8EE] text-lg border border-zinc-200">
                  {m.avatar}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                    <span>
                      {m.name}, {m.age}
                    </span>
                    <span className="text-zinc-400">·</span>
                    <span className="text-zinc-500 font-medium">{m.fromCity}</span>
                    {m.isHost && (
                      <span className="rounded bg-[#141414] px-1.5 py-0.5 text-[9px] text-white">
                        HOST
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-600">&ldquo;{m.vibeNote}&rdquo;</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Join Form if not joined yet */}
        {!isJoined && spotsLeft > 0 && (
          <form
            onSubmit={handleJoinSubmit}
            className="mt-5 rounded-2xl border-2 border-[#141414] bg-white p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#141414]">
                Drop into this Squad (No sign-up needed)
              </h3>
              <span className="text-xs font-bold text-[#E63928]">
                {spotsLeft} left
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-zinc-500 mb-1">
                Pick your vibe icon
              </label>
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setAvatar(emoji)}
                    className={`cursor-pointer h-8 w-8 rounded-full text-base flex items-center justify-center border transition-all ${
                      avatar === emoji
                        ? "border-[#141414] bg-[#FFD233] scale-110"
                        : "border-zinc-200 bg-zinc-50 hover:bg-zinc-100"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                placeholder="First name*"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="col-span-2 rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
              />
              <input
                type="number"
                min={18}
                max={65}
                placeholder="Age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Coming from (e.g. Delhi)"
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Vibe note (e.g. Scared but hyped!)"
                value={vibeNote}
                onChange={(e) => setVibeNote(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium focus:border-[#141414] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-2xl border-2 border-[#141414] bg-[#E63928] py-2.5 text-sm font-extrabold text-white shadow-[3px_3px_0px_#141414] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
            >
              Confirm Drop In →
            </button>
          </form>
        )}

        {/* Squad Icebreaker Chat */}
        <div className="mt-5 rounded-2xl border-2 border-[#141414] bg-white p-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 mb-2">
            Squad Icebreaker Chat
          </h3>

          <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
            {squad.chat.length === 0 ? (
              <p className="text-xs text-zinc-400 italic py-2">
                No messages yet—break the ice! Ask who&apos;s sharing a cab or bus.
              </p>
            ) : (
              squad.chat.map((msg) => (
                <div key={msg.id} className="flex items-start gap-2 text-xs">
                  <span className="mt-0.5 text-base">{msg.avatar}</span>
                  <div className="rounded-xl bg-[#FFF8EE] px-3 py-1.5 border border-zinc-200 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#141414]">{msg.sender}</span>
                      <span className="text-[10px] text-zinc-400">{msg.time}</span>
                    </div>
                    <p className="text-zinc-700 mt-0.5">{msg.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleChatSubmit} className="mt-3 flex gap-2">
            <input
              type="text"
              placeholder={
                isJoined
                  ? "Coordinate travel, cab, or hype..."
                  : "Ask the squad a question..."
              }
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-xs font-medium focus:border-[#141414] focus:outline-none"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl border-2 border-[#141414] bg-[#141414] px-3 py-2 text-white hover:bg-zinc-800"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Safety Reassurance */}
        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-emerald-50 p-3 text-xs font-medium text-emerald-900 border border-emerald-200">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
          <span>{squad.coldFeetReassurance}</span>
        </div>

        {/* Bottom CTAs: Share & Book on Bucketlistt */}
        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => onShare(squad)}
            className="flex-1 cursor-pointer inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#141414] bg-white px-4 py-3 text-sm font-extrabold text-[#141414] hover:bg-zinc-100"
          >
            <Share2 className="h-4 w-4" />
            Share Squad Invite
          </button>

          <a
            href={bucketlisttUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onBookClick(squad)}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#141414] bg-[#E63928] px-4 py-3 text-sm font-extrabold text-white shadow-[3px_3px_0px_#141414] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
          >
            Pay ₹{squad.depositPrice} (10%) on Bucketlistt
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
