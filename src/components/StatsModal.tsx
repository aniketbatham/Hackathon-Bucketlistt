"use client";

import React from "react";
import { BarChart3, Database, ExternalLink, MousePointerClick, Share2, Users, X } from "lucide-react";
import { CampaignMetrics } from "@/lib/storage";
import { BUCKETLISTT_TEAM_TAG } from "@/data/adventures";
import { isSupabaseConfigured } from "@/lib/supabase";

interface StatsModalProps {
  metrics: CampaignMetrics;
  onClose: () => void;
}

export function StatsModal({ metrics, onClose }: StatsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border-2 border-[#141414] bg-[#FFF8EE] p-6 shadow-[6px_6px_0px_#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#141414] px-2.5 py-0.5 text-[11px] font-bold text-white">
              <BarChart3 className="h-3 w-3" />
              THE NEXT BET × BUCKETLISTT
            </span>
            <h2 className="mt-2 font-display text-xl font-bold text-[#141414]">
              Live Campaign Numbers
            </h2>
            <p className="text-xs text-zinc-600">
              Tracked locally on this device for demo &amp; judge verification.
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

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-[#141414] bg-white p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-500">
              <Users className="h-3.5 w-3.5 text-[#E63928]" />
              Sessions
            </div>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#141414]">
              {metrics.sessions}
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[#141414] bg-white p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-500">
              <Users className="h-3.5 w-3.5 text-emerald-600" />
              Squads Joined
            </div>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#141414]">
              {metrics.squadsJoined}
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[#141414] bg-white p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-500">
              <Share2 className="h-3.5 w-3.5 text-sky-600" />
              Invites Shared
            </div>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#141414]">
              {metrics.shares}
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[#141414] bg-[#FFD233] p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#141414]">
              <MousePointerClick className="h-3.5 w-3.5" />
              Bucketlistt Clicks
            </div>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#141414]">
              {metrics.bucketlisttClicks}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-[#141414]/20 bg-white p-3 text-[11px] text-zinc-600 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#141414] flex items-center gap-1">
              <Database className="h-3 w-3 text-emerald-600" />
              Backend Mode
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isSupabaseConfigured
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {isSupabaseConfigured ? "Supabase Live" : "Local Fallback (set .env.local)"}
            </span>
          </div>
          <div>
            <div className="font-bold text-[#141414] flex items-center gap-1">
              <ExternalLink className="h-3 w-3 text-[#E63928]" />
              Active Bucketlistt Team Tag
            </div>
            <code className="mt-1 block break-all rounded bg-zinc-100 px-2 py-1 text-[10px] text-zinc-800">
              ?{BUCKETLISTT_TEAM_TAG}
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
