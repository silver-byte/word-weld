// Hand-drawn vectors: a seam between the two plates, and a badge cast at shift end.
export function seamArt() {
  return `<svg viewBox="0 0 80 118" class="seam-art" aria-hidden="true">
    <path d="M43 12 31 46l16-5-8 24 21-35-17 6z" fill="#fff0cc"/>
    <path d="m22 18 4 11M60 14l-7 9M68 39l-9 6M12 35l11 5m38 25 9 8M18 65l-8 9m27-1-4 13m16-12 6 15" stroke="#ff9b59" stroke-width="3" stroke-linecap="round"/>
    <circle cx="17" cy="52" r="2" fill="#fff0cc"/><circle cx="64" cy="52" r="2" fill="#fff0cc"/><circle cx="25" cy="88" r="2" fill="#ff9b59"/>
  </svg>`;
}

export function rankBadge(tier) {
  return `<svg viewBox="0 0 190 190" class="rank-badge" aria-hidden="true">
    <path d="M95 3 175 49v92l-80 46-80-46V49z" fill="#1e2a23" stroke="#667266" stroke-width="2"/>
    <path d="M95 14 165 55v80l-70 41-70-41V55z" fill="none" stroke="#ff9b59" stroke-width="2"/>
    <path d="M39 61l56-33 56 33M39 128l56 33 56-33" fill="none" stroke="#876948"/>
    <path d="M94 38 81 67l15-3-3 17 18-28-15 3z" fill="#ff9b59"/>
    <text x="95" y="127" fill="#ffedce" font-family="monospace" font-size="53" font-weight="bold" text-anchor="middle">${tier}</text>
    <circle cx="15" cy="95" r="4" fill="#ff9b59"/><circle cx="175" cy="95" r="4" fill="#ff9b59"/>
  </svg>`;
}

export function flameIcon() {
  return `<svg viewBox="0 0 28 32" width="24" height="27" aria-hidden="true"><path fill="currentColor" d="M16 1c2 7-3 9 1 14 2-2 3-5 3-6 5 4 7 8 7 12a13 11 0 0 1-26 0c0-5 3-9 7-13-1 6 1 8 3 9C9 11 15 9 16 1Z"/><path fill="#382820" d="M15 18c0 4-5 4-5 8a4 4 0 0 0 8 0c0-2-1-5-3-8Z"/></svg>`;
}
