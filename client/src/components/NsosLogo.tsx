import React, { useId } from "react";

/**
 * NSOS, Nigeria School Operating System brand mark, chosen by Bolaji on 29 Dec 2026.
 * Gold shield for trust, emerald graduation cap for learning, circuit
 * network for one connected school system, on deep navy.
 * Vector source of truth: client/public/icons/nsos-logo.svg
 */
export function NsosLogo({
  className = "h-9 w-9",
  title = "NSOS, Nigeria School Operating System",
}: {
  className?: string;
  title?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const navy = `nsos-navy-${uid}`;
  const gold = `nsos-gold-${uid}`;
  const emer = `nsos-emer-${uid}`;
  const nodes: Array<[number, number]> = [
    [256, 274],
    [168, 322],
    [344, 322],
    [174, 288],
    [338, 288],
    [188, 358],
    [324, 358],
    [216, 392],
    [296, 392],
    [256, 402],
  ];
  return (
    <svg
      viewBox="0 0 512 512"
      role="img"
      aria-label={title}
      className={className}
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={navy} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#16386e" />
          <stop offset=".55" stopColor="#0b2350" />
          <stop offset="1" stopColor="#061635" />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dc8f" />
          <stop offset=".5" stopColor="#e3b84f" />
          <stop offset="1" stopColor="#c9962e" />
        </linearGradient>
        <linearGradient id={emer} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12b285" />
          <stop offset="1" stopColor="#06755a" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill={`url(#${navy})`} />
      <path
        d="M256 72 L396 120 V248 C396 348 338 412 256 450 C174 412 116 348 116 248 V120 Z"
        fill="#0c2653"
        fillOpacity="0.62"
        stroke={`url(#${gold})`}
        strokeWidth="11"
        strokeLinejoin="round"
      />
      <polygon points="256,142 366,188 256,234 146,188" fill={`url(#${emer})`} />
      <path
        d="M194 210 L256 236 L318 210 V244 C318 261 194 261 194 244 Z"
        fill={`url(#${emer})`}
        stroke={`url(#${gold})`}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M344 194 V238"
        stroke={`url(#${gold})`}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle cx="344" cy="246" r="8" fill={`url(#${gold})`} />
      <path d="M336 252 h16 l-3 27 a5 5 0 0 1 -10 0 Z" fill={`url(#${gold})`} />
      <g
        stroke={`url(#${gold})`}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M256 303 V285" />
        <path d="M237 322 H179" />
        <path d="M275 322 H333" />
        <path d="M231 307 L212 288 H185" />
        <path d="M281 307 L300 288 H327" />
        <path d="M241 337 L218 358 H199" />
        <path d="M271 337 L294 358 H313" />
        <path d="M243 338 L228 358 V381" />
        <path d="M269 338 L284 358 V381" />
        <path d="M256 341 V391" />
      </g>
      <g fill="#0a1f44" stroke={`url(#${gold})`} strokeWidth="7">
        {nodes.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="11" />
        ))}
      </g>
      <circle
        cx="256"
        cy="322"
        r="20"
        fill={`url(#${emer})`}
        stroke={`url(#${gold})`}
        strokeWidth="7"
      />
    </svg>
  );
}
