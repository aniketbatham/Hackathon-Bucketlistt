import React, { useState } from 'react';
import { Download, Link2 } from 'lucide-react';

const SOCIAL_LOGOS = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    bg: 'bg-[#25D366]',
    svg: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.76 14.08c-.24.68-1.38 1.3-1.91 1.38-.49.07-1.12.1-1.8-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.14.32-.29.49-.15.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
      </svg>
    ),
  },
  {
    id: 'instagram',
    label: 'Instagram',
    bg: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]',
    svg: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
      </svg>
    ),
  },
  {
    id: 'youtube',
    label: 'YouTube Shorts',
    bg: 'bg-[#FF0000]',
    svg: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
        <path d="M17.77 10.32c-.77-.32-1.2-.5-1.2-.5L18 9.06c1.84-.96 2.53-3.23 1.56-5.06s-3.24-2.53-5.07-1.56L6 6.94c-1.29.68-2.07 2.04-2 3.49.07 1.42.93 2.67 2.22 3.25.03.01 1.2.5 1.2.5L6 14.93c-1.83.97-2.53 3.24-1.56 5.07.97 1.83 3.24 2.53 5.07 1.56l8.5-4.5c1.29-.68 2.06-2.04 1.99-3.49-.07-1.42-.94-2.68-2.23-3.25zM10 14.65v-5.3L15 12l-5 2.65z" />
      </svg>
    ),
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    bg: 'bg-[#FFFC00] border border-black/10',
    svg: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#111111]" aria-hidden="true">
        <path d="M12 2.5c-3.1 0-5.2 2.2-5.2 5.3v1.9c-.4.2-.9.2-1.3.1-.4-.1-.8.1-.9.5-.1.4.1.8.5.9.6.2 1.2.4 1.6.7-.2.9-1 2.2-2.6 2.9-.4.2-.6.6-.4 1 .2.3.5.5.8.5.9.1 1.8.4 2.3.9.3.3.5.7.6 1.1.1.3.4.5.7.5h.5c.7-.1 1.3.2 2 .6.5.3 1.1.5 1.7.5s1.2-.2 1.7-.5c.7-.4 1.3-.7 2-.6h.5c.3 0 .6-.2.7-.5.1-.4.3-.8.6-1.1.5-.5 1.4-.8 2.3-.9.3 0 .6-.2.8-.5.2-.4 0-.8-.4-1-1.6-.7-2.4-2-2.6-2.9.4-.3 1-.5 1.6-.7.4-.1.6-.5.5-.9-.1-.4-.5-.6-.9-.5-.4.1-.9.1-1.3-.1V7.8c0-3.1-2.1-5.3-5.2-5.3z" />
      </svg>
    ),
  },
  {
    id: 'telegram',
    label: 'Telegram',
    bg: 'bg-[#229ED9]',
    svg: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
        <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
      </svg>
    ),
  },
  {
    id: 'facebook',
    label: 'Facebook',
    bg: 'bg-[#1877F2]',
    svg: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.6v8h3.4z" />
      </svg>
    ),
  },
  {
    id: 'x',
    label: 'X',
    bg: 'bg-[#111111]',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

export default function SocialShareMarquee({
  title = '1-TAP SHARE',
  onShare,
  extraAction,
  statusText = '',
}) {
  const [paused, setPaused] = useState(false);

  const items = extraAction
    ? [...SOCIAL_LOGOS, { id: extraAction.id, label: extraAction.label, isExtra: true }]
    : SOCIAL_LOGOS;

  return (
    <div className="bg-white border border-black/10 rounded-2xl p-3 space-y-2">
      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/55 text-center">
        {title}
      </div>

      <div
        className="relative overflow-hidden py-1"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white to-transparent z-10" />

        <div
          className="animate-snake-left flex items-center"
          style={{
            animationDuration: '16s',
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {[0, 1].map((copyIdx) => (
            <div key={copyIdx} className="flex items-center gap-7 pr-7 shrink-0">
              {items.map((app) => (
                <button
                  key={`${copyIdx}-${app.id}`}
                  type="button"
                  aria-label={app.label}
                  title={app.label}
                  onClick={() => (app.isExtra ? extraAction.onClick() : onShare(app.id))}
                  className={`w-11 h-11 rounded-full shrink-0 flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition-transform cursor-pointer ${
                    app.isExtra ? 'bg-[#EAE7E1] text-[#141416]' : app.bg
                  }`}
                >
                  {app.isExtra ? (
                    extraAction.id === 'save' ? (
                      <Download className="w-4 h-4" />
                    ) : (
                      <Link2 className="w-4 h-4" />
                    )
                  ) : (
                    app.svg
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {statusText && (
        <div className="text-[10px] font-semibold text-emerald-700 text-center">{statusText}</div>
      )}
    </div>
  );
}
