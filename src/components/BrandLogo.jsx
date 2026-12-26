import React from 'react';

/**
 * Custom Animated PocketSaathi 2.0 Emblem
 * Combines a sleek pocket/shield silhouette, rising growth arrow + Rupee accent,
 * and a softly orbiting compass dot so learners feel invited to explore.
 */
export function PocketSaathiLogo({ size = 42, inline = false, className = '' }) {
  return (
    <div
      className={`ps-logo-mark ${inline ? 'ps-logo-inline' : ''} ${className}`}
      style={{ width: size, height: size, display: inline ? 'inline-grid' : 'grid', verticalAlign: 'middle' }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="psBgGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14b8a6" />
            <stop offset="52%" stopColor="#0d9488" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
          <linearGradient id="psGoldGrad" x1="18" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#facc15" />
          </linearGradient>
          <linearGradient id="psSheenGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer rounded jewel base */}
        <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#psBgGrad)" />
        <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#psSheenGrad)" />
        <rect
          x="2.75"
          y="2.75"
          width="58.5"
          height="58.5"
          rx="17.25"
          stroke="#99f6e4"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />

        {/* Subtle rotating orbit ring */}
        <g className="ps-logo-orbit">
          <circle
            cx="32"
            cy="32"
            r="22"
            stroke="#e0f2fe"
            strokeOpacity="0.32"
            strokeWidth="1.4"
            strokeDasharray="6 6"
          />
          <circle cx="54" cy="32" r="3" fill="#fef08a" className="ps-logo-planet" />
        </g>

        {/* Stylized pocket-coin shield arc */}
        <path
          d="M17 26C17 21.5817 20.5817 18 25 18H39C43.4183 18 47 21.5817 47 26V34C47 42.2843 40.2843 49 32 49C23.7157 49 17 42.2843 17 34V26Z"
          fill="#0b2545"
          fillOpacity="0.32"
          stroke="#ffffff"
          strokeOpacity="0.72"
          strokeWidth="1.8"
        />

        {/* Stylized rising growth arrow + Rupee bar */}
        <g className="ps-logo-arrow">
          <path
            d="M24 39L32 25L40 33"
            stroke="url(#psGoldGrad)"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M35.5 23H42.5V30"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M30 33L42 23.5"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="24" cy="39" r="2.6" fill="#5eead4" />
        </g>
      </svg>
    </div>
  );
}
