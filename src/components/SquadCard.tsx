"use client";

import React from "react";
import {
  Calendar,
  Clock,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import { AdventureSquad, buildBucketlisttUrl } from "@/data/adventures";

interface SquadCardProps {
  squad: AdventureSquad;
  isJoined: boolean;
  onOpenDetail: (squad: AdventureSquad) => void;
  onShare: (squad: AdventureSquad) => void;
  onBookClick: (squad: AdventureSquad) => void;
}

export function SquadCard({
  squad,
  isJoined,
  onOpenDetail,
  onShare,
  onBookClick,
}: SquadCardProps) {
  const spotsLeft = Math.max(0, squad.maxMembers - squad.members.length);
  const isFull = spotsLeft === 0;
  const bucketlisttUrl = buildBucketlisttUrl(squad.bucketlisttPath, squad.id);

  return (
    <article className="group relative flex flex-col justify-between rounded-3xl border-2 border-[#141414] bg-white p-5 shadow-[4px_4px_0px_#141414] transition-transform duration-150 hover:-translate-y-0.5">
      <div>
        {/* Top Row: City + Slot + Spots Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-white"
              style={{ backgroundColor: squad.accentColor }}
            >
              <MapPin className="h-3 w-3" />
              {squad.city}
            </span>
            <span className="rounded-full bg-[#FFF3D6] px-2.5 py-1 text-xs font-bold text-[#141414]">
              {squad.adventureType}
            </span>
          </div>

          {isJoined ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              You&apos;re in!
            </span>
          ) : isFull ? (
            <span className="rounded-full bg-zinc-200 px-2.5 py-1 text-xs font-bold text-zinc-700">
              Squad Full
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD233] px-2.5 py-1 text-xs font-extrabold text-[#141414] border border-[#141414]">
              <Users className="h-3 w-3" />
              {spotsLeft} {spotsLeft === 1 ? "spot" : "spots"} left
            </span>
          )}
        </div>

        {/* Title & Spot */}
        <div className="mt-3">
          <h3 className="font-display text-xl font-bold tracking-tight text-[#141414]">
            {squad.title}
          </h3>
          <p className="text-xs font-medium text-zinc-500">{squad.spotName}</p>
        </div>

        {/* Same Place, Same Time Strip */}
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-[#FFF8EE] px-3 py-2 text-xs font-semibold text-[#141414] border border-[#141414]/15">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#E63928]" />
            {squad.dateLabel}
          </span>
          <span className="text-zinc-300">•</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#E63928]" />
            {squad.timeSlot}
          </span>
        </div>

        {/* Vibe Tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {squad.vibes.map((vibe) => (
            <span
              key={vibe}
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700"
            >
              <Sparkles className="h-2.5 w-2.5 text-[#E63928]" />
              {vibe}
            </span>
          ))}
        </div>

        {/* Squad Members Preview */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-500">
            <span>
              Going Together ({squad.members.length}/{squad.maxMembers})
            </span>
            {squad.chat.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[#E63928] normal-case font-semibold">
                <MessageCircle className="h-3 w-3" />
                {squad.chat.length} {squad.chat.length === 1 ? "msg" : "msgs"}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            {squad.members.slice(0, 3).map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-2.5 rounded-xl bg-zinc-50 px-2.5 py-1.5 border border-zinc-200/80"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-base border border-zinc-200">
                  {member.avatar}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                    <span>
                      {member.name}, {member.age}
                    </span>
                    <span className="font-normal text-zinc-400">·</span>
                    <span className="font-medium text-zinc-500">
                      {member.fromCity}
                    </span>
                    {member.isHost && (
                      <span className="rounded bg-[#141414] px-1.5 py-0.2 text-[10px] font-bold text-white">
                        HOST
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-zinc-600">
                    &ldquo;{member.vibeNote}&rdquo;
                  </p>
                </div>
              </div>
            ))}
            {squad.members.length > 3 && (
              <button
                type="button"
                onClick={() => onOpenDetail(squad)}
                className="text-xs font-bold text-[#E63928] hover:underline pl-1"
              >
                + {squad.members.length - 3} more in squad →
              </button>
            )}
          </div>
        </div>

        {/* Cold Feet Reassurance */}
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-emerald-50/80 p-2.5 text-[11px] font-medium text-emerald-900 border border-emerald-200">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
          <span>{squad.coldFeetReassurance}</span>
        </div>
      </div>

      {/* Footer: 10% Deposit + Actions */}
      <div className="mt-4 pt-3 border-t border-zinc-200">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="text-lg font-extrabold text-[#141414]">
              ₹{squad.depositPrice}
            </span>
            <span className="ml-1 text-xs font-semibold text-zinc-500">
              to book (10%)
            </span>
          </div>
          <span className="text-[11px] font-medium text-zinc-500">
            ₹{squad.totalPrice - squad.depositPrice} at spot
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenDetail(squad)}
            disabled={isFull && !isJoined}
            className={`flex-1 cursor-pointer rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all border-2 border-[#141414] ${
              isJoined
                ? "bg-[#FFD233] text-[#141414] hover:bg-[#f5c71a]"
                : isFull
                ? "bg-zinc-200 text-zinc-500 cursor-not-allowed border-zinc-300"
                : "bg-[#E63928] text-white shadow-[2px_2px_0px_#141414] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
            }`}
          >
            {isJoined ? "Squad Chat & Details" : isFull ? "Squad Full" : "Drop In →"}
          </button>

          <button
            type="button"
            onClick={() => onShare(squad)}
            title="Share squad invite"
            className="cursor-pointer rounded-2xl border-2 border-[#141414] bg-white p-2.5 text-[#141414] hover:bg-zinc-100"
          >
            <Share2 className="h-4 w-4" />
          </button>

          <a
            href={bucketlisttUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onBookClick(squad)}
            title="Book this slot on Bucketlistt"
            className="inline-flex items-center gap-1 rounded-2xl border-2 border-[#141414] bg-[#141414] px-3 py-2.5 text-xs font-bold text-white hover:bg-zinc-800"
          >
            Book
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
