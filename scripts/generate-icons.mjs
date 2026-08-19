import fs from 'fs';
import path from 'path';

const iconDir = path.join(process.cwd(), 'public', 'icons');
if (!fs.existsSync(iconDir)) {
  fs.mkdirSync(iconDir, { recursive: true });
}

// Create clean, modern SVG App Icon
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4F46E5" />
      <stop offset="100%" stop-color="#3730A3" />
    </linearGradient>
    <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10B981" />
      <stop offset="100%" stop-color="#059669" />
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000000" flood-opacity="0.3" />
    </filter>
  </defs>

  <!-- Background with rounded corners -->
  <rect width="512" height="512" rx="128" fill="url(#bgGradient)" />

  <!-- Inner Badge Container -->
  <g transform="translate(96, 96)">
    <!-- Main Card Body -->
    <rect width="320" height="320" rx="64" fill="#FFFFFF" fill-opacity="0.15" />
    <rect x="16" y="16" width="288" height="288" rx="48" fill="#FFFFFF" filter="url(#shadow)" />

    <!-- Top ID Clip / Lanyard cutout -->
    <rect x="120" y="32" width="80" height="16" rx="8" fill="#4F46E5" />

    <!-- Avatar Placeholder -->
    <circle cx="160" cy="116" r="44" fill="#EEF2FF" />
    <circle cx="160" cy="100" r="20" fill="#4F46E5" />
    <path d="M128 140 C128 124 140 120 160 120 C180 120 192 124 192 140 Z" fill="#4F46E5" />

    <!-- Clock / Attendance Badge -->
    <circle cx="216" cy="148" r="28" fill="url(#accentGradient)" stroke="#FFFFFF" stroke-width="6" />
    <!-- Clock Hands -->
    <polyline points="216,134 216,148 226,148" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />

    <!-- Text Placeholders -->
    <rect x="64" y="196" width="192" height="20" rx="10" fill="#1E1B4B" />
    <rect x="96" y="228" width="128" height="14" rx="7" fill="#6366F1" fill-opacity="0.7" />

    <!-- Bottom Check Mark -->
    <circle cx="160" cy="276" r="14" fill="#10B981" />
    <polyline points="154,276 158,280 166,272" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </g>
</svg>`;

fs.writeFileSync(path.join(iconDir, 'icon.svg'), svgIcon);
fs.writeFileSync(path.join(process.cwd(), 'public', 'favicon.svg'), svgIcon);
console.log('✅ Generated public/icons/icon.svg and favicon.svg');
