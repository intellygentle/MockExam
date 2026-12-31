export default function ClayScholarArt() {
  return (
    <svg
      viewBox="0 0 560 470"
      role="img"
      aria-label="A smiling clay-style scholar wearing a graduation cap and holding an open book"
      className="h-full w-full"
    >
      <defs>
        <radialGradient id="clay-backdrop" cx="45%" cy="35%" r="72%">
          <stop offset="0%" stopColor="#1b3a67" />
          <stop offset="58%" stopColor="#0d1d34" />
          <stop offset="100%" stopColor="#07101e" />
        </radialGradient>
        <radialGradient id="clay-gold" cx="35%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#fff3a6" />
          <stop offset="38%" stopColor="#ffd700" />
          <stop offset="100%" stopColor="#c58c00" />
        </radialGradient>
        <radialGradient id="clay-skin" cx="36%" cy="28%" r="82%">
          <stop offset="0%" stopColor="#f4bd8f" />
          <stop offset="55%" stopColor="#c77d54" />
          <stop offset="100%" stopColor="#8d4f35" />
        </radialGradient>
        <radialGradient id="clay-cobalt" cx="34%" cy="22%" r="86%">
          <stop offset="0%" stopColor="#7f9cff" />
          <stop offset="42%" stopColor="#2153d8" />
          <stop offset="100%" stopColor="#0a246e" />
        </radialGradient>
        <radialGradient id="clay-mint" cx="34%" cy="26%" r="78%">
          <stop offset="0%" stopColor="#d5ffeb" />
          <stop offset="52%" stopColor="#7dffc4" />
          <stop offset="100%" stopColor="#159c76" />
        </radialGradient>
        <radialGradient id="clay-page" cx="28%" cy="22%" r="86%">
          <stop offset="0%" stopColor="#fffdf4" />
          <stop offset="56%" stopColor="#f5e4b5" />
          <stop offset="100%" stopColor="#c89a50" />
        </radialGradient>
        <radialGradient id="clay-white" cx="34%" cy="26%" r="78%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#b9c5d8" />
        </radialGradient>
        <filter id="clay-shadow" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="13" stdDeviation="11" floodColor="#02060e" floodOpacity="0.55" />
        </filter>
        <filter id="clay-soft" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#02060e" floodOpacity="0.35" />
        </filter>
      </defs>

      <ellipse cx="282" cy="223" rx="226" ry="204" fill="url(#clay-backdrop)" />
      <ellipse cx="282" cy="428" rx="164" ry="24" fill="#030812" opacity="0.42" />

      <g className="clay-art-orbit" filter="url(#clay-soft)">
        <circle cx="446" cy="116" r="28" fill="url(#clay-gold)" />
        <path d="M431 119c9-15 31-18 42-1" fill="none" stroke="#fff6bd" strokeWidth="6" strokeLinecap="round" opacity="0.72" />
        <circle cx="100" cy="356" r="20" fill="url(#clay-mint)" />
        <path d="M90 358c7-7 16-7 23 0" fill="none" stroke="#e0fff1" strokeWidth="4" strokeLinecap="round" opacity="0.72" />
      </g>

      <g className="clay-art-float">
        <g transform="rotate(-13 111 152)" filter="url(#clay-shadow)">
          <rect x="57" y="112" width="107" height="75" rx="18" fill="url(#clay-cobalt)" />
          <rect x="68" y="122" width="85" height="55" rx="13" fill="#0b1830" />
          <path d="M84 145h42M84 158h27" stroke="#7dffc4" strokeWidth="6" strokeLinecap="round" opacity="0.9" />
          <circle cx="147" cy="128" r="6" fill="#ffd700" />
        </g>
      </g>

      <g filter="url(#clay-shadow)">
        <path d="M205 253c11-20 32-30 77-30s67 10 78 30l15 157c2 19-11 31-31 31H220c-20 0-33-12-31-31l16-157Z" fill="url(#clay-cobalt)" />
        <path d="M252 235c7 15 20 22 30 22s23-7 30-22" fill="none" stroke="#7dffc4" strokeWidth="13" strokeLinecap="round" opacity="0.95" />
        <circle cx="281" cy="288" r="21" fill="url(#clay-mint)" />
        <path d="m281 272 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2 5-10Z" fill="#08261f" opacity="0.8" />

        <path d="M203 263c-26 14-43 44-47 81-3 22 8 35 27 37 18 2 29-10 34-30l12-45" fill="url(#clay-cobalt)" />
        <path d="M360 263c26 15 40 38 51 59 11 21 2 38-14 47-16 9-34 2-44-15l-22-39" fill="url(#clay-cobalt)" />

        <circle cx="280" cy="145" r="84" fill="url(#clay-skin)" />
        <circle cx="195" cy="160" r="19" fill="#a96242" />
        <circle cx="365" cy="160" r="19" fill="#a96242" />
        <path d="M198 135c10-49 42-77 84-77 49 0 78 28 84 78-17-9-32-21-43-39-34 17-74 23-125 38Z" fill="#101724" />
        <path d="M218 141c13-46 37-67 72-67 31 0 55 22 63 63-37-1-81-10-135 4Z" fill="#172235" opacity="0.58" />

        <ellipse cx="249" cy="153" rx="18" ry="20" fill="url(#clay-white)" />
        <ellipse cx="315" cy="153" rx="18" ry="20" fill="url(#clay-white)" />
        <circle cx="251" cy="156" r="8" fill="#111a2c" />
        <circle cx="313" cy="156" r="8" fill="#111a2c" />
        <circle cx="254" cy="152" r="3" fill="#ffffff" />
        <circle cx="316" cy="152" r="3" fill="#ffffff" />
        <path d="M229 127c12-8 24-7 34-1M287 126c11-6 24-7 34 1" fill="none" stroke="#33221d" strokeWidth="6" strokeLinecap="round" />
        <path d="M276 161c-2 8-3 14 4 17 5 2 9 2 14 0" fill="none" stroke="#8f4f36" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        <path d="M250 187c14 17 45 17 61 0" fill="none" stroke="#6e2f2c" strokeWidth="7" strokeLinecap="round" />
        <path d="M257 190c12 9 32 9 45 0" fill="none" stroke="#ff9d93" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        <ellipse cx="224" cy="181" rx="12" ry="7" fill="#e68d77" opacity="0.38" />
        <ellipse cx="341" cy="181" rx="12" ry="7" fill="#e68d77" opacity="0.38" />

        <path d="m190 104 92-39 93 40-93 34-92-35Z" fill="url(#clay-gold)" />
        <path d="m190 104 92 34 93-33v20l-93 34-92-35v-20Z" fill="#a77400" />
        <path d="M368 114c-2 28 3 46 12 58" fill="none" stroke="#ffd700" strokeWidth="7" strokeLinecap="round" />
        <circle cx="382" cy="177" r="11" fill="url(#clay-gold)" />
        <circle cx="372" cy="175" r="4" fill="#fff3a6" opacity="0.8" />

        <g filter="url(#clay-soft)">
          <path d="M183 325c30-13 65-20 97-4 33-16 68-9 98 5l-17 84c-28-12-54-15-81-3-27-12-53-9-81 3l-16-85Z" fill="#70451d" />
          <path d="M193 322c29-12 60-18 87-3v83c-26-13-54-10-80 2l-7-82Z" fill="url(#clay-page)" />
          <path d="M373 323c-29-13-63-19-93-4v83c27-13 56-10 84 2l9-81Z" fill="url(#clay-page)" />
          <path d="M280 319v83" stroke="#7f542c" strokeWidth="7" strokeLinecap="round" />
          <path d="M209 343h45M209 361h36M307 342h46M307 360h35" stroke="#ad7d3e" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
          <path d="M208 383c-8-21-7-36 2-44 10-8 21-2 25 11l10 31" fill="url(#clay-skin)" />
          <path d="M348 383c8-21 7-36-2-44-10-8-21-2-25 11l-10 31" fill="url(#clay-skin)" />
        </g>
      </g>

      <g transform="rotate(20 456 295)" filter="url(#clay-shadow)">
        <rect x="440" y="212" width="28" height="142" rx="14" fill="url(#clay-gold)" />
        <path d="m440 212 14-34 14 34-14 18-14-18Z" fill="#f5e4b5" />
        <path d="M440 254h28" stroke="#a77400" strokeWidth="7" />
      </g>

      <g className="clay-art-float-slow" filter="url(#clay-soft)">
        <path d="m112 246 8 19 21 3-15 14 4 21-18-10-19 10 4-21-15-14 21-3 9-19Z" fill="url(#clay-gold)" />
      </g>
    </svg>
  );
}